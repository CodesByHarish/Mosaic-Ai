import uuid

from app.core.exceptions import ServiceUnavailableError
from app.intelligence.contracts import DecisionService, EvaluationRequest, EvaluationResponse


class ProductionDecisionService(DecisionService):
    """
    Placeholder for Member 1: Common decision engine.
    Unimplemented production endpoints MUST return unavailable and NEVER auto-approve.
    """

    def evaluate(
        self, organization_id: uuid.UUID, requested_by: uuid.UUID, request: EvaluationRequest
    ) -> EvaluationResponse:
        raise ServiceUnavailableError(
            "Production intelligence engine is unavailable. Drafts cannot be auto-approved."
        )
