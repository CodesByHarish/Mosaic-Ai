import uuid

from app.core.exceptions import AppError, ServiceUnavailableError
from app.intelligence.contracts import (
    EvaluationRequest,
    EvaluationResponse,
    EvidencePath,
    ExtractedEntity,
    ExtractionRequest,
    ExtractionResponse,
    RedactionRequest,
    RedactionResponse,
    SuggestedAction,
)


class MockIntelligenceEngine:
    """
    Deterministic development-only mock engine.
    NEVER enabled in production and NEVER represents real AI detection.
    """

    def evaluate(
        self,
        evaluation_id: uuid.UUID,
        request: EvaluationRequest,
    ) -> EvaluationResponse:
        fixture = str(request.metadata.get("fixture", "")).upper()

        if fixture == "ENGINE_UNAVAILABLE":
            raise ServiceUnavailableError(
                "Mock fixture: Intelligence engine is currently unavailable. Content cannot be auto-approved."
            )

        if fixture == "PROCESSING_FAILURE":
            raise AppError(
                message="Mock fixture: Simulated intelligence processing failure.",
                status_code=500,
                code="INTELLIGENCE_PROCESSING_FAILED",
            )

        if not request.content.strip() and not request.document_ids:
            raise AppError(
                message="Content or document_ids must be provided for evaluation.",
                status_code=422,
                code="EMPTY_INPUT",
            )

        lowered = request.content.lower()

        # Deterministic PROTECT fixture or high-risk cumulative pattern
        if fixture == "PROTECT" or (
            ("x789" in lowered or "e101" in lowered or "medical" in lowered or "diabetes" in lowered)
            and ("nebula" in lowered or "rahul" in lowered or "x789" in lowered)
        ):
            return EvaluationResponse(
                evaluation_id=evaluation_id,
                decision="PROTECT",
                risk_level="HIGH",
                engine_mode="mock",
                affected_people=1,
                explanation=(
                    "[MOCK ENGINE] The proposed disclosure links restricted identifiers "
                    "(e.g., Employee ID / Reference Code / Project) that can reveal sensitive attributes."
                ),
                evidence_paths=[
                    EvidencePath(
                        path_id="mock-path-001",
                        nodes=["Rahul Sharma", "Project NEBULA", "E101", "X789", "Medical Condition"],
                        edges=["MANAGES", "HAS_ID", "MAPS_TO", "HAS_CONDITION"],
                        description="Simulated cumulative inference chain across twin, mail, browse, and meet.",
                        source_channels=["twin", "mail", "browse", "meet"],
                    )
                ],
                suggested_actions=[
                    SuggestedAction(
                        action_type="REDACT",
                        label="Redact sensitive identifiers",
                        description="Replace employee IDs and reference codes before sending.",
                    ),
                    SuggestedAction(
                        action_type="REQUEST_APPROVAL",
                        label="Escalate to Security Analyst",
                        description="Submit this draft for security team review.",
                    ),
                ],
                safe_content=request.content.replace("E101", "[REDACTED_ID]").replace(
                    "X789", "[REDACTED_REF]"
                ),
                requires_review=True,
                exposure_before=0.25,
                exposure_after=0.88,
            )

        if fixture == "REVIEW" or fixture == "MULTIPLE_RECIPIENTS" or "nebula" in lowered or len(request.recipient_ids) > 1:
            return EvaluationResponse(
                evaluation_id=evaluation_id,
                decision="REVIEW",
                risk_level="MEDIUM",
                engine_mode="mock",
                affected_people=max(1, len(request.recipient_ids)),
                explanation=(
                    "[MOCK ENGINE] Content references internal project or multi-recipient context. "
                    "Human review is recommended before confirming delivery."
                ),
                evidence_paths=[],
                suggested_actions=[
                    SuggestedAction(
                        action_type="REQUEST_APPROVAL",
                        label="Confirm recipient scope",
                        description="Verify each recipient is authorized to receive project context.",
                    )
                ],
                safe_content=None,
                requires_review=True,
                exposure_before=0.2,
                exposure_after=0.45,
            )

        return EvaluationResponse(
            evaluation_id=evaluation_id,
            decision="ALLOW",
            risk_level="LOW",
            engine_mode="mock",
            affected_people=0,
            explanation="[MOCK ENGINE] No cumulative exposure paths detected in mock evaluation.",
            evidence_paths=[],
            suggested_actions=[],
            safe_content=request.content,
            requires_review=False,
            exposure_before=0.1,
            exposure_after=0.1,
        )

    def extract(self, request: ExtractionRequest) -> ExtractionResponse:
        entities: list[ExtractedEntity] = []
        lowered = request.content.lower()
        if "nebula" in lowered:
            entities.append(
                ExtractedEntity(
                    entity_type="PROJECT",
                    display_label="Project NEBULA",
                    normalized_identifier="project:nebula",
                    confidence=0.95,
                )
            )
        if "e101" in lowered:
            entities.append(
                ExtractedEntity(
                    entity_type="EMPLOYEE_ID",
                    display_label="E101",
                    normalized_identifier="emp:e101",
                    confidence=0.92,
                )
            )
        if "x789" in lowered:
            entities.append(
                ExtractedEntity(
                    entity_type="REFERENCE_CODE",
                    display_label="X789",
                    normalized_identifier="ref:x789",
                    confidence=0.90,
                )
            )
        return ExtractionResponse(
            engine_mode="mock",
            entities=entities,
            message="[MOCK ENGINE] Deterministic entity extraction completed.",
        )

    def redact(self, request: RedactionRequest) -> RedactionResponse:
        safe = request.content
        count = 0
        for term in request.terms_to_redact:
            if term and term in safe:
                safe = safe.replace(term, "[REDACTED]")
                count += 1
        return RedactionResponse(
            engine_mode="mock",
            safe_content=safe,
            redacted_count=count,
            message="[MOCK ENGINE] Deterministic redaction completed.",
        )
