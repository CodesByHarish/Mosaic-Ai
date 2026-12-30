import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from app.models.recipient import RecipientType, VerificationStatus


class RecipientIdentityResponse(BaseModel):
    id: uuid.UUID
    platform: str
    external_identifier: str
    verification_status: VerificationStatus

    model_config = {"from_attributes": True}


class RecipientCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    recipient_type: RecipientType
    email: EmailStr | None = None
    domain: str | None = Field(default=None, max_length=255)
    description: str | None = Field(default=None, max_length=1000)


class RecipientUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    recipient_type: RecipientType | None = None
    email: EmailStr | None = None
    domain: str | None = Field(default=None, max_length=255)
    description: str | None = Field(default=None, max_length=1000)
    archived: bool | None = None


class RecipientResponse(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    name: str
    recipient_type: RecipientType
    email: str | None = None
    domain: str | None = None
    description: str | None = None
    archived: bool
    created_at: datetime
    identities: list[RecipientIdentityResponse] = Field(default_factory=list)

    model_config = {"from_attributes": True}
