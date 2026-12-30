from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_membership
from app.models.organization import OrganizationMember
from app.modules.twin.schemas import TwinStatusResponse
from app.modules.twin.service import TwinService

router = APIRouter(prefix="/twin", tags=["Mosaic Twin"])


@router.get("/status", response_model=TwinStatusResponse)
def get_twin_status(
    _membership: OrganizationMember = Depends(get_current_membership),
) -> TwinStatusResponse:
    return TwinService().get_status()
