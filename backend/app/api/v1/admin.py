import csv
import io
from fastapi import APIRouter, Depends, File, HTTPException, Query, Request, UploadFile, status
from fastapi.responses import StreamingResponse
from slowapi.util import get_remote_address
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import hash_password, require_roles
from app.db.session import get_db
from app.models.placement import CampusJob, CustomAssessment, SkillAnalysis
from app.models.user import AuditLog, User, UserRole
from app.schemas.all_schemas import APIResponse, CampusJobCreateRequest, CustomAssessmentCreateRequest

router = APIRouter(prefix="/admin", tags=["Placement Cell Admin"])
admin_guard = require_roles(UserRole.PLACEMENT_OFFICER, UserRole.ADMIN)


@router.get("/analytics", response_model=APIResponse)
async def college_analytics(
    current_user: User = Depends(admin_guard),
    db: AsyncSession = Depends(get_db),
):
    students = (await db.scalars(select(User).where(User.role == UserRole.STUDENT, User.is_active.is_(True)))).all()
    analyses = (await db.scalars(select(SkillAnalysis))).all()

    total_students = len(students)
    avg_match = round(sum(a.match_score for a in analyses) / len(analyses), 1) if analyses else 0.0
    ready_students = len({a.user_id for a in analyses if a.match_score >= 70.0})
    ready_pct = round((ready_students / total_students) * 100, 1) if total_students else 0.0

    gap_counts: dict[str, int] = {}
    for a in analyses:
        for m in a.missing_skills or []:
            name = m.get("name", "")
            if name:
                gap_counts[name] = gap_counts.get(name, 0) + 1

    top_gaps = [{"skill": k, "count": v} for k, v in sorted(gap_counts.items(), key=lambda x: x[1], reverse=True)[:8]]

    return APIResponse(
        data={
            "total_students": total_students,
            "avg_match_percent": avg_match,
            "placement_ready_percent": ready_pct,
            "top_skill_gaps": top_gaps,
        }
    )


@router.get("/students", response_model=APIResponse)
async def list_students(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    search: str = Query(default="", max_length=80),
    current_user: User = Depends(admin_guard),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(User).where(User.role == UserRole.STUDENT, User.is_active.is_(True))
    if search.strip():
        q = f"%{search.strip()}%"
        stmt = stmt.where((User.full_name.ilike(q)) | (User.email.ilike(q)) | (User.branch.ilike(q)))
    rows = (await db.scalars(stmt.order_by(desc(User.created_at)).offset((page - 1) * page_size).limit(page_size))).all()
    return APIResponse(
        data={
            "students": [
                {
                    "id": s.id,
                    "full_name": s.full_name,
                    "email": s.email,
                    "college": s.college,
                    "branch": s.branch,
                    "graduation_year": s.graduation_year,
                    "cgpa": s.cgpa,
                    "xp": s.xp,
                    "level": s.level,
                    "skills": s.skills,
                }
                for s in rows
            ]
        }
    )


@router.post("/jobs", response_model=APIResponse)
async def post_campus_job(
    request: Request,
    payload: CampusJobCreateRequest,
    current_user: User = Depends(admin_guard),
    db: AsyncSession = Depends(get_db),
):
    job = CampusJob(posted_by=current_user.id, **payload.model_dump())
    db.add(job)
    db.add(AuditLog(user_id=current_user.id, action="ADMIN_POST_JOB", ip_address=get_remote_address(request), details=f"{payload.company} - {payload.role}"))
    await db.flush()
    return APIResponse(data={"id": job.id}, message="Campus job posted")


@router.post("/assessments", response_model=APIResponse)
async def create_custom_assessment(
    request: Request,
    payload: CustomAssessmentCreateRequest,
    current_user: User = Depends(admin_guard),
    db: AsyncSession = Depends(get_db),
):
    ca = CustomAssessment(created_by=current_user.id, **payload.model_dump())
    db.add(ca)
    db.add(AuditLog(user_id=current_user.id, action="ADMIN_CREATE_ASSESSMENT", ip_address=get_remote_address(request), details=payload.title))
    await db.flush()
    return APIResponse(data={"id": ca.id}, message="Custom assessment published")


@router.post("/students/bulk-csv", response_model=APIResponse)
async def bulk_upload_students_csv(
    request: Request,
    file: UploadFile = File(...),
    current_user: User = Depends(admin_guard),
    db: AsyncSession = Depends(get_db),
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Upload a valid .csv file")
    content = (await file.read()).decode("utf-8", errors="ignore")
    reader = csv.DictReader(io.StringIO(content))
    created = 0
    for row in reader:
        email = (row.get("email") or "").strip().lower()
        name = (row.get("full_name") or "").strip()
        if not email or not name:
            continue
        exists = await db.scalar(select(User.id).where(User.email == email))
        if exists:
            continue
        db.add(
            User(
                email=email,
                full_name=name,
                password_hash=hash_password("SkillSetu@2026"),
                role=UserRole.STUDENT,
                college=(row.get("college") or current_user.college or "Campus Batch").strip(),
                branch=(row.get("branch") or "CSE").strip(),
                graduation_year=int(row.get("graduation_year") or 2026),
                cgpa=float(row.get("cgpa") or 7.5),
                skills=[s.strip() for s in (row.get("skills") or "Python,SQL").split(";") if s.strip()],
            )
        )
        created += 1

    db.add(AuditLog(user_id=current_user.id, action="ADMIN_BULK_CSV", ip_address=get_remote_address(request), details=f"Created={created}"))
    return APIResponse(data={"created": created}, message=f"Imported {created} students")


@router.get("/export-csv")
async def export_placement_csv(current_user: User = Depends(admin_guard), db: AsyncSession = Depends(get_db)):
    students = (await db.scalars(select(User).where(User.role == UserRole.STUDENT, User.is_active.is_(True)))).all()
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["Name", "Email", "College", "Branch", "Year", "CGPA", "XP", "Level", "Skills"])
    for s in students:
        writer.writerow([s.full_name, s.email, s.college, s.branch, s.graduation_year, s.cgpa, s.xp, s.level, ";".join(s.skills or [])])
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=skillsetu_placement_report.csv"},
    )
