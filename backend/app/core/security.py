import hashlib
import secrets
from dataclasses import dataclass
from typing import Any

import jwt
from jwt import PyJWKClient

from app.core.config import Settings
from app.core.exceptions import AuthenticationError

# Explicit development-only users (NEVER active in production)
DEV_USERS: dict[str, dict[str, str]] = {
    "admin@novatech.local": {
        "auth_user_id": "dev-auth-admin-001",
        "email": "admin@novatech.local",
        "full_name": "Aarav Patel (Dev Admin)",
    },
    "analyst@novatech.local": {
        "auth_user_id": "dev-auth-analyst-002",
        "email": "analyst@novatech.local",
        "full_name": "Meera Kapoor (Dev Analyst)",
    },
    "employee@novatech.local": {
        "auth_user_id": "dev-auth-employee-003",
        "email": "employee@novatech.local",
        "full_name": "Rahul Sharma (Dev Employee)",
    },
}


@dataclass
class AuthenticatedIdentity:
    auth_user_id: str
    email: str
    full_name: str
    is_dev_token: bool = False


def hash_invitation_token(raw_token: str) -> str:
    """Hash invitation tokens using SHA-256 before database storage."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def generate_invitation_token() -> tuple[str, str]:
    """Return (raw_token, token_hash) for single-use invitations."""
    raw_token = secrets.token_urlsafe(32)
    return raw_token, hash_invitation_token(raw_token)


def verify_access_token(token: str, settings: Settings) -> AuthenticatedIdentity:
    """Verify either a Supabase JWT or an explicit development-only token."""
    if not token:
        raise AuthenticationError("Missing access token.")

    # Explicit development-only authentication (strictly blocked in production)
    if token.startswith("dev:"):
        if not settings.is_dev_auth_active or settings.is_production:
            raise AuthenticationError(
                "Development authentication is disabled in this environment."
            )
        email = token.removeprefix("dev:").strip().lower()
        if email in DEV_USERS:
            user = DEV_USERS[email]
            return AuthenticatedIdentity(
                auth_user_id=user["auth_user_id"],
                email=user["email"],
                full_name=user["full_name"],
                is_dev_token=True,
            )
        # Allow arbitrary dev:<email> in local development for onboarding tests
        if "@" in email:
            return AuthenticatedIdentity(
                auth_user_id=f"dev-auth-{hashlib.sha256(email.encode()).hexdigest()[:12]}",
                email=email,
                full_name=email.split("@")[0].replace(".", " ").title(),
                is_dev_token=True,
            )
        raise AuthenticationError("Invalid development token format.")

    # Supabase JWT verification
    if settings.SUPABASE_JWT_SECRET:
        try:
            payload: dict[str, Any] = jwt.decode(
                token,
                settings.SUPABASE_JWT_SECRET,
                algorithms=["HS256"],
                audience="authenticated",
            )
            return _identity_from_payload(payload)
        except jwt.PyJWTError as exc:
            raise AuthenticationError(f"Invalid or expired token: {exc}") from exc

    if settings.SUPABASE_URL:
        try:
            jwks_url = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/.well-known/jwks.json"
            jwks_client = PyJWKClient(jwks_url)
            signing_key = jwks_client.get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=["RS256", "ES256"],
                audience="authenticated",
            )
            return _identity_from_payload(payload)
        except jwt.PyJWTError as exc:
            raise AuthenticationError(f"Invalid or expired Supabase token: {exc}") from exc
        except Exception as exc:
            raise AuthenticationError("Unable to verify token against Supabase JWKS.") from exc

    raise AuthenticationError(
        "Authentication is not configured. Set SUPABASE_URL/SUPABASE_JWT_SECRET or enable DEV_AUTH_ENABLED in development."
    )


def _identity_from_payload(payload: dict[str, Any]) -> AuthenticatedIdentity:
    sub = payload.get("sub")
    email = payload.get("email")
    if not sub or not email:
        raise AuthenticationError("Token missing required subject or email claims.")
    user_meta = payload.get("user_metadata") or {}
    full_name = user_meta.get("full_name") or user_meta.get("name") or email.split("@")[0]
    return AuthenticatedIdentity(
        auth_user_id=str(sub),
        email=str(email).lower(),
        full_name=str(full_name),
        is_dev_token=False,
    )
