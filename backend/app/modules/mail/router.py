from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_membership
from app.models.organization import OrganizationMember
from app.modules.mail.schemas import MailStatusResponse
from app.modules.mail.service import MailService

router = APIRouter(prefix="/mail", tags=["Mosaic Mail"])


@router.get("/status", response_model=MailStatusResponse)
def get_mail_status(
    _membership: OrganizationMember = Depends(get_current_membership),
) -> MailStatusResponse:
    return MailService().get_status()
