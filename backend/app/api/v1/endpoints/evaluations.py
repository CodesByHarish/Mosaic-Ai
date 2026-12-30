import hashlib
import uuid

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.dependencies import get_current_membership
from app.core.exceptions import AuthorizationError, ServiceUnavailableError
from app.db.session import get_db
from app.intelligence.contracts import (
    EvaluationRequest,
    EvaluationResponse,
    ExtractionRequest,
    ExtractionResponse,
    RedactionRequest,
    RedactionResponse,
)
from app.intelligence.decision_engine import ProductionDecisionService
from app.intelligence.extraction import ProductionEntityExtractionService
from app.intelligence.graph_engine import NetworkXKnowledgeGraphService
from app.intelligence.mock_engine import MockIntelligenceEngine
from app.intelligence.redaction import ProductionRedactionService
from app.models.organization import OrganizationMember
from app.models.recipient import Recipient
from app.models.security import (
    AlertSeverity,
    AlertStatus,
    ChannelType,
    DecisionType,
    Evaluation,
    RiskLevel,
    SecurityEvent,
)
from app.services.audit import record_audit_log

router = APIRouter(tags=["Intelligence"])


@router.post("/evaluate", response_model=EvaluationResponse)
def evaluate_content(
    payload: EvaluationRequest,
    membership: OrganizationMember = Depends(get_current_membership),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> EvaluationResponse:
    """
    Evaluate a proposed disclosure.
    IMPORTANT: Evaluating a draft NEVER adds it to confirmed disclosure history.
    """
    # Verify all recipient_ids belong to the caller's organization
    if payload.recipient_ids:
        found_ids = set(
            db.scalars(
                select(Recipient.id).where(
                    Recipient.organization_id == membership.organization_id,
                    Recipient.id.in_(payload.recipient_ids),
                )
            ).all()
        )
        if len(found_ids) != len(set(payload.recipient_ids)):
            raise AuthorizationError("One or more recipients do not belong to your organization.")

    if settings.INTELLIGENCE_ENGINE_MODE == "unavailable":
        raise ServiceUnavailableError(
            "Intelligence engine is configured as unavailable. Content cannot be auto-approved."
        )

    eval_id = uuid.uuid4()
    if settings.INTELLIGENCE_ENGINE_MODE == "mock" and not settings.is_production:
        engine = MockIntelligenceEngine()
        response = engine.evaluate(eval_id, payload)
    else:
        service = ProductionDecisionService()
        response = service.evaluate(membership.organization_id, membership.user_id, payload)

    content_hash = hashlib.sha256(payload.content.encode("utf-8")).hexdigest()
    eval_record = Evaluation(
        id=response.evaluation_id,
        organization_id=membership.organization_id,
        requested_by=membership.user_id,
        channel=ChannelType(payload.channel),
        decision=DecisionType(response.decision),
        risk_level=RiskLevel(response.risk_level),
        content_hash=content_hash,
        engine_mode=response.engine_mode,
        explanation=response.explanation,
    )
    db.add(eval_record)

    if response.decision in {"PROTECT", "REVIEW"}:
        db.add(
            SecurityEvent(
                organization_id=membership.organization_id,
                user_id=membership.user_id,
                evaluation_id=eval_record.id,
                event_type=f"EVALUATION_{response.decision}",
                severity=AlertSeverity.HIGH
                if response.decision == "PROTECT"
                else AlertSeverity.MEDIUM,
                status=AlertStatus.OPEN,
            )
        )

    record_audit_log(
        db,
        organization_id=membership.organization_id,
        user_id=membership.user_id,
        action="CONTENT_EVALUATED",
        resource_type="evaluation",
        resource_id=str(eval_record.id),
        metadata={
            "channel": payload.channel,
            "decision": response.decision,
            "engine_mode": response.engine_mode,
        },
    )
    db.commit()
    return response


@router.post("/extract", response_model=ExtractionResponse)
def extract_entities(
    payload: ExtractionRequest,
    _membership: OrganizationMember = Depends(get_current_membership),
    settings: Settings = Depends(get_settings),
) -> ExtractionResponse:
    if settings.INTELLIGENCE_ENGINE_MODE == "mock" and not settings.is_production:
        return MockIntelligenceEngine().extract(payload)
    return ProductionEntityExtractionService().extract(payload)


@router.post("/redact", response_model=RedactionResponse)
def redact_content(
    payload: RedactionRequest,
    _membership: OrganizationMember = Depends(get_current_membership),
    settings: Settings = Depends(get_settings),
) -> RedactionResponse:
    if settings.INTELLIGENCE_ENGINE_MODE == "mock" and not settings.is_production:
        return MockIntelligenceEngine().redact(payload)
    return ProductionRedactionService().redact(payload)


@router.get("/graph")
def get_knowledge_graph(
    membership: OrganizationMember = Depends(get_current_membership),
) -> dict:
    return NetworkXKnowledgeGraphService().get_organization_graph(membership.organization_id)
