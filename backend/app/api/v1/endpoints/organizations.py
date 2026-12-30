import uuid
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.dependencies import get_current_profile
from app.core.exceptions import AuthorizationError, ConflictError, NotFoundError
from app.core.security import generate_invitation_token, hash_invitation_token
from app.db.session import get_db
from app.models.organization import (
    MemberRole,
    MemberStatus,
    Organization,
    OrganizationInvitation,
    OrganizationMember,
)
from app.models.profile import Profile
from app.schemas.organization import (
    AcceptInvitationRequest,
    InvitationCreate,
    InvitationResponse,
    MemberResponse,
    MemberRoleUpdate,
    OrganizationCreate,
    OrganizationResponse,
    OrganizationUpdate,
)
from app.services.audit import record_audit_log

router = APIRouter(tags=["Organizations"])


def _require_org_member(
    db: Session, org_id: uuid.UUID, profile_id: uuid.UUID, roles: tuple[MemberRole, ...] | None = None
) -> OrganizationMember:
    member = db.scalar(
        select(OrganizationMember).where(
            OrganizationMember.organization_id == org_id,
            OrganizationMember.user_id == profile_id,
            OrganizationMember.status == MemberStatus.ACTIVE,
        )
    )
    if member is None:
        raise AuthorizationError("You are not an active member of this organization.")
    if roles and member.role not in roles:
        raise AuthorizationError("Insufficient permissions in this organization.")
    return member


@router.post("/organizations", response_model=OrganizationResponse, status_code=status.HTTP_201_CREATED)
def create_organization(
    payload: OrganizationCreate,
    profile: Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
) -> Organization:
    org = Organization(
        name=payload.name,
        industry=payload.industry,
        company_size=payload.company_size,
        website=payload.website,
        timezone=payload.timezone,
    )
    db.add(org)
    db.flush()

    member = OrganizationMember(
        organization_id=org.id,
        user_id=profile.id,
        role=MemberRole.ADMIN,
        status=MemberStatus.ACTIVE,
    )
    db.add(member)
    record_audit_log(
        db,
        organization_id=org.id,
        user_id=profile.id,
        action="ORGANIZATION_CREATED",
        resource_type="organization",
        resource_id=str(org.id),
    )
    db.commit()
    db.refresh(org)
    return org


@router.get("/organizations", response_model=list[OrganizationResponse])
def list_my_organizations(
    profile: Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
) -> list[Organization]:
    orgs = db.scalars(
        select(Organization)
        .join(OrganizationMember, OrganizationMember.organization_id == Organization.id)
        .where(
            OrganizationMember.user_id == profile.id,
            OrganizationMember.status == MemberStatus.ACTIVE,
        )
    ).all()
    return list(orgs)


@router.get("/organizations/{org_id}", response_model=OrganizationResponse)
def get_organization(
    org_id: uuid.UUID,
    profile: Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
) -> Organization:
    _require_org_member(db, org_id, profile.id)
    org = db.get(Organization, org_id)
    if org is None:
        raise NotFoundError("Organization not found.")
    return org


@router.patch("/organizations/{org_id}", response_model=OrganizationResponse)
def update_organization(
    org_id: uuid.UUID,
    payload: OrganizationUpdate,
    profile: Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
) -> Organization:
    _require_org_member(db, org_id, profile.id, roles=(MemberRole.ADMIN,))
    org = db.get(Organization, org_id)
    if org is None:
        raise NotFoundError("Organization not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(org, field, value)
    record_audit_log(
        db,
        organization_id=org_id,
        user_id=profile.id,
        action="ORGANIZATION_UPDATED",
        resource_type="organization",
        resource_id=str(org_id),
    )
    db.commit()
    db.refresh(org)
    return org


@router.get("/organizations/{org_id}/members", response_model=list[MemberResponse])
def list_members(
    org_id: uuid.UUID,
    profile: Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
) -> list[MemberResponse]:
    _require_org_member(db, org_id, profile.id)
    rows = db.execute(
        select(OrganizationMember, Profile)
        .join(Profile, Profile.id == OrganizationMember.user_id)
        .where(OrganizationMember.organization_id == org_id)
        .order_by(OrganizationMember.joined_at.asc())
    ).all()
    return [
        MemberResponse(
            id=member.id,
            user_id=member.user_id,
            full_name=prof.full_name,
            email=prof.email,
            role=member.role,
            status=member.status,
            joined_at=member.joined_at,
        )
        for member, prof in rows
    ]


@router.patch("/organizations/{org_id}/members/{member_id}", response_model=MemberResponse)
def update_member(
    org_id: uuid.UUID,
    member_id: uuid.UUID,
    payload: MemberRoleUpdate,
    profile: Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
) -> MemberResponse:
    _require_org_member(db, org_id, profile.id, roles=(MemberRole.ADMIN,))
    target = db.scalar(
        select(OrganizationMember).where(
            OrganizationMember.id == member_id,
            OrganizationMember.organization_id == org_id,
        )
    )
    if target is None:
        raise NotFoundError("Member not found.")
    if target.user_id == profile.id and payload.role is not None and payload.role != target.role:
        raise AuthorizationError("Administrators cannot modify their own role.")
    if payload.role is not None:
        target.role = payload.role
    if payload.status is not None:
        target.status = payload.status
    record_audit_log(
        db,
        organization_id=org_id,
        user_id=profile.id,
        action="MEMBER_UPDATED",
        resource_type="organization_member",
        resource_id=str(member_id),
    )
    db.commit()
    db.refresh(target)
    target_profile = db.get(Profile, target.user_id)
    return MemberResponse(
        id=target.id,
        user_id=target.user_id,
        full_name=target_profile.full_name if target_profile else "",
        email=target_profile.email if target_profile else "",
        role=target.role,
        status=target.status,
        joined_at=target.joined_at,
    )


@router.post(
    "/organizations/{org_id}/invitations",
    response_model=InvitationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_invitation(
    org_id: uuid.UUID,
    payload: InvitationCreate,
    profile: Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> InvitationResponse:
    _require_org_member(db, org_id, profile.id, roles=(MemberRole.ADMIN,))
    raw_token, token_hash = generate_invitation_token()
    expires_at = datetime.now(UTC) + timedelta(hours=payload.expires_in_hours)

    invitation = OrganizationInvitation(
        organization_id=org_id,
        email=payload.email.lower(),
        role=payload.role,
        token_hash=token_hash,
        expires_at=expires_at,
        invited_by=profile.id,
    )
    db.add(invitation)
    record_audit_log(
        db,
        organization_id=org_id,
        user_id=profile.id,
        action="INVITATION_CREATED",
        resource_type="organization_invitation",
        resource_id=str(invitation.id),
        metadata={"role": payload.role.value},
    )
    db.commit()
    db.refresh(invitation)

    invite_url = f"{settings.FRONTEND_URL.rstrip('/')}/onboarding?invite={raw_token}"
    return InvitationResponse(
        id=invitation.id,
        organization_id=invitation.organization_id,
        email=invitation.email,
        role=invitation.role,
        expires_at=invitation.expires_at,
        accepted_at=invitation.accepted_at,
        invitation_token=raw_token,
        invitation_url=invite_url,
    )


@router.post("/invitations/accept", response_model=OrganizationResponse)
def accept_invitation(
    payload: AcceptInvitationRequest,
    profile: Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
) -> Organization:
    token_hash = hash_invitation_token(payload.token)
    invitation = db.scalar(
        select(OrganizationInvitation).where(OrganizationInvitation.token_hash == token_hash)
    )
    if invitation is None:
        raise NotFoundError("Invalid invitation token.")
    if invitation.accepted_at is not None:
        raise ConflictError("Invitation has already been accepted.")

    expires_at = invitation.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=UTC)
    if expires_at < datetime.now(UTC):
        raise AuthorizationError("Invitation has expired.")

    if invitation.email.lower() != profile.email.lower():
        raise AuthorizationError(
            "Invitation email does not match your authenticated account."
        )

    existing = db.scalar(
        select(OrganizationMember).where(
            OrganizationMember.organization_id == invitation.organization_id,
            OrganizationMember.user_id == profile.id,
        )
    )
    if existing is None:
        db.add(
            OrganizationMember(
                organization_id=invitation.organization_id,
                user_id=profile.id,
                role=invitation.role,
                status=MemberStatus.ACTIVE,
            )
        )
    invitation.accepted_at = datetime.now(UTC)
    record_audit_log(
        db,
        organization_id=invitation.organization_id,
        user_id=profile.id,
        action="INVITATION_ACCEPTED",
        resource_type="organization_invitation",
        resource_id=str(invitation.id),
    )
    db.commit()

    org = db.get(Organization, invitation.organization_id)
    assert org is not None
    return org
