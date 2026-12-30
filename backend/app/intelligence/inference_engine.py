import uuid

from app.core.exceptions import ServiceUnavailableError
from app.intelligence.contracts import EvidencePath, InferenceService


class ProductionInferenceService(InferenceService):
    """Placeholder for Member 1: Multi-hop cumulative inference engine."""

    def infer_paths(
        self, organization_id: uuid.UUID, recipient_ids: list[uuid.UUID], entities: list[str]
    ) -> list[EvidencePath]:
        raise ServiceUnavailableError(
            "Production inference engine is not yet implemented."
        )
