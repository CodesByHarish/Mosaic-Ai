import uuid
from typing import Any

from sqlalchemy.orm import Session

from app.models.platform import AuditLog


def record_audit_log(
    db: Session,
    *,
    organization_id: uuid.UUID,
    user_id: uuid.UUID | None,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
    metadata: dict[str, Any] | None = None,
) -> AuditLog:
    """
    Record an audit log entry.
    Callers MUST NOT include raw confidential content or secrets in metadata.
    """
    safe_meta = {
        k: v
        for k, v in (metadata or {}).items()
        if k.lower() not in {"content", "raw_content", "password", "token", "secret"}
    }
    entry = AuditLog(
        organization_id=organization_id,
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        sanitized_metadata=safe_meta,
    )
    db.add(entry)
    return entry
