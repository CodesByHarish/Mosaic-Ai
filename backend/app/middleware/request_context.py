import time
import uuid
from collections import defaultdict

from fastapi import Request, Response
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import get_settings
from app.core.logging import request_id_ctx


class RequestContextMiddleware(BaseHTTPMiddleware):
    """Adds X-Request-Id, enforces request size limits, and applies basic rate limiting."""

    def __init__(self, app) -> None:
        super().__init__(app)
        self._rate_buckets: dict[str, list[float]] = defaultdict(list)

    async def dispatch(self, request: Request, call_next) -> Response:
        settings = get_settings()
        req_id = request.headers.get("X-Request-Id") or str(uuid.uuid4())
        token = request_id_ctx.set(req_id)

        try:
            content_length = request.headers.get("content-length")
            if content_length and int(content_length) > settings.MAX_REQUEST_SIZE_BYTES:
                return JSONResponse(
                    status_code=413,
                    content={
                        "error": {
                            "code": "PAYLOAD_TOO_LARGE",
                            "message": "Request payload exceeds maximum allowed size.",
                            "request_id": req_id,
                        }
                    },
                )

            # Basic in-memory per-IP sliding window rate limiter
            client_ip = request.client.host if request.client else "unknown"
            now = time.monotonic()
            window_start = now - 60.0
            timestamps = [t for t in self._rate_buckets[client_ip] if t > window_start]
            if len(timestamps) >= settings.RATE_LIMIT_REQUESTS_PER_MINUTE:
                return JSONResponse(
                    status_code=429,
                    content={
                        "error": {
                            "code": "RATE_LIMIT_EXCEEDED",
                            "message": "Too many requests. Please slow down.",
                            "request_id": req_id,
                        }
                    },
                )
            timestamps.append(now)
            self._rate_buckets[client_ip] = timestamps

            response = await call_next(request)
            response.headers["X-Request-Id"] = req_id
            return response
        finally:
            request_id_ctx.reset(token)
