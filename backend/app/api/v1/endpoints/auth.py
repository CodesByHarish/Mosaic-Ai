from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.dependencies import get_current_profile
from app.db.session import get_db
from app.models.organization import Organization, OrganizationMember
from app.models.profile import Profile
from app.schemas.auth import MembershipSummary, UserMeResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.get("/me", response_model=UserMeResponse)
def get_me(
    profile: Profile = Depends(get_current_profile),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> UserMeResponse:
    rows = db.execute(
        select(OrganizationMember, Organization.name)
        .join(Organization, Organization.id == OrganizationMember.organization_id)
        .where(OrganizationMember.user_id == profile.id)
    ).all()

    memberships = [
        MembershipSummary(
            organization_id=member.organization_id,
            organization_name=org_name,
            role=member.role,
            status=member.status,
        )
        for member, org_name in rows
    ]

    return UserMeResponse(
        id=profile.id,
        auth_user_id=profile.auth_user_id,
        email=profile.email,
        full_name=profile.full_name,
        avatar_url=profile.avatar_url,
        app_env=settings.APP_ENV,
        demo_mode=settings.DEMO_MODE,
        memberships=memberships,
    )
