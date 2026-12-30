from app.core.config import Settings
from app.core.exceptions import ServiceUnavailableError


class GroqClient:
    """Backend-only Groq LLM integration interface (to be implemented by Member 1)."""

    def __init__(self, settings: Settings) -> None:
        self.configured = bool(settings.GROQ_API_KEY)

    def complete(self, prompt: str) -> str:
        if not self.configured:
            raise ServiceUnavailableError("GROQ_API_KEY is not configured.")
        raise ServiceUnavailableError("Groq integration is not yet implemented.")
