import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_membership, require_roles
from app.core.exceptions import NotFoundError
from app.db.session import get_db
from app.models.organization import MemberRole, OrganizationMember
from app.models.security import Policy
from app.schemas.security import PolicyCreate, PolicyResponse, PolicyUpdate
from app.services.audit import record_audit_log

router = APIRouter(prefix="/policies", tags=["Policies"])


@router.get("", response_model=list[PolicyResponse])
def list_policies(
    membership: OrganizationMember = Depends(get_current_membership),
    db: Session = Depends(get_db),
) -> list[Policy]:
    policies = db.scalars(
        select(Policy)
        .where(Policy.organization_id == membership.organization_id)
        .order_by(Policy.created_at.desc())
    ).all()
    return list(policies)


@router.post("", response_model=PolicyResponse, status_code=status.HTTP_201_CREATED)
def create_policy(
    payload: PolicyCreate,
    membership: OrganizationMember = Depends(require_roles(MemberRole.ADMIN)),
    db: Session = Depends(get_db),
) -> Policy:
    policy = Policy(
        organization_id=membership.organization_id,
        name=payload.name,
        description=payload.description,
        policy_type=payload.policy_type,
        configuration=payload.configuration,
        enabled=payload.enabled,
    )
    db.add(policy)
    db.flush()
    record_audit_log(
        db,
        organization_id=membership.organization_id,
        user_id=membership.user_id,
        action="POLICY_CREATED",
        resource_type="policy",
        resource_id=str(policy.id),
    )
    db.commit()
    db.refresh(policy)
    return policy


@router.patch("/{policy_id}", response_model=PolicyResponse)
def update_policy(
    policy_id: uuid.UUID,
    payload: PolicyUpdate,
    membership: OrganizationMember = Depends(require_roles(MemberRole.ADMIN)),
    db: Session = Depends(get_db),
) -> Policy:
    policy = db.scalar(
        select(Policy).where(
            Policy.id == policy_id,
            Policy.organization_id == membership.organization_id,
        )
    )
    if policy is None:
        raise NotFoundError("Policy not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(policy, field, value)
    record_audit_log(
        db,
        organization_id=membership.organization_id,
        user_id=membership.user_id,
        action="POLICY_UPDATED",
        resource_type="policy",
        resource_id=str(policy.id),
    )
    db.commit()
    db.refresh(policy)
    return policy
