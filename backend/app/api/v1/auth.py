from datetime import datetime, timedelta, timezone
import hashlib
import secrets
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
import jwt
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.security import (
    clear_refresh_cookie,
    create_access_token,
    create_refresh_token,
    get_current_user,
    hash_password,
    set_refresh_cookie,
    verify_csrf_origin,
    verify_password,
)
from app.db.session import get_db
from app.models.user import AuditLog, AuthActionToken, TokenBlacklist, User, UserRole
from app.schemas.all_schemas import (
    APIResponse,
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    RegisterRequest,
    ResetPasswordRequest,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])
settings = get_settings()
limiter = Limiter(key_func=get_remote_address)


def _hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


@router.post("/register", response_model=APIResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
async def register(request: Request, payload: RegisterRequest, response: Response, db: AsyncSession = Depends(get_db)):
    existing = await db.scalar(select(User).where(User.email == payload.email.lower()))
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered")

    user = User(
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role=UserRole(payload.role),
        full_name=payload.full_name.strip(),
        college=payload.college.strip(),
        branch=payload.branch.strip(),
        graduation_year=payload.graduation_year,
        cgpa=payload.cgpa,
        skills=["Python", "SQL", "Git", "Data Structures"],
        readiness_checklist={"ats_done": False, "linkedin_done": False, "github_done": False, "projects_done": False, "mock_done": False},
    )
    db.add(user)
    await db.flush()

    raw_verify_token = secrets.token_urlsafe(32)
    db.add(
        AuthActionToken(
            user_id=user.id,
            token_hash=_hash_token(raw_verify_token),
            purpose="EMAIL_VERIFY",
            expires_at=datetime.now(timezone.utc) + timedelta(hours=24),
        )
    )
    db.add(AuditLog(user_id=user.id, action="USER_REGISTER", ip_address=get_remote_address(request), details=f"Role={user.role.value}"))

    access_token, _ = create_access_token(user.id, user.role.value)
    refresh_token, _ = create_refresh_token(user.id, user.role.value)
    set_refresh_cookie(response, refresh_token)

    return APIResponse(
        data={
            "access_token": access_token,
            "verification_token": raw_verify_token,
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role.value,
                "is_verified": user.is_verified,
                "college": user.college,
                "branch": user.branch,
                "graduation_year": user.graduation_year,
                "cgpa": user.cgpa,
                "skills": user.skills,
                "xp": user.xp,
                "level": user.level,
                "streak_days": user.streak_days,
            },
        },
        message="Account created. Verify your email to unlock placement drives.",
    )


@router.post("/login", response_model=APIResponse)
@limiter.limit("5/minute")
async def login(request: Request, payload: LoginRequest, response: Response, db: AsyncSession = Depends(get_db)):
    user = await db.scalar(select(User).where(User.email == payload.email.lower(), User.is_active.is_(True)))
    if not user or not verify_password(payload.password, user.password_hash):
        db.add(AuditLog(action="LOGIN_FAILED", ip_address=get_remote_address(request), details=f"email={payload.email.lower()}"))
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    access_token, _ = create_access_token(user.id, user.role.value)
    refresh_token, _ = create_refresh_token(user.id, user.role.value)
    set_refresh_cookie(response, refresh_token)
    db.add(AuditLog(user_id=user.id, action="LOGIN_SUCCESS", ip_address=get_remote_address(request), details="JWT issued"))

    return APIResponse(
        data={
            "access_token": access_token,
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role.value,
                "is_verified": user.is_verified,
                "college": user.college,
                "branch": user.branch,
                "graduation_year": user.graduation_year,
                "cgpa": user.cgpa,
                "linkedin_url": user.linkedin_url,
                "github_url": user.github_url,
                "photo_url": user.photo_url,
                "resume_url": user.resume_url,
                "skills": user.skills,
                "xp": user.xp,
                "level": user.level,
                "streak_days": user.streak_days,
                "readiness_checklist": user.readiness_checklist,
                "reminder_time": user.reminder_time,
            },
        },
        message="Signed in successfully",
    )


@router.post("/refresh", response_model=APIResponse)
async def refresh_tokens(request: Request, response: Response, db: AsyncSession = Depends(get_db)):
    verify_csrf_origin(request)
    raw_refresh = request.cookies.get("skillsetu_refresh")
    if not raw_refresh:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh cookie missing")

    try:
        payload = jwt.decode(raw_refresh, settings.REFRESH_SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type")
        jti = payload["jti"]
        user_id = payload["sub"]
        exp = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
    except jwt.PyJWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token expired or invalid")

    blacklisted = await db.scalar(select(TokenBlacklist).where(TokenBlacklist.jti == jti))
    if blacklisted:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token revoked")

    # Rotate refresh token: blacklist old jti and issue fresh pair
    db.add(TokenBlacklist(jti=jti, expires_at=exp))
    user = await db.scalar(select(User).where(User.id == user_id, User.is_active.is_(True)))
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    new_access, _ = create_access_token(user.id, user.role.value)
    new_refresh, _ = create_refresh_token(user.id, user.role.value)
    set_refresh_cookie(response, new_refresh)
    return APIResponse(data={"access_token": new_access}, message="Session refreshed")


@router.post("/logout", response_model=APIResponse)
async def logout(request: Request, response: Response, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    auth_header = request.headers.get("authorization", "")
    if auth_header.startswith("Bearer "):
        try:
            payload = jwt.decode(auth_header[7:], settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
            db.add(TokenBlacklist(jti=payload["jti"], expires_at=datetime.fromtimestamp(payload["exp"], tz=timezone.utc)))
        except jwt.PyJWTError:
            pass

    raw_refresh = request.cookies.get("skillsetu_refresh")
    if raw_refresh:
        try:
            r_payload = jwt.decode(raw_refresh, settings.REFRESH_SECRET_KEY, algorithms=[settings.ALGORITHM])
            db.add(TokenBlacklist(jti=r_payload["jti"], expires_at=datetime.fromtimestamp(r_payload["exp"], tz=timezone.utc)))
        except jwt.PyJWTError:
            pass

    clear_refresh_cookie(response)
    db.add(AuditLog(user_id=current_user.id, action="LOGOUT", ip_address=get_remote_address(request)))
    return APIResponse(message="Logged out and tokens revoked")


@router.post("/verify-email/{token}", response_model=APIResponse)
async def verify_email(token: str, db: AsyncSession = Depends(get_db)):
    record = await db.scalar(
        select(AuthActionToken).where(
            AuthActionToken.token_hash == _hash_token(token),
            AuthActionToken.purpose == "EMAIL_VERIFY",
            AuthActionToken.used.is_(False),
        )
    )
    if not record or record.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Verification token expired or invalid")

    user = await db.scalar(select(User).where(User.id == record.user_id))
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    user.is_verified = True
    record.used = True
    return APIResponse(message="Email verified successfully")


@router.post("/forgot-password", response_model=APIResponse)
@limiter.limit("5/minute")
async def forgot_password(request: Request, payload: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    user = await db.scalar(select(User).where(User.email == payload.email.lower()))
    reset_token = None
    if user:
        reset_token = secrets.token_urlsafe(32)
        db.add(
            AuthActionToken(
                user_id=user.id,
                token_hash=_hash_token(reset_token),
                purpose="PASSWORD_RESET",
                expires_at=datetime.now(timezone.utc) + timedelta(minutes=15),
            )
        )
        db.add(AuditLog(user_id=user.id, action="PASSWORD_RESET_REQUESTED", ip_address=get_remote_address(request)))
    return APIResponse(data={"reset_token_preview": reset_token}, message="If the account exists, reset instructions were generated (valid 15 min).")


@router.post("/reset-password", response_model=APIResponse)
async def reset_password(request: Request, payload: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    record = await db.scalar(
        select(AuthActionToken).where(
            AuthActionToken.token_hash == _hash_token(payload.token),
            AuthActionToken.purpose == "PASSWORD_RESET",
            AuthActionToken.used.is_(False),
        )
    )
    if not record or record.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Reset token expired or invalid")

    user = await db.scalar(select(User).where(User.id == record.user_id))
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    user.password_hash = hash_password(payload.new_password)
    record.used = True
    db.add(AuditLog(user_id=user.id, action="PASSWORD_RESET_COMPLETED", ip_address=get_remote_address(request)))
    return APIResponse(message="Password updated successfully")


@router.post("/change-password", response_model=APIResponse)
async def change_password(
    request: Request,
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")
    current_user.password_hash = hash_password(payload.new_password)
    db.add(AuditLog(user_id=current_user.id, action="PASSWORD_CHANGED", ip_address=get_remote_address(request)))
    return APIResponse(message="Password changed successfully")
