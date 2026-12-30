import uuid

from pydantic import BaseModel

from app.models.organization import MemberRole, MemberStatus


class MembershipSummary(BaseModel):
    organization_id: uuid.UUID
    organization_name: str
    role: MemberRole
    status: MemberStatus


class UserMeResponse(BaseModel):
    id: uuid.UUID
    auth_user_id: str
    email: str
    full_name: str
    avatar_url: str | None = None
    app_env: str
    demo_mode: bool
    memberships: list[MembershipSummary]
