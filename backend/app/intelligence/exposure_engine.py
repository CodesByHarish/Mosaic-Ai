from app.core.exceptions import ServiceUnavailableError
from app.intelligence.contracts import EvidencePath, ExposureScoringService


class ProductionExposureScoringService(ExposureScoringService):
    """Placeholder for Member 1: Exposure scoring engine."""

    def score(self, paths: list[EvidencePath]) -> tuple[float, float]:
        raise ServiceUnavailableError(
            "Production exposure scoring engine is not yet implemented."
        )
