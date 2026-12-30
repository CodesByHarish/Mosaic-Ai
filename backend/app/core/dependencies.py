import uuid
from collections.abc import Callable

from fastapi import Depends, Header
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.exceptions import AuthenticationError, AuthorizationError
from app.core.security import AuthenticatedIdentity, verify_access_token
from app.db.session import get_db
from app.models.organization import MemberRole, MemberStatus, OrganizationMember
from app.models.profile import Profile

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_identity(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    settings: Settings = Depends(get_settings),
) -> AuthenticatedIdentity:
    if not credentials or not credentials.credentials:
        raise AuthenticationError("Bearer token required.")
    return verify_access_token(credentials.credentials, settings)


def get_current_profile(
    identity: AuthenticatedIdentity = Depends(get_current_identity),
    db: Session = Depends(get_db),
) -> Profile:
    """Resolve or create the authenticated user's Profile."""
    profile = db.scalar(
        select(Profile).where(Profile.auth_user_id == identity.auth_user_id)
    )
    if profile is None:
        profile = Profile(
            auth_user_id=identity.auth_user_id,
            email=identity.email,
            full_name=identity.full_name,
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


def get_current_membership(
    profile: Profile = Depends(get_current_profile),
    x_organization_id: str | None = Header(default=None, alias="X-Organization-Id"),
    db: Session = Depends(get_db),
) -> OrganizationMember:
    """
    Verify authenticated membership in the target organization.
    Never trusts client-supplied organization_id without verifying active DB membership.
    """
    stmt = select(OrganizationMember).where(
        OrganizationMember.user_id == profile.id,
        OrganizationMember.status == MemberStatus.ACTIVE,
    )
    if x_organization_id:
        try:
            org_uuid = uuid.UUID(x_organization_id)
        except ValueError as exc:
            raise AuthorizationError("Invalid X-Organization-Id header.") from exc
        stmt = stmt.where(OrganizationMember.organization_id == org_uuid)

    membership = db.scalar(stmt.order_by(OrganizationMember.joined_at.asc()))
    if membership is None:
        raise AuthorizationError(
            "No active organization membership found. Complete onboarding or select a valid organization."
        )
    return membership


def require_roles(*allowed_roles: MemberRole) -> Callable[..., OrganizationMember]:
    """Dependency factory enforcing organization-level RBAC."""

    def _role_guard(
        membership: OrganizationMember = Depends(get_current_membership),
    ) -> OrganizationMember:
        if membership.role not in allowed_roles:
            raise AuthorizationError(
                f"Requires one of roles: {', '.join(r.value for r in allowed_roles)}"
            )
        return membership

    return _role_guard
