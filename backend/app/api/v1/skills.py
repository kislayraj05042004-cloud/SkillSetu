import json
from pathlib import Path
from fastapi import APIRouter, Depends, File, Query, UploadFile
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.placement import CampusJob, SkillAnalysis
from app.models.user import User
from app.schemas.all_schemas import APIResponse, AnalyzeSkillGapRequest
from app.services.file_service import extract_text_from_pdf_bytes, save_validated_upload
from app.services.nlp.analyzer import nlp_analyzer

router = APIRouter(prefix="/skills", tags=["Skill-Gap Analyzer"])
DATA_DIR = Path(__file__).resolve().parents[2] / "data"


@router.get("/ontology", response_model=APIResponse)
async def get_skill_ontology(search: str = Query(default="", max_length=60), limit: int = Query(default=50, ge=1, le=600)):
    q = search.strip().lower()
    items = [s for s in nlp_analyzer.skills_list if not q or q in s["name"].lower() or any(q in a for a in s.get("aliases", []))]
    return APIResponse(data={"total": len(items), "skills": items[:limit]})


@router.get("/jobs", response_model=APIResponse)
async def list_real_jds(db: AsyncSession = Depends(get_db)):
    with open(DATA_DIR / "job_descriptions.json", "r", encoding="utf-8") as f:
        preset_jobs = json.load(f)["jobs"]
    campus_rows = (await db.scalars(select(CampusJob).where(CampusJob.is_active.is_(True)).order_by(desc(CampusJob.created_at)))).all()
    campus_list = [
        {
            "id": row.id,
            "company": row.company,
            "role": row.role,
            "tier": "Campus Drive",
            "location": row.location,
            "salary_min_lpa": row.salary_min_lpa,
            "salary_max_lpa": row.salary_max_lpa,
            "min_cgpa": row.min_cgpa,
            "jd_text": row.jd_text,
        }
        for row in campus_rows
    ]
    return APIResponse(data={"jobs": campus_list + preset_jobs})


@router.post("/analyze", response_model=APIResponse)
async def analyze_jd(
    payload: AnalyzeSkillGapRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    skills_to_use = payload.user_skills if payload.user_skills is not None else (current_user.skills or [])
    result = nlp_analyzer.analyze(
        jd_text=payload.jd_text,
        user_skills=skills_to_use,
        company_name=payload.company_name,
        role_title=payload.role_title,
    )

    record = SkillAnalysis(
        user_id=current_user.id,
        company_name=payload.company_name,
        role_title=payload.role_title,
        jd_text=payload.jd_text[:10000],
        match_score=result["match_score"],
        cosine_similarity=result["cosine_similarity"],
        matched_skills=result["matched_skills"],
        partial_skills=result["partial_skills"],
        missing_skills=result["missing_skills"],
        category_breakdown=result["category_breakdown"],
        salary_range_lpa=result["salary_range_lpa"],
        readiness_badge=result["readiness_badge"],
    )
    db.add(record)
    await db.flush()
    return APIResponse(data={"analysis_id": record.id, **result}, message="Skill-gap analysis complete")


@router.post("/upload-jd-pdf", response_model=APIResponse)
async def upload_jd_pdf(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    _, raw_bytes = await save_validated_upload(file, {".pdf"})
    jd_text = extract_text_from_pdf_bytes(raw_bytes)
    return APIResponse(data={"jd_text": jd_text}, message="JD PDF extracted successfully")


@router.get("/history", response_model=APIResponse)
async def analysis_history(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=15, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * page_size
    rows = (
        await db.scalars(
            select(SkillAnalysis)
            .where(SkillAnalysis.user_id == current_user.id)
            .order_by(desc(SkillAnalysis.created_at))
            .offset(offset)
            .limit(page_size)
        )
    ).all()
    items = [
        {
            "id": r.id,
            "company_name": r.company_name,
            "role_title": r.role_title,
            "match_score": r.match_score,
            "cosine_similarity": r.cosine_similarity,
            "matched_skills": r.matched_skills,
            "partial_skills": r.partial_skills,
            "missing_skills": r.missing_skills,
            "category_breakdown": r.category_breakdown,
            "salary_range_lpa": r.salary_range_lpa,
            "readiness_badge": r.readiness_badge,
            "created_at": r.created_at.isoformat(),
        }
        for r in rows
    ]
    return APIResponse(data={"items": items, "page": page, "page_size": page_size})
