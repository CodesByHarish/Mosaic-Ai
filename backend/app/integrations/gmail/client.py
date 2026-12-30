from app.core.config import Settings
from app.core.exceptions import ServiceUnavailableError


class GmailClient:
    """Gmail OAuth & email integration interface (to be implemented by Member 2)."""

    def __init__(self, settings: Settings) -> None:
        self.configured = bool(settings.GOOGLE_CLIENT_ID and settings.GOOGLE_CLIENT_SECRET)

    def get_authorization_url(self) -> str:
        if not self.configured:
            raise ServiceUnavailableError("Google OAuth credentials are not configured.")
        raise ServiceUnavailableError("Gmail OAuth integration is not yet implemented.")
