import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field

from app.models.security import (
    AlertSeverity,
    AlertStatus,
    ChannelType,
    DisclosureStatus,
)


class AlertResponse(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    user_id: uuid.UUID
    evaluation_id: uuid.UUID | None = None
    event_type: str
    severity: AlertSeverity
    status: AlertStatus
    created_at: datetime

    model_config = {"from_attributes": True}


class AlertUpdate(BaseModel):
    status: AlertStatus


class PolicyCreate(BaseModel):
    name: str = Field(min_length=2, max_length=200)
    description: str | None = Field(default=None, max_length=1000)
    policy_type: str = Field(min_length=2, max_length=80)
    configuration: dict[str, Any] = Field(default_factory=dict)
    enabled: bool = True


class PolicyUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=200)
    description: str | None = Field(default=None, max_length=1000)
    configuration: dict[str, Any] | None = None
    enabled: bool | None = None


class PolicyResponse(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    name: str
    description: str | None = None
    policy_type: str
    configuration: dict[str, Any]
    enabled: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class AuditLogResponse(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    user_id: uuid.UUID | None = None
    action: str
    resource_type: str
    resource_id: str | None = None
    sanitized_metadata: dict[str, Any]
    created_at: datetime

    model_config = {"from_attributes": True}


class DisclosureCreate(BaseModel):
    channel: ChannelType
    evaluation_id: uuid.UUID
    recipient_ids: list[uuid.UUID] = Field(min_length=1)
    content: str = Field(min_length=1, max_length=200_000)
    document_id: uuid.UUID | None = None
    external_delivery_id: str | None = Field(default=None, max_length=255)
    idempotency_key: str | None = Field(default=None, max_length=255)


class DisclosureResponse(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    sender_id: uuid.UUID
    channel: ChannelType
    evaluation_id: uuid.UUID | None = None
    status: DisclosureStatus
    external_delivery_id: str | None = None
    content_hash: str
    confirmed_at: datetime | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class DashboardSummaryResponse(BaseModel):
    total_evaluations: int
    confirmed_disclosures: int
    prevented_disclosures: int
    pending_security_reviews: int
    active_recipients: int
    connected_integrations: int
    engine_mode: str


class ActivityItem(BaseModel):
    id: uuid.UUID
    action: str
    resource_type: str
    resource_id: str | None = None
    created_at: datetime
    metadata: dict[str, Any]


class ModuleStatusItem(BaseModel):
    module: str
    display_name: str
    status: str
    implemented: bool
    owner: str
    description: str
