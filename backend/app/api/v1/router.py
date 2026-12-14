from fastapi import APIRouter
from app.api.v1 import admin, assessments, auth, interviews, profile, roadmap, skills

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(profile.router)
api_router.include_router(skills.router)
api_router.include_router(roadmap.router)
api_router.include_router(assessments.router)
api_router.include_router(interviews.router)
api_router.include_router(admin.router)
