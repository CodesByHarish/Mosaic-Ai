from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_membership
from app.models.organization import OrganizationMember
from app.modules.meet.schemas import MeetStatusResponse
from app.modules.meet.service import MeetService

router = APIRouter(prefix="/meet", tags=["Mosaic Meet"])


@router.get("/status", response_model=MeetStatusResponse)
def get_meet_status(
    _membership: OrganizationMember = Depends(get_current_membership),
) -> MeetStatusResponse:
    return MeetService().get_status()
