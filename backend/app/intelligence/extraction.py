from app.core.exceptions import ServiceUnavailableError
from app.intelligence.contracts import (
    EntityExtractionService,
    ExtractionRequest,
    ExtractionResponse,
)


class ProductionEntityExtractionService(EntityExtractionService):
    """Placeholder for Member 1: AI entity extraction (Presidio / Groq)."""

    def extract(self, request: ExtractionRequest) -> ExtractionResponse:
        raise ServiceUnavailableError(
            "Production entity extraction is not yet implemented. Switch INTELLIGENCE_ENGINE_MODE=mock in local development."
        )
