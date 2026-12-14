import json
from pathlib import Path
from fastapi import APIRouter, Depends, Query
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.placement import InterviewAttempt
from app.models.user import User
from app.schemas.all_schemas import APIResponse, InterviewAttemptRequest

router = APIRouter(prefix="/interviews", tags=["Interview Prep"])
DATA_DIR = Path(__file__).resolve().parents[2] / "data"


def _load_bank() -> dict:
    with open(DATA_DIR / "interview_bank.json", "r", encoding="utf-8") as f:
        return json.load(f)


@router.get("/bank", response_model=APIResponse)
async def get_interview_bank(
    company: str = Query(default="All"),
    category: str = Query(default="All"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=30, ge=1, le=250),
):
    bank = _load_bank()
    items = bank["questions"]
    if company != "All":
        items = [q for q in items if company.lower() in q["company"].lower()]
    if category != "All":
        items = [q for q in items if q["category"].lower() == category.lower()]
    start = (page - 1) * page_size
    return APIResponse(
        data={
            "total": len(items),
            "questions": items[start : start + page_size],
            "aptitude": bank["aptitude"],
        }
    )


@router.post("/mock-attempts", response_model=APIResponse)
async def save_mock_attempt(
    payload: InterviewAttemptRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    row = InterviewAttempt(
        user_id=current_user.id,
        company=payload.company,
        question_id=payload.question_id,
        question_text=payload.question_text,
        user_answer=payload.user_answer,
        self_rating=payload.self_rating,
    )
    db.add(row)
    current_user.xp += 35
    current_user.level = min(10, 1 + current_user.xp // 250)
    await db.flush()
    return APIResponse(data={"id": row.id, "xp": current_user.xp, "level": current_user.level}, message="Mock answer saved")


@router.get("/mock-attempts", response_model=APIResponse)
async def list_mock_attempts(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    rows = (
        await db.scalars(
            select(InterviewAttempt)
            .where(InterviewAttempt.user_id == current_user.id)
            .order_by(desc(InterviewAttempt.created_at))
            .limit(30)
        )
    ).all()
    return APIResponse(
        data={
            "attempts": [
                {
                    "id": r.id,
                    "company": r.company,
                    "question_text": r.question_text,
                    "user_answer": r.user_answer,
                    "self_rating": r.self_rating,
                    "created_at": r.created_at.isoformat(),
                }
                for r in rows
            ]
        }
    )
