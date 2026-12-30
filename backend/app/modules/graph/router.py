from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_membership
from app.models.organization import OrganizationMember
from app.modules.graph.schemas import GraphStatusResponse
from app.modules.graph.service import GraphService

router = APIRouter(prefix="/graph", tags=["Mosaic Graph"])


@router.get("/status", response_model=GraphStatusResponse)
def get_graph_status(
    _membership: OrganizationMember = Depends(get_current_membership),
) -> GraphStatusResponse:
    return GraphService().get_status()
