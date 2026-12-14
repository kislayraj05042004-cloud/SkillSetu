from typing import Any, List, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator


class APIResponse(BaseModel):
    success: bool = True
    data: Any = None
    message: str = "OK"


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=120)
    college: str = Field(default="NIT Trichy", max_length=180)
    branch: str = Field(default="CSE", max_length=80)
    graduation_year: int = Field(default=2026, ge=2020, le=2032)
    cgpa: float = Field(default=7.8, ge=0.0, le=10.0)
    role: str = Field(default="STUDENT")

    @field_validator("role")
    @classmethod
    def validate_role(cls, v: str) -> str:
        allowed = {"STUDENT", "PLACEMENT_OFFICER"}
        if v not in allowed:
            return "STUDENT"
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=10, max_length=256)
    new_password: str = Field(min_length=8, max_length=128)


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    college: Optional[str] = Field(default=None, max_length=180)
    branch: Optional[str] = Field(default=None, max_length=80)
    graduation_year: Optional[int] = Field(default=None, ge=2020, le=2032)
    cgpa: Optional[float] = Field(default=None, ge=0.0, le=10.0)
    linkedin_url: Optional[str] = Field(default=None, max_length=255)
    github_url: Optional[str] = Field(default=None, max_length=255)
    skills: Optional[List[str]] = Field(default=None, max_length=150)
    readiness_checklist: Optional[dict] = None
    reminder_time: Optional[str] = Field(default=None, max_length=10)


class AnalyzeSkillGapRequest(BaseModel):
    company_name: str = Field(default="Custom Role", min_length=1, max_length=120)
    role_title: str = Field(default="Software Engineer", min_length=1, max_length=180)
    jd_text: str = Field(min_length=20, max_length=25000)
    user_skills: Optional[List[str]] = Field(default=None, max_length=150)


class GenerateRoadmapRequest(BaseModel):
    target_role: str = Field(min_length=2, max_length=180)
    missing_skills: List[str] = Field(min_length=1, max_length=50)
    duration_weeks: int = Field(default=8)
    target_date: str = Field(default="2026-08-01", max_length=32)

    @field_validator("duration_weeks")
    @classmethod
    def check_weeks(cls, v: int) -> int:
        return v if v in {4, 8, 12} else 8


class ReorderRoadmapRequest(BaseModel):
    tasks: List[dict] = Field(max_length=400)


class RunCodeRequest(BaseModel):
    problem_id: str = Field(max_length=64)
    language: str = Field(pattern="^(python|java|cpp)$")
    code: str = Field(min_length=5, max_length=20000)


class SubmitAssessmentRequest(BaseModel):
    mode: str = Field(max_length=64)
    company_pattern: str = Field(default="General", max_length=80)
    score_percent: float = Field(ge=0.0, le=100.0)
    time_taken_seconds: int = Field(ge=0, le=14400)
    tab_switches: int = Field(default=0, ge=0, le=500)
    topic_breakdown: dict = Field(default_factory=dict)


class InterviewAttemptRequest(BaseModel):
    company: str = Field(max_length=100)
    question_id: str = Field(max_length=64)
    question_text: str = Field(max_length=1000)
    user_answer: str = Field(min_length=5, max_length=10000)
    self_rating: int = Field(ge=1, le=5)


class CampusJobCreateRequest(BaseModel):
    company: str = Field(min_length=1, max_length=120)
    role: str = Field(min_length=2, max_length=180)
    salary_min_lpa: float = Field(ge=1.0, le=200.0)
    salary_max_lpa: float = Field(ge=1.0, le=200.0)
    min_cgpa: float = Field(default=6.0, ge=0.0, le=10.0)
    location: str = Field(default="Pan India", max_length=120)
    jd_text: str = Field(min_length=20, max_length=20000)


class CustomAssessmentCreateRequest(BaseModel):
    title: str = Field(min_length=3, max_length=180)
    company_pattern: str = Field(min_length=2, max_length=100)
    duration_minutes: int = Field(default=60, ge=10, le=180)
    question_ids: List[str] = Field(min_length=1, max_length=100)
