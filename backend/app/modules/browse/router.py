from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_membership
from app.models.organization import OrganizationMember
from app.modules.browse.schemas import BrowseStatusResponse
from app.modules.browse.service import BrowseService

router = APIRouter(prefix="/browse", tags=["Mosaic Browse"])


@router.get("/status", response_model=BrowseStatusResponse)
def get_browse_status(
    _membership: OrganizationMember = Depends(get_current_membership),
) -> BrowseStatusResponse:
    return BrowseService().get_status()
