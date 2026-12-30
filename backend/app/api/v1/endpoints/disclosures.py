import hashlib
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_membership
from app.core.exceptions import AuthorizationError, NotFoundError
from app.db.session import get_db
from app.models.organization import OrganizationMember
from app.models.recipient import Recipient
from app.models.security import (
    DeliveryStatus,
    Disclosure,
    DisclosureRecipient,
    DisclosureStatus,
    Evaluation,
)
from app.schemas.common import PaginatedResponse
from app.schemas.security import DisclosureCreate, DisclosureResponse
from app.services.audit import record_audit_log

router = APIRouter(prefix="/disclosures", tags=["Disclosures"])


@router.post("", response_model=DisclosureResponse, status_code=status.HTTP_201_CREATED)
def record_confirmed_disclosure(
    payload: DisclosureCreate,
    membership: OrganizationMember = Depends(get_current_membership),
    db: Session = Depends(get_db),
) -> Disclosure:
    """
    Record a confirmed disclosure ONLY after verifying:
    1. Idempotency key (prevents duplicate delivery records).
    2. Evaluation belongs to this organization and matches content hash.
    3. All recipients belong to this organization.
    """
    org_id = membership.organization_id

    if payload.idempotency_key:
        existing = db.scalar(
            select(Disclosure).where(
                Disclosure.organization_id == org_id,
                Disclosure.idempotency_key == payload.idempotency_key,
            )
        )
        if existing is not None:
            return existing

    evaluation = db.scalar(
        select(Evaluation).where(
            Evaluation.id == payload.evaluation_id,
            Evaluation.organization_id == org_id,
        )
    )
    if evaluation is None:
        raise NotFoundError("Referenced evaluation not found in your organization.")

    content_hash = hashlib.sha256(payload.content.encode("utf-8")).hexdigest()
    if evaluation.content_hash != content_hash:
        raise AuthorizationError(
            "Content hash does not match the evaluated draft. Re-evaluate before confirming delivery."
        )

    unique_recipient_ids = list(dict.fromkeys(payload.recipient_ids))
    found_recipients = set(
        db.scalars(
            select(Recipient.id).where(
                Recipient.organization_id == org_id,
                Recipient.id.in_(unique_recipient_ids),
            )
        ).all()
    )
    if len(found_recipients) != len(unique_recipient_ids):
        raise AuthorizationError("One or more recipients do not belong to your organization.")

    disclosure = Disclosure(
        organization_id=org_id,
        sender_id=membership.user_id,
        channel=payload.channel,
        document_id=payload.document_id,
        evaluation_id=evaluation.id,
        status=DisclosureStatus.CONFIRMED,
        external_delivery_id=payload.external_delivery_id,
        idempotency_key=payload.idempotency_key,
        content_hash=content_hash,
        confirmed_at=datetime.now(UTC),
    )
    db.add(disclosure)
    db.flush()

    for rec_id in unique_recipient_ids:
        db.add(
            DisclosureRecipient(
                organization_id=org_id,
                disclosure_id=disclosure.id,
                recipient_id=rec_id,
                delivery_status=DeliveryStatus.DELIVERED,
            )
        )

    record_audit_log(
        db,
        organization_id=org_id,
        user_id=membership.user_id,
        action="DISCLOSURE_CONFIRMED",
        resource_type="disclosure",
        resource_id=str(disclosure.id),
        metadata={"channel": payload.channel.value, "recipient_count": len(unique_recipient_ids)},
    )
    db.commit()
    db.refresh(disclosure)
    return disclosure


@router.get("", response_model=PaginatedResponse[DisclosureResponse])
def list_disclosures(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    membership: OrganizationMember = Depends(get_current_membership),
    db: Session = Depends(get_db),
) -> PaginatedResponse[DisclosureResponse]:
    stmt = select(Disclosure).where(Disclosure.organization_id == membership.organization_id)
    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    items = db.scalars(
        stmt.order_by(Disclosure.created_at.desc()).limit(limit).offset(offset)
    ).all()
    return PaginatedResponse(
        items=[DisclosureResponse.model_validate(d) for d in items],
        total=total,
        limit=limit,
        offset=offset,
    )
