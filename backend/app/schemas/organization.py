import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from app.models.organization import MemberRole, MemberStatus


class OrganizationCreate(BaseModel):
    name: str = Field(min_length=2, max_length=200)
    industry: str | None = Field(default=None, max_length=120)
    company_size: str | None = Field(default=None, max_length=60)
    website: str | None = Field(default=None, max_length=500)
    timezone: str = Field(default="UTC", max_length=80)


class OrganizationUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=200)
    industry: str | None = Field(default=None, max_length=120)
    company_size: str | None = Field(default=None, max_length=60)
    website: str | None = Field(default=None, max_length=500)
    timezone: str | None = Field(default=None, max_length=80)


class OrganizationResponse(BaseModel):
    id: uuid.UUID
    name: str
    industry: str | None = None
    company_size: str | None = None
    website: str | None = None
    timezone: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class MemberResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    full_name: str
    email: str
    role: MemberRole
    status: MemberStatus
    joined_at: datetime


class MemberRoleUpdate(BaseModel):
    role: MemberRole | None = None
    status: MemberStatus | None = None


class InvitationCreate(BaseModel):
    email: EmailStr
    role: MemberRole = MemberRole.EMPLOYEE
    expires_in_hours: int = Field(default=72, ge=1, le=336)


class InvitationResponse(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    email: str
    role: MemberRole
    expires_at: datetime
    accepted_at: datetime | None = None
    # Returned once on creation so admin can copy link if email delivery is not configured
    invitation_token: str | None = None
    invitation_url: str | None = None


class AcceptInvitationRequest(BaseModel):
    token: str = Field(min_length=10)
