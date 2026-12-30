from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.security import hash_invitation_token
from app.models.organization import MemberRole, OrganizationInvitation
from app.models.profile import Profile


def _auth_headers(email: str, org_id: str | None = None) -> dict[str, str]:
    headers = {"Authorization": f"Bearer dev:{email}"}
    if org_id:
        headers["X-Organization-Id"] = org_id
    return headers


def test_health_and_readiness(client: TestClient) -> None:
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    ready = client.get("/api/v1/health/ready")
    assert ready.status_code == 200
    assert ready.json()["database"] == "connected"


def test_production_rejects_dev_auth() -> None:
    with pytest.raises(ValueError, match="DEV_AUTH_ENABLED"):
        Settings(
            APP_ENV="production",
            DEV_AUTH_ENABLED=True,
            DEMO_MODE=False,
            INTELLIGENCE_ENGINE_MODE="production",
            SUPABASE_URL="https://example.supabase.co",
            SUPABASE_JWT_SECRET="test-secret",
        )


def test_auth_required(client: TestClient) -> None:
    res = client.get("/api/v1/auth/me")
    assert res.status_code == 401


def test_org_isolation_rbac_and_recipients(client: TestClient) -> None:
    # Org A created by Alice
    org_a = client.post(
        "/api/v1/organizations",
        json={"name": "Org Alpha", "timezone": "UTC"},
        headers=_auth_headers("alice@alpha.test"),
    )
    assert org_a.status_code == 201
    org_a_id = org_a.json()["id"]

    # Org B created by Bob
    org_b = client.post(
        "/api/v1/organizations",
        json={"name": "Org Beta", "timezone": "UTC"},
        headers=_auth_headers("bob@beta.test"),
    )
    assert org_b.status_code == 201
    org_b_id = org_b.json()["id"]

    # Alice creates recipient in Org A
    rec = client.post(
        "/api/v1/recipients",
        json={"name": "Northstar Staffing", "recipient_type": "EXTERNAL_VENDOR"},
        headers=_auth_headers("alice@alpha.test", org_a_id),
    )
    assert rec.status_code == 201
    rec_id = rec.json()["id"]

    # Bob cannot read Alice's recipient (cross-organization isolation)
    cross_get = client.get(
        f"/api/v1/recipients/{rec_id}",
        headers=_auth_headers("bob@beta.test", org_b_id),
    )
    assert cross_get.status_code == 404

    # Bob cannot impersonate Org A via X-Organization-Id header
    impersonate = client.get(
        "/api/v1/recipients",
        headers=_auth_headers("bob@beta.test", org_a_id),
    )
    assert impersonate.status_code == 403

    # Alice updates recipient
    patch = client.patch(
        f"/api/v1/recipients/{rec_id}",
        json={"domain": "northstar.example.com"},
        headers=_auth_headers("alice@alpha.test", org_a_id),
    )
    assert patch.status_code == 200
    assert patch.json()["domain"] == "northstar.example.com"


def test_invitation_acceptance_and_expired_rejection(
    client: TestClient, db_session: Session
) -> None:
    org = client.post(
        "/api/v1/organizations",
        json={"name": "Invite Org", "timezone": "UTC"},
        headers=_auth_headers("owner@invite.example.com"),
    ).json()
    org_id = org["id"]

    # Valid invitation
    inv = client.post(
        f"/api/v1/organizations/{org_id}/invitations",
        json={"email": "newemp@invite.example.com", "role": "EMPLOYEE"},
        headers=_auth_headers("owner@invite.example.com", org_id),
    )
    assert inv.status_code == 201
    token = inv.json()["invitation_token"]

    accept = client.post(
        "/api/v1/invitations/accept",
        json={"token": token},
        headers=_auth_headers("newemp@invite.example.com"),
    )
    assert accept.status_code == 200

    # Employee cannot create invitations (RBAC enforcement)
    emp_invite = client.post(
        f"/api/v1/organizations/{org_id}/invitations",
        json={"email": "another@invite.example.com", "role": "EMPLOYEE"},
        headers=_auth_headers("newemp@invite.example.com", org_id),
    )
    assert emp_invite.status_code == 403

    # Expired invitation rejection
    owner_profile = db_session.query(Profile).filter_by(email="owner@invite.example.com").first()
    assert owner_profile is not None
    expired_raw = "expired-token-1234567890"
    db_session.add(
        OrganizationInvitation(
            organization_id=org_id if isinstance(org_id, type(owner_profile.id)) else __import__("uuid").UUID(org_id),
            email="late@invite.example.com",
            role=MemberRole.EMPLOYEE,
            token_hash=hash_invitation_token(expired_raw),
            expires_at=datetime.now(UTC) - timedelta(hours=1),
            invited_by=owner_profile.id,
        )
    )
    db_session.commit()

    expired_res = client.post(
        "/api/v1/invitations/accept",
        json={"token": expired_raw},
        headers=_auth_headers("late@invite.example.com"),
    )
    assert expired_res.status_code == 403


def test_mock_engine_decisions_draft_isolation_and_idempotency(client: TestClient) -> None:
    org = client.post(
        "/api/v1/organizations",
        json={"name": "Eval Org", "timezone": "UTC"},
        headers=_auth_headers("sec@eval.test"),
    ).json()
    org_id = org["id"]
    rec = client.post(
        "/api/v1/recipients",
        json={"name": "Apex Services", "recipient_type": "EXTERNAL_VENDOR"},
        headers=_auth_headers("sec@eval.test", org_id),
    ).json()
    rec_id = rec["id"]

    # ALLOW
    allow_res = client.post(
        "/api/v1/evaluate",
        json={
            "channel": "mail",
            "recipient_ids": [rec_id],
            "content_type": "text",
            "content": "Office closed on Friday for holiday.",
        },
        headers=_auth_headers("sec@eval.test", org_id),
    )
    assert allow_res.status_code == 200
    assert allow_res.json()["decision"] == "ALLOW"

    # REVIEW
    review_res = client.post(
        "/api/v1/evaluate",
        json={
            "channel": "mail",
            "recipient_ids": [rec_id],
            "content_type": "text",
            "content": "Project NEBULA milestone update.",
        },
        headers=_auth_headers("sec@eval.test", org_id),
    )
    assert review_res.status_code == 200
    assert review_res.json()["decision"] == "REVIEW"

    # PROTECT
    protect_res = client.post(
        "/api/v1/evaluate",
        json={
            "channel": "mail",
            "recipient_ids": [rec_id],
            "content_type": "text",
            "content": "Employee E101 belongs to Project NEBULA and maps to X789.",
        },
        headers=_auth_headers("sec@eval.test", org_id),
    )
    assert protect_res.status_code == 200
    assert protect_res.json()["decision"] == "PROTECT"

    # UNAVAILABLE fixture must NOT approve content
    unavail_res = client.post(
        "/api/v1/evaluate",
        json={
            "channel": "browse",
            "recipient_ids": [rec_id],
            "content_type": "text",
            "content": "Check unavailable",
            "metadata": {"fixture": "ENGINE_UNAVAILABLE"},
        },
        headers=_auth_headers("sec@eval.test", org_id),
    )
    assert unavail_res.status_code == 503

    # Draft evaluations MUST NOT create confirmed disclosures
    disclosures_before = client.get(
        "/api/v1/disclosures",
        headers=_auth_headers("sec@eval.test", org_id),
    ).json()
    assert disclosures_before["total"] == 0

    # Confirmed disclosure with idempotency_key
    eval_id = allow_res.json()["evaluation_id"]
    payload = {
        "channel": "mail",
        "evaluation_id": eval_id,
        "recipient_ids": [rec_id],
        "content": "Office closed on Friday for holiday.",
        "idempotency_key": "msg-idem-001",
    }
    d1 = client.post(
        "/api/v1/disclosures",
        json=payload,
        headers=_auth_headers("sec@eval.test", org_id),
    )
    assert d1.status_code == 201
    d2 = client.post(
        "/api/v1/disclosures",
        json=payload,
        headers=_auth_headers("sec@eval.test", org_id),
    )
    assert d2.status_code == 201
    assert d1.json()["id"] == d2.json()["id"]


def test_module_status_endpoints(client: TestClient) -> None:
    org = client.post(
        "/api/v1/organizations",
        json={"name": "Module Org", "timezone": "UTC"},
        headers=_auth_headers("mod@eval.test"),
    ).json()
    org_id = org["id"]
    for mod in ["twin", "mail", "browse", "meet", "graph"]:
        res = client.get(
            f"/api/v1/{mod}/status",
            headers=_auth_headers("mod@eval.test", org_id),
        )
        assert res.status_code == 200
        assert res.json()["module"] == mod
        assert res.json()["implemented"] is False
