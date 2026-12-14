from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.placement import Roadmap
from app.models.user import User
from app.schemas.all_schemas import APIResponse, GenerateRoadmapRequest, ReorderRoadmapRequest
from app.services.nlp.analyzer import nlp_analyzer

router = APIRouter(prefix="/roadmap", tags=["Learning Roadmap"])


@router.post("/generate", response_model=APIResponse)
async def generate_roadmap(
    payload: GenerateRoadmapRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    tasks = nlp_analyzer.generate_roadmap(payload.target_role, payload.missing_skills, payload.duration_weeks)
    roadmap = Roadmap(
        user_id=current_user.id,
        title=f"{payload.duration_weeks}-Week {payload.target_role} Plan",
        target_role=payload.target_role,
        duration_weeks=payload.duration_weeks,
        target_date=payload.target_date,
        tasks=tasks,
    )
    db.add(roadmap)
    await db.flush()
    return APIResponse(
        data={
            "id": roadmap.id,
            "title": roadmap.title,
            "target_role": roadmap.target_role,
            "duration_weeks": roadmap.duration_weeks,
            "target_date": roadmap.target_date,
            "tasks": roadmap.tasks,
        },
        message="Personalized roadmap generated",
    )


@router.get("/latest", response_model=APIResponse)
async def get_latest_roadmap(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    roadmap = await db.scalar(select(Roadmap).where(Roadmap.user_id == current_user.id).order_by(desc(Roadmap.created_at)))
    if not roadmap:
        return APIResponse(data=None, message="No roadmap generated yet")
    return APIResponse(
        data={
            "id": roadmap.id,
            "title": roadmap.title,
            "target_role": roadmap.target_role,
            "duration_weeks": roadmap.duration_weeks,
            "target_date": roadmap.target_date,
            "tasks": roadmap.tasks,
        }
    )


@router.patch("/{roadmap_id}/reorder", response_model=APIResponse)
async def reorder_roadmap(
    roadmap_id: str,
    payload: ReorderRoadmapRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    roadmap = await db.scalar(select(Roadmap).where(Roadmap.id == roadmap_id, Roadmap.user_id == current_user.id))
    if not roadmap:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Roadmap not found")
    roadmap.tasks = payload.tasks
    return APIResponse(data={"tasks": roadmap.tasks}, message="Roadmap order saved")


@router.post("/{roadmap_id}/tasks/{task_id}/toggle", response_model=APIResponse)
async def toggle_roadmap_task(
    roadmap_id: str,
    task_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    roadmap = await db.scalar(select(Roadmap).where(Roadmap.id == roadmap_id, Roadmap.user_id == current_user.id))
    if not roadmap:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Roadmap not found")

    updated_tasks = []
    delta_xp = 0
    for t in roadmap.tasks:
        if t.get("id") == task_id:
            new_state = not bool(t.get("completed", False))
            t["completed"] = new_state
            delta_xp = int(t.get("xp", 50)) if new_state else -int(t.get("xp", 50))
        updated_tasks.append(t)

    roadmap.tasks = updated_tasks
    current_user.xp = max(0, current_user.xp + delta_xp)
    old_level = current_user.level
    new_level = min(10, 1 + current_user.xp // 250)
    current_user.level = new_level

    return APIResponse(
        data={
            "tasks": updated_tasks,
            "xp": current_user.xp,
            "level": current_user.level,
            "leveled_up": new_level > old_level,
        },
        message="Task progress updated",
    )
