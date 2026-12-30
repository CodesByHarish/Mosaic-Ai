from fastapi import APIRouter

from app.api.v1.endpoints import (
    alerts,
    auth,
    dashboard,
    disclosures,
    evaluations,
    health,
    organizations,
    policies,
    recipients,
)
from app.modules.browse.router import router as browse_router
from app.modules.graph.router import router as graph_router
from app.modules.mail.router import router as mail_router
from app.modules.meet.router import router as meet_router
from app.modules.twin.router import router as twin_router

api_router = APIRouter()

# Core foundation endpoints
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(organizations.router)
api_router.include_router(recipients.router)
api_router.include_router(dashboard.router)
api_router.include_router(alerts.router)
api_router.include_router(policies.router)
api_router.include_router(evaluations.router)
api_router.include_router(disclosures.router)

# Module namespaces (developers work inside app/modules/<name>/)
api_router.include_router(twin_router)
api_router.include_router(mail_router)
api_router.include_router(browse_router)
api_router.include_router(meet_router)
api_router.include_router(graph_router)
