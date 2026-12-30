from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.dependencies import get_current_membership
from app.db.session import get_db
from app.models.organization import OrganizationMember
from app.models.platform import AuditLog, Integration
from app.models.recipient import Recipient
from app.models.security import (
    AlertStatus,
    DecisionType,
    Disclosure,
    DisclosureStatus,
    Evaluation,
    SecurityEvent,
)
from app.schemas.security import ActivityItem, DashboardSummaryResponse, ModuleStatusItem

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary", response_model=DashboardSummaryResponse)
def get_dashboard_summary(
    membership: OrganizationMember = Depends(get_current_membership),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> DashboardSummaryResponse:
    org_id = membership.organization_id

    total_evaluations = (
        db.scalar(
            select(func.count()).select_from(Evaluation).where(Evaluation.organization_id == org_id)
        )
        or 0
    )
    confirmed_disclosures = (
        db.scalar(
            select(func.count())
            .select_from(Disclosure)
            .where(
                Disclosure.organization_id == org_id,
                Disclosure.status == DisclosureStatus.CONFIRMED,
            )
        )
        or 0
    )
    prevented_disclosures = (
        db.scalar(
            select(func.count())
            .select_from(Evaluation)
            .where(
                Evaluation.organization_id == org_id,
                Evaluation.decision == DecisionType.PROTECT,
            )
        )
        or 0
    )
    pending_security_reviews = (
        db.scalar(
            select(func.count())
            .select_from(SecurityEvent)
            .where(
                SecurityEvent.organization_id == org_id,
                SecurityEvent.status.in_([AlertStatus.OPEN, AlertStatus.IN_REVIEW]),
            )
        )
        or 0
    )
    active_recipients = (
        db.scalar(
            select(func.count())
            .select_from(Recipient)
            .where(Recipient.organization_id == org_id, Recipient.archived.is_(False))
        )
        or 0
    )
    connected_integrations = (
        db.scalar(
            select(func.count())
            .select_from(Integration)
            .where(
                Integration.organization_id == org_id,
                Integration.connection_status == "CONNECTED",
            )
        )
        or 0
    )

    return DashboardSummaryResponse(
        total_evaluations=total_evaluations,
        confirmed_disclosures=confirmed_disclosures,
        prevented_disclosures=prevented_disclosures,
        pending_security_reviews=pending_security_reviews,
        active_recipients=active_recipients,
        connected_integrations=connected_integrations,
        engine_mode=settings.INTELLIGENCE_ENGINE_MODE,
    )


@router.get("/activity", response_model=list[ActivityItem])
def get_dashboard_activity(
    limit: int = Query(default=20, ge=1, le=100),
    membership: OrganizationMember = Depends(get_current_membership),
    db: Session = Depends(get_db),
) -> list[ActivityItem]:
    logs = db.scalars(
        select(AuditLog)
        .where(AuditLog.organization_id == membership.organization_id)
        .order_by(AuditLog.created_at.desc())
        .limit(limit)
    ).all()
    return [
        ActivityItem(
            id=log.id,
            action=log.action,
            resource_type=log.resource_type,
            resource_id=log.resource_id,
            created_at=log.created_at,
            metadata=log.sanitized_metadata,
        )
        for log in logs
    ]


@router.get("/module-status", response_model=list[ModuleStatusItem])
def get_module_status(
    _membership: OrganizationMember = Depends(get_current_membership),
) -> list[ModuleStatusItem]:
    return [
        ModuleStatusItem(
            module="twin",
            display_name="Mosaic Twin",
            status="IN_DEVELOPMENT",
            implemented=False,
            owner="Member 1",
            description="Public organizational information intelligence",
        ),
        ModuleStatusItem(
            module="mail",
            display_name="Mosaic Mail",
            status="IN_DEVELOPMENT",
            implemented=False,
            owner="Member 2",
            description="Email and document protection using Gmail integration",
        ),
        ModuleStatusItem(
            module="browse",
            display_name="Mosaic Browse",
            status="IN_DEVELOPMENT",
            implemented=False,
            owner="Member 3",
            description="Chrome extension for browser-based information protection",
        ),
        ModuleStatusItem(
            module="meet",
            display_name="Mosaic Meet",
            status="IN_DEVELOPMENT",
            implemented=False,
            owner="Member 4",
            description="Real-time screen-sharing protection using screen capture and OCR",
        ),
        ModuleStatusItem(
            module="graph",
            display_name="Mosaic Graph",
            status="IN_DEVELOPMENT",
            implemented=False,
            owner="All Members",
            description="Centralized relationship visualization and cybersecurity dashboard",
        ),
    ]
