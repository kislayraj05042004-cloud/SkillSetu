import bleach
from fastapi import APIRouter, Depends, File, Request, UploadFile
from slowapi.util import get_remote_address
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.user import AuditLog, User
from app.schemas.all_schemas import APIResponse, ProfileUpdateRequest
from app.services.file_service import extract_text_from_pdf_bytes, save_validated_upload
from app.services.nlp.analyzer import nlp_analyzer

router = APIRouter(prefix="/profile", tags=["User Profile"])


@router.get("/me", response_model=APIResponse)
async def get_my_profile(current_user: User = Depends(get_current_user)):
    return APIResponse(
        data={
            "id": current_user.id,
            "email": current_user.email,
            "full_name": current_user.full_name,
            "role": current_user.role.value,
            "is_verified": current_user.is_verified,
            "college": current_user.college,
            "branch": current_user.branch,
            "graduation_year": current_user.graduation_year,
            "cgpa": current_user.cgpa,
            "linkedin_url": current_user.linkedin_url,
            "github_url": current_user.github_url,
            "photo_url": current_user.photo_url,
            "resume_url": current_user.resume_url,
            "skills": current_user.skills,
            "xp": current_user.xp,
            "level": current_user.level,
            "streak_days": current_user.streak_days,
            "readiness_checklist": current_user.readiness_checklist,
            "reminder_time": current_user.reminder_time,
        }
    )


@router.put("/me", response_model=APIResponse)
async def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
):
    if payload.full_name is not None:
        current_user.full_name = bleach.clean(payload.full_name, strip=True)
    if payload.college is not None:
        current_user.college = bleach.clean(payload.college, strip=True)
    if payload.branch is not None:
        current_user.branch = bleach.clean(payload.branch, strip=True)
    if payload.graduation_year is not None:
        current_user.graduation_year = payload.graduation_year
    if payload.cgpa is not None:
        current_user.cgpa = payload.cgpa
    if payload.linkedin_url is not None:
        current_user.linkedin_url = bleach.clean(payload.linkedin_url, strip=True)
    if payload.github_url is not None:
        current_user.github_url = bleach.clean(payload.github_url, strip=True)
    if payload.skills is not None:
        normalized = sorted({nlp_analyzer.normalize_skill(bleach.clean(s, strip=True)) for s in payload.skills if s.strip()})
        current_user.skills = normalized
    if payload.readiness_checklist is not None:
        current_user.readiness_checklist = payload.readiness_checklist
    if payload.reminder_time is not None:
        current_user.reminder_time = bleach.clean(payload.reminder_time, strip=True)

    return APIResponse(data={"skills": current_user.skills}, message="Profile updated")


@router.post("/upload-photo", response_model=APIResponse)
async def upload_photo(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    filename, _ = await save_validated_upload(file, {".jpg"})
    current_user.photo_url = f"/uploads/{filename}"
    return APIResponse(data={"photo_url": current_user.photo_url}, message="Profile photo uploaded")


@router.post("/upload-resume", response_model=APIResponse)
async def upload_resume(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    filename, raw_bytes = await save_validated_upload(file, {".pdf"})
    current_user.resume_url = f"/uploads/{filename}"
    extracted_text = extract_text_from_pdf_bytes(raw_bytes)
    extracted_skills = list(nlp_analyzer.extract_skills_with_freq(extracted_text).keys())
    merged_skills = sorted(set(current_user.skills or []) | set(extracted_skills))
    current_user.skills = merged_skills
    return APIResponse(
        data={"resume_url": current_user.resume_url, "extracted_skills": extracted_skills, "skills": merged_skills},
        message=f"Resume uploaded and {len(extracted_skills)} skills extracted",
    )


@router.delete("/me", response_model=APIResponse)
async def delete_account(request: Request, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    current_user.is_active = False
    db.add(AuditLog(user_id=current_user.id, action="ACCOUNT_DELETED", ip_address=get_remote_address(request)))
    return APIResponse(message="Account deactivated successfully")
