import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core.dependencies import get_current_membership, require_roles
from app.core.exceptions import NotFoundError
from app.db.session import get_db
from app.models.organization import MemberRole, OrganizationMember
from app.models.recipient import Recipient, RecipientType
from app.schemas.common import PaginatedResponse
from app.schemas.recipient import RecipientCreate, RecipientResponse, RecipientUpdate
from app.services.audit import record_audit_log

router = APIRouter(prefix="/recipients", tags=["Recipients"])


@router.get("", response_model=PaginatedResponse[RecipientResponse])
def list_recipients(
    search: str | None = Query(default=None),
    recipient_type: RecipientType | None = Query(default=None),
    include_archived: bool = Query(default=False),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    membership: OrganizationMember = Depends(get_current_membership),
    db: Session = Depends(get_db),
) -> PaginatedResponse[RecipientResponse]:
    stmt = (
        select(Recipient)
        .options(selectinload(Recipient.identities))
        .where(Recipient.organization_id == membership.organization_id)
    )
    if not include_archived:
        stmt = stmt.where(Recipient.archived.is_(False))
    if recipient_type is not None:
        stmt = stmt.where(Recipient.recipient_type == recipient_type)
    if search:
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            (Recipient.name.ilike(pattern))
            | (Recipient.email.ilike(pattern))
            | (Recipient.domain.ilike(pattern))
        )

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    items = db.scalars(
        stmt.order_by(Recipient.created_at.desc()).limit(limit).offset(offset)
    ).all()
    return PaginatedResponse(
        items=[RecipientResponse.model_validate(r) for r in items],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.post("", response_model=RecipientResponse, status_code=status.HTTP_201_CREATED)
def create_recipient(
    payload: RecipientCreate,
    membership: OrganizationMember = Depends(get_current_membership),
    db: Session = Depends(get_db),
) -> Recipient:
    recipient = Recipient(
        organization_id=membership.organization_id,
        name=payload.name,
        recipient_type=payload.recipient_type,
        email=payload.email,
        domain=payload.domain,
        description=payload.description,
    )
    db.add(recipient)
    db.flush()
    record_audit_log(
        db,
        organization_id=membership.organization_id,
        user_id=membership.user_id,
        action="RECIPIENT_CREATED",
        resource_type="recipient",
        resource_id=str(recipient.id),
        metadata={"recipient_type": payload.recipient_type.value},
    )
    db.commit()
    db.refresh(recipient)
    return recipient


@router.get("/{recipient_id}", response_model=RecipientResponse)
def get_recipient(
    recipient_id: uuid.UUID,
    membership: OrganizationMember = Depends(get_current_membership),
    db: Session = Depends(get_db),
) -> Recipient:
    recipient = db.scalar(
        select(Recipient)
        .options(selectinload(Recipient.identities))
        .where(
            Recipient.id == recipient_id,
            Recipient.organization_id == membership.organization_id,
        )
    )
    if recipient is None:
        raise NotFoundError("Recipient not found.")
    return recipient


@router.patch("/{recipient_id}", response_model=RecipientResponse)
def update_recipient(
    recipient_id: uuid.UUID,
    payload: RecipientUpdate,
    membership: OrganizationMember = Depends(
        require_roles(MemberRole.ADMIN, MemberRole.SECURITY_ANALYST)
    ),
    db: Session = Depends(get_db),
) -> Recipient:
    recipient = db.scalar(
        select(Recipient).where(
            Recipient.id == recipient_id,
            Recipient.organization_id == membership.organization_id,
        )
    )
    if recipient is None:
        raise NotFoundError("Recipient not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(recipient, field, value)
    record_audit_log(
        db,
        organization_id=membership.organization_id,
        user_id=membership.user_id,
        action="RECIPIENT_UPDATED",
        resource_type="recipient",
        resource_id=str(recipient.id),
    )
    db.commit()
    db.refresh(recipient)
    return recipient


@router.delete("/{recipient_id}", response_model=RecipientResponse)
def archive_recipient(
    recipient_id: uuid.UUID,
    membership: OrganizationMember = Depends(
        require_roles(MemberRole.ADMIN, MemberRole.SECURITY_ANALYST)
    ),
    db: Session = Depends(get_db),
) -> Recipient:
    recipient = db.scalar(
        select(Recipient).where(
            Recipient.id == recipient_id,
            Recipient.organization_id == membership.organization_id,
        )
    )
    if recipient is None:
        raise NotFoundError("Recipient not found.")
    recipient.archived = True
    record_audit_log(
        db,
        organization_id=membership.organization_id,
        user_id=membership.user_id,
        action="RECIPIENT_ARCHIVED",
        resource_type="recipient",
        resource_id=str(recipient.id),
    )
    db.commit()
    db.refresh(recipient)
    return recipient
