import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.core.exceptions import NotFoundError
from app.db.session import get_db
from app.models.organization import MemberRole, OrganizationMember
from app.models.platform import AuditLog
from app.models.security import AlertStatus, SecurityEvent
from app.schemas.common import PaginatedResponse
from app.schemas.security import AlertResponse, AlertUpdate, AuditLogResponse
from app.services.audit import record_audit_log

router = APIRouter(tags=["Security & Audit"])


@router.get("/alerts", response_model=PaginatedResponse[AlertResponse])
def list_alerts(
    status: AlertStatus | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    membership: OrganizationMember = Depends(
        require_roles(MemberRole.ADMIN, MemberRole.SECURITY_ANALYST)
    ),
    db: Session = Depends(get_db),
) -> PaginatedResponse[AlertResponse]:
    stmt = select(SecurityEvent).where(
        SecurityEvent.organization_id == membership.organization_id
    )
    if status is not None:
        stmt = stmt.where(SecurityEvent.status == status)
    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    items = db.scalars(
        stmt.order_by(SecurityEvent.created_at.desc()).limit(limit).offset(offset)
    ).all()
    return PaginatedResponse(
        items=[AlertResponse.model_validate(a) for a in items],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.get("/alerts/{alert_id}", response_model=AlertResponse)
def get_alert(
    alert_id: uuid.UUID,
    membership: OrganizationMember = Depends(
        require_roles(MemberRole.ADMIN, MemberRole.SECURITY_ANALYST)
    ),
    db: Session = Depends(get_db),
) -> SecurityEvent:
    alert = db.scalar(
        select(SecurityEvent).where(
            SecurityEvent.id == alert_id,
            SecurityEvent.organization_id == membership.organization_id,
        )
    )
    if alert is None:
        raise NotFoundError("Security alert not found.")
    return alert


@router.patch("/alerts/{alert_id}", response_model=AlertResponse)
def update_alert(
    alert_id: uuid.UUID,
    payload: AlertUpdate,
    membership: OrganizationMember = Depends(
        require_roles(MemberRole.ADMIN, MemberRole.SECURITY_ANALYST)
    ),
    db: Session = Depends(get_db),
) -> SecurityEvent:
    alert = db.scalar(
        select(SecurityEvent).where(
            SecurityEvent.id == alert_id,
            SecurityEvent.organization_id == membership.organization_id,
        )
    )
    if alert is None:
        raise NotFoundError("Security alert not found.")
    alert.status = payload.status
    record_audit_log(
        db,
        organization_id=membership.organization_id,
        user_id=membership.user_id,
        action="ALERT_STATUS_UPDATED",
        resource_type="security_event",
        resource_id=str(alert.id),
        metadata={"status": payload.status.value},
    )
    db.commit()
    db.refresh(alert)
    return alert


@router.get("/audit-logs", response_model=PaginatedResponse[AuditLogResponse])
def list_audit_logs(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    membership: OrganizationMember = Depends(
        require_roles(MemberRole.ADMIN, MemberRole.SECURITY_ANALYST)
    ),
    db: Session = Depends(get_db),
) -> PaginatedResponse[AuditLogResponse]:
    stmt = select(AuditLog).where(AuditLog.organization_id == membership.organization_id)
    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    items = db.scalars(
        stmt.order_by(AuditLog.created_at.desc()).limit(limit).offset(offset)
    ).all()
    return PaginatedResponse(
        items=[AuditLogResponse.model_validate(item) for item in items],
        total=total,
        limit=limit,
        offset=offset,
    )
