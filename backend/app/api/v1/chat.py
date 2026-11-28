from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.api import ApiMeta, ApiResponse, ChatRequest, ChatResponse
from app.services.chatbot_service import ChatbotService

router = APIRouter(prefix="/chat", tags=["Assistant"])


@router.post("", response_model=ApiResponse[ChatResponse])
def ask_assistant(
    req: ChatRequest,
    db: Session = Depends(get_db),
):
    res = ChatbotService(db).answer(req)
    return ApiResponse(
        data=res,
        meta=ApiMeta(
            dataSourceType="STATISTICAL_SCORING",
            sourceLabel="EduImpact Data-Grounded Assistant",
        ),
    )
