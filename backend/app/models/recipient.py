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
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, UUIDPrimaryKeyMixin, utc_now


class RecipientType(str, enum.Enum):
    EXTERNAL_VENDOR = "EXTERNAL_VENDOR"
    CUSTOMER = "CUSTOMER"
    INDIVIDUAL = "INDIVIDUAL"
    ORGANIZATION = "ORGANIZATION"
    AI_SERVICE = "AI_SERVICE"
    PUBLIC_AUDIENCE = "PUBLIC_AUDIENCE"
    MEETING_AUDIENCE = "MEETING_AUDIENCE"


class VerificationStatus(str, enum.Enum):
    UNVERIFIED = "UNVERIFIED"
    VERIFIED = "VERIFIED"


class Recipient(Base, UUIDPrimaryKeyMixin):
    __tablename__ = "recipients"
    __table_args__ = (
        UniqueConstraint("organization_id", "id", name="uq_recipients_org_id"),
        Index("ix_recipients_org_id", "organization_id"),
        Index("ix_recipients_org_type", "organization_id", "recipient_type"),
    )

    organization_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    recipient_type: Mapped[RecipientType] = mapped_column(
        Enum(RecipientType, name="recipient_type_enum"),
        nullable=False,
    )
    email: Mapped[str | None] = mapped_column(String(320), nullable=True)
    domain: Mapped[str | None] = mapped_column(String(255), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    archived: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )

    identities: Mapped[list["RecipientIdentity"]] = relationship(
        back_populates="recipient",
        cascade="all, delete-orphan",
        overlaps="recipient",
    )


class RecipientIdentity(Base, UUIDPrimaryKeyMixin):
    __tablename__ = "recipient_identities"
    __table_args__ = (
        ForeignKeyConstraint(
            ["organization_id", "recipient_id"],
            ["recipients.organization_id", "recipients.id"],
            ondelete="CASCADE",
            name="fk_recipient_identity_org_recipient",
        ),
        UniqueConstraint(
            "organization_id",
            "platform",
            "external_identifier",
            name="uq_recipient_identity_platform_ext",
        ),
    )

    organization_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    recipient_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), nullable=False)
    platform: Mapped[str] = mapped_column(String(80), nullable=False)
    external_identifier: Mapped[str] = mapped_column(String(320), nullable=False)
    verification_status: Mapped[VerificationStatus] = mapped_column(
        Enum(VerificationStatus, name="verification_status_enum"),
        default=VerificationStatus.UNVERIFIED,
        nullable=False,
    )

    recipient: Mapped["Recipient"] = relationship(
        back_populates="identities",
        overlaps="identities",
    )
