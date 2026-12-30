import enum
import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    Enum,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    String,
    Text,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, PortableJSON, UUIDPrimaryKeyMixin, utc_now


class ChannelType(str, enum.Enum):
    TWIN = "twin"
    MAIL = "mail"
    BROWSE = "browse"
    MEET = "meet"


class DecisionType(str, enum.Enum):
    ALLOW = "ALLOW"
    REVIEW = "REVIEW"
    PROTECT = "PROTECT"


class RiskLevel(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"
    UNKNOWN = "UNKNOWN"


class DisclosureStatus(str, enum.Enum):
    CONFIRMED = "CONFIRMED"
    BLOCKED = "BLOCKED"
    PENDING_REVIEW = "PENDING_REVIEW"


class DeliveryStatus(str, enum.Enum):
    DELIVERED = "DELIVERED"
    BLOCKED = "BLOCKED"
    PENDING = "PENDING"


class AlertSeverity(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class AlertStatus(str, enum.Enum):
    OPEN = "OPEN"
    IN_REVIEW = "IN_REVIEW"
    RESOLVED = "RESOLVED"
    DISMISSED = "DISMISSED"


class Evaluation(Base, UUIDPrimaryKeyMixin):
    __tablename__ = "evaluations"
    __table_args__ = (
        UniqueConstraint("organization_id", "id", name="uq_evaluations_org_id"),
        Index("ix_evaluations_org_id", "organization_id"),
    )

    organization_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    requested_by: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("profiles.id", ondelete="RESTRICT"),
        nullable=False,
    )
    channel: Mapped[ChannelType] = mapped_column(
        Enum(ChannelType, name="channel_type_enum"),
        nullable=False,
    )
    decision: Mapped[DecisionType] = mapped_column(
        Enum(DecisionType, name="decision_type_enum"),
        nullable=False,
    )
    risk_level: Mapped[RiskLevel] = mapped_column(
        Enum(RiskLevel, name="risk_level_enum"),
        default=RiskLevel.UNKNOWN,
        nullable=False,
    )
    content_hash: Mapped[str] = mapped_column(String(128), nullable=False)
    engine_mode: Mapped[str] = mapped_column(String(40), nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )


class Disclosure(Base, UUIDPrimaryKeyMixin):
    __tablename__ = "disclosures"
    __table_args__ = (
        UniqueConstraint("organization_id", "id", name="uq_disclosures_org_id"),
        UniqueConstraint(
            "organization_id",
            "idempotency_key",
            name="uq_disclosures_org_idempotency",
        ),
        ForeignKeyConstraint(
            ["organization_id", "evaluation_id"],
            ["evaluations.organization_id", "evaluations.id"],
            ondelete="SET NULL",
            name="fk_disclosure_org_evaluation",
        ),
        Index("ix_disclosures_org_id", "organization_id"),
    )

    organization_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    sender_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("profiles.id", ondelete="RESTRICT"),
        nullable=False,
    )
    channel: Mapped[ChannelType] = mapped_column(
        Enum(ChannelType, name="channel_type_enum"),
        nullable=False,
    )
    document_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True), nullable=True)
    evaluation_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True), nullable=True)
    status: Mapped[DisclosureStatus] = mapped_column(
        Enum(DisclosureStatus, name="disclosure_status_enum"),
        default=DisclosureStatus.CONFIRMED,
        nullable=False,
    )
    external_delivery_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    idempotency_key: Mapped[str | None] = mapped_column(String(255), nullable=True)
    content_hash: Mapped[str] = mapped_column(String(128), nullable=False)
    confirmed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )


class DisclosureRecipient(Base, UUIDPrimaryKeyMixin):
    __tablename__ = "disclosure_recipients"
    __table_args__ = (
        ForeignKeyConstraint(
            ["organization_id", "disclosure_id"],
            ["disclosures.organization_id", "disclosures.id"],
            ondelete="CASCADE",
            name="fk_dr_org_disclosure",
        ),
        ForeignKeyConstraint(
            ["organization_id", "recipient_id"],
            ["recipients.organization_id", "recipients.id"],
            ondelete="CASCADE",
            name="fk_dr_org_recipient",
        ),
        UniqueConstraint(
            "disclosure_id", "recipient_id", name="uq_disclosure_recipient_pair"
        ),
    )

    organization_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    disclosure_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), nullable=False)
    recipient_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), nullable=False)
    delivery_status: Mapped[DeliveryStatus] = mapped_column(
        Enum(DeliveryStatus, name="delivery_status_enum"),
        default=DeliveryStatus.DELIVERED,
        nullable=False,
    )


class DisclosureFact(Base, UUIDPrimaryKeyMixin):
    __tablename__ = "disclosure_facts"
    __table_args__ = (
        ForeignKeyConstraint(
            ["organization_id", "disclosure_id"],
            ["disclosures.organization_id", "disclosures.id"],
            ondelete="CASCADE",
            name="fk_df_org_disclosure",
        ),
        ForeignKeyConstraint(
            ["organization_id", "relationship_id"],
            ["relationships.organization_id", "relationships.id"],
            ondelete="CASCADE",
            name="fk_df_org_relationship",
        ),
        ForeignKeyConstraint(
            ["organization_id", "recipient_id"],
            ["recipients.organization_id", "recipients.id"],
            ondelete="CASCADE",
            name="fk_df_org_recipient",
        ),
    )

    organization_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    disclosure_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), nullable=False)
    relationship_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), nullable=False)
    recipient_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), nullable=False)


class SecurityEvent(Base, UUIDPrimaryKeyMixin):
    __tablename__ = "security_events"
    __table_args__ = (
        ForeignKeyConstraint(
            ["organization_id", "evaluation_id"],
            ["evaluations.organization_id", "evaluations.id"],
            ondelete="SET NULL",
            name="fk_se_org_evaluation",
        ),
        Index("ix_security_events_org_id", "organization_id"),
    )

    organization_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("profiles.id", ondelete="RESTRICT"),
        nullable=False,
    )
    evaluation_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True), nullable=True)
    event_type: Mapped[str] = mapped_column(String(120), nullable=False)
    severity: Mapped[AlertSeverity] = mapped_column(
        Enum(AlertSeverity, name="alert_severity_enum"),
        default=AlertSeverity.MEDIUM,
        nullable=False,
    )
    status: Mapped[AlertStatus] = mapped_column(
        Enum(AlertStatus, name="alert_status_enum"),
        default=AlertStatus.OPEN,
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )


class Policy(Base, UUIDPrimaryKeyMixin):
    __tablename__ = "policies"
    __table_args__ = (Index("ix_policies_org_id", "organization_id"),)

    organization_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    policy_type: Mapped[str] = mapped_column(String(80), nullable=False)
    configuration: Mapped[dict] = mapped_column(PortableJSON, default=dict, nullable=False)
    enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )
