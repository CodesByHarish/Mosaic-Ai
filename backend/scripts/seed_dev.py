"""
Idempotent development seed script for Mosaic AI.
Restricted strictly to APP_ENV=development. Safe to re-run.
"""

import hashlib
import uuid

from sqlalchemy import select

from app.core.config import get_settings
from app.core.security import DEV_USERS
from app.db.session import SessionLocal
from app.models.organization import MemberRole, MemberStatus, Organization, OrganizationMember
from app.models.profile import Profile
from app.models.recipient import Recipient, RecipientType
from app.models.security import (
    AlertSeverity,
    AlertStatus,
    ChannelType,
    DecisionType,
    Evaluation,
    Policy,
    RiskLevel,
    SecurityEvent,
)
from app.services.audit import record_audit_log

NOVATECH_ORG_ID = uuid.UUID("00000000-0000-0000-0000-000000000001")
NORTHSTAR_RECIPIENT_ID = uuid.UUID("00000000-0000-0000-0000-000000000101")
APEX_RECIPIENT_ID = uuid.UUID("00000000-0000-0000-0000-000000000102")
MEETING_RECIPIENT_ID = uuid.UUID("00000000-0000-0000-0000-000000000103")


def seed() -> None:
    settings = get_settings()
    if not settings.is_development:
        raise RuntimeError("SECURITY ERROR: seed_dev.py can only run when APP_ENV=development.")

    db = SessionLocal()
    try:
        org = db.get(Organization, NOVATECH_ORG_ID)
        if org is None:
            org = Organization(
                id=NOVATECH_ORG_ID,
                name="NovaTech Solutions",
                industry="Enterprise Software",
                company_size="201-500",
                website="https://novatech.example.com",
                timezone="Asia/Kolkata",
            )
            db.add(org)
            db.flush()

        role_map = {
            "admin@novatech.local": MemberRole.ADMIN,
            "analyst@novatech.local": MemberRole.SECURITY_ANALYST,
            "employee@novatech.local": MemberRole.EMPLOYEE,
        }

        admin_profile: Profile | None = None
        for email, info in DEV_USERS.items():
            profile = db.scalar(
                select(Profile).where(Profile.auth_user_id == info["auth_user_id"])
            )
            if profile is None:
                profile = Profile(
                    auth_user_id=info["auth_user_id"],
                    email=info["email"],
                    full_name=info["full_name"],
                )
                db.add(profile)
                db.flush()

            if email == "admin@novatech.local":
                admin_profile = profile

            membership = db.scalar(
                select(OrganizationMember).where(
                    OrganizationMember.organization_id == org.id,
                    OrganizationMember.user_id == profile.id,
                )
            )
            if membership is None:
                db.add(
                    OrganizationMember(
                        organization_id=org.id,
                        user_id=profile.id,
                        role=role_map[email],
                        status=MemberStatus.ACTIVE,
                    )
                )

        seed_recipients = [
            (
                NORTHSTAR_RECIPIENT_ID,
                "Northstar Staffing",
                RecipientType.EXTERNAL_VENDOR,
                "hr-intake@northstar-staffing.example.com",
                "northstar-staffing.example.com",
                "External recruitment and staffing partner",
            ),
            (
                APEX_RECIPIENT_ID,
                "Apex Services",
                RecipientType.EXTERNAL_VENDOR,
                "ops@apex-services.example.com",
                "apex-services.example.com",
                "Managed IT & contractor onboarding vendor",
            ),
            (
                MEETING_RECIPIENT_ID,
                "External Partner Sync Audience",
                RecipientType.MEETING_AUDIENCE,
                None,
                None,
                "External participants in weekly partner calls",
            ),
        ]

        for rec_id, name, r_type, email, domain, desc in seed_recipients:
            if db.get(Recipient, rec_id) is None:
                db.add(
                    Recipient(
                        id=rec_id,
                        organization_id=org.id,
                        name=name,
                        recipient_type=r_type,
                        email=email,
                        domain=domain,
                        description=desc,
                    )
                )

        existing_policy = db.scalar(
            select(Policy).where(
                Policy.organization_id == org.id,
                Policy.name == "Cumulative PII & Health Linkage Guard",
            )
        )
        if existing_policy is None:
            db.add(
                Policy(
                    organization_id=org.id,
                    name="Cumulative PII & Health Linkage Guard",
                    description="Flags disclosures that connect employee identifiers to sensitive medical or HR attributes.",
                    policy_type="CUMULATIVE_INFERENCE",
                    configuration={"max_inference_hops": 4, "block_on_health_link": True},
                    enabled=True,
                )
            )

        sample_eval_id = uuid.UUID("00000000-0000-0000-0000-000000000201")
        if db.get(Evaluation, sample_eval_id) is None and admin_profile is not None:
            db.add(
                Evaluation(
                    id=sample_eval_id,
                    organization_id=org.id,
                    requested_by=admin_profile.id,
                    channel=ChannelType.MAIL,
                    decision=DecisionType.PROTECT,
                    risk_level=RiskLevel.HIGH,
                    content_hash=hashlib.sha256(b"seed-sample-eval").hexdigest(),
                    engine_mode="mock",
                    explanation="[SEED SAMPLE] Simulated cumulative inference warning for NovaTech Solutions.",
                )
            )
            db.add(
                SecurityEvent(
                    organization_id=org.id,
                    user_id=admin_profile.id,
                    evaluation_id=sample_eval_id,
                    event_type="EVALUATION_PROTECT",
                    severity=AlertSeverity.HIGH,
                    status=AlertStatus.OPEN,
                )
            )
            record_audit_log(
                db,
                organization_id=org.id,
                user_id=admin_profile.id,
                action="DEV_SEED_COMPLETED",
                resource_type="organization",
                resource_id=str(org.id),
                metadata={"environment": "development"},
            )

        db.commit()
        print("Development seed completed idempotently for NovaTech Solutions.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
