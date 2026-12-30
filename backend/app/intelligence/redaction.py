from app.core.exceptions import ServiceUnavailableError
from app.intelligence.contracts import RedactionRequest, RedactionResponse, RedactionService


class ProductionRedactionService(RedactionService):
    """Placeholder for Member 1: Automated redaction service."""

    def redact(self, request: RedactionRequest) -> RedactionResponse:
        raise ServiceUnavailableError("Production redaction service is not yet implemented.")
