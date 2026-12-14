"""Initial SkillSetu PostgreSQL schema with production indexes

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-14
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    user_role = postgresql.ENUM("STUDENT", "PLACEMENT_OFFICER", "ADMIN", name="userrole")
    user_role.create(op.get_bind(), checkfirst=True)

    op.create_table(
        "users",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("role", user_role, nullable=False, server_default="STUDENT"),
        sa.Column("is_verified", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("full_name", sa.String(120), nullable=False),
        sa.Column("college", sa.String(180), nullable=False, server_default=""),
        sa.Column("branch", sa.String(80), nullable=False, server_default="CSE"),
        sa.Column("graduation_year", sa.Integer(), nullable=False, server_default="2026"),
        sa.Column("cgpa", sa.Float(), nullable=False, server_default="7.5"),
        sa.Column("linkedin_url", sa.String(255), nullable=False, server_default=""),
        sa.Column("github_url", sa.String(255), nullable=False, server_default=""),
        sa.Column("photo_url", sa.String(255), nullable=False, server_default=""),
        sa.Column("resume_url", sa.String(255), nullable=False, server_default=""),
        sa.Column("skills", postgresql.JSONB(), nullable=False, server_default="[]"),
        sa.Column("xp", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("level", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("streak_days", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("readiness_checklist", postgresql.JSONB(), nullable=False, server_default="{}"),
        sa.Column("reminder_time", sa.String(10), nullable=False, server_default="20:00"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_index("ix_users_role", "users", ["role"])
    op.create_index("ix_users_college", "users", ["college"])

    op.create_table(
        "token_blacklist",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("jti", sa.String(128), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_token_blacklist_jti", "token_blacklist", ["jti"], unique=True)
    op.create_index("ix_token_blacklist_expires_at", "token_blacklist", ["expires_at"])

    op.create_table(
        "auth_action_tokens",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("token_hash", sa.String(128), nullable=False),
        sa.Column("purpose", sa.String(32), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("used", sa.Boolean(), nullable=False, server_default=sa.text("false")),
    )
    op.create_index("ix_auth_action_tokens_hash", "auth_action_tokens", ["token_hash"], unique=True)

    op.create_table(
        "audit_logs",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("action", sa.String(80), nullable=False),
        sa.Column("ip_address", sa.String(64), nullable=False, server_default=""),
        sa.Column("details", sa.Text(), nullable=False, server_default=""),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_audit_logs_action", "audit_logs", ["action"])
    op.create_index("ix_audit_logs_created_at", "audit_logs", ["created_at"])
    op.create_index("ix_audit_user_action", "audit_logs", ["user_id", "action"])

    op.create_table(
        "skill_analyses",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("company_name", sa.String(120), nullable=False),
        sa.Column("role_title", sa.String(180), nullable=False),
        sa.Column("jd_text", sa.Text(), nullable=False),
        sa.Column("match_score", sa.Float(), nullable=False),
        sa.Column("cosine_similarity", sa.Float(), nullable=False),
        sa.Column("matched_skills", postgresql.JSONB(), nullable=False, server_default="[]"),
        sa.Column("partial_skills", postgresql.JSONB(), nullable=False, server_default="[]"),
        sa.Column("missing_skills", postgresql.JSONB(), nullable=False, server_default="[]"),
        sa.Column("category_breakdown", postgresql.JSONB(), nullable=False, server_default="[]"),
        sa.Column("salary_range_lpa", sa.String(64), nullable=False),
        sa.Column("readiness_badge", sa.String(64), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_skill_analyses_user_id", "skill_analyses", ["user_id"])
    op.create_index("ix_skill_analyses_created_at", "skill_analyses", ["created_at"])

    op.create_table(
        "roadmaps",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(180), nullable=False),
        sa.Column("target_role", sa.String(180), nullable=False),
        sa.Column("duration_weeks", sa.Integer(), nullable=False),
        sa.Column("target_date", sa.String(32), nullable=False),
        sa.Column("tasks", postgresql.JSONB(), nullable=False, server_default="[]"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_roadmaps_user_id", "roadmaps", ["user_id"])

    op.create_table(
        "assessment_attempts",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("mode", sa.String(64), nullable=False),
        sa.Column("company_pattern", sa.String(80), nullable=False, server_default="General"),
        sa.Column("score_percent", sa.Float(), nullable=False),
        sa.Column("time_taken_seconds", sa.Integer(), nullable=False),
        sa.Column("tab_switches", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("topic_breakdown", postgresql.JSONB(), nullable=False, server_default="{}"),
        sa.Column("certificate_id", sa.String(64), nullable=False, unique=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_assessment_attempts_user_id", "assessment_attempts", ["user_id"])

    op.create_table(
        "interview_attempts",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("company", sa.String(100), nullable=False),
        sa.Column("question_id", sa.String(64), nullable=False),
        sa.Column("question_text", sa.Text(), nullable=False),
        sa.Column("user_answer", sa.Text(), nullable=False),
        sa.Column("self_rating", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_interview_attempts_user_id", "interview_attempts", ["user_id"])

    op.create_table(
        "campus_jobs",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("posted_by", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("company", sa.String(120), nullable=False),
        sa.Column("role", sa.String(180), nullable=False),
        sa.Column("salary_min_lpa", sa.Float(), nullable=False),
        sa.Column("salary_max_lpa", sa.Float(), nullable=False),
        sa.Column("min_cgpa", sa.Float(), nullable=False, server_default="6.0"),
        sa.Column("location", sa.String(120), nullable=False, server_default="Pan India"),
        sa.Column("jd_text", sa.Text(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_campus_jobs_company", "campus_jobs", ["company"])

    op.create_table(
        "custom_assessments",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("created_by", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("title", sa.String(180), nullable=False),
        sa.Column("company_pattern", sa.String(100), nullable=False),
        sa.Column("duration_minutes", sa.Integer(), nullable=False, server_default="60"),
        sa.Column("question_ids", postgresql.JSONB(), nullable=False, server_default="[]"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_custom_assessment_pattern", "custom_assessments", ["company_pattern"])


def downgrade() -> None:
    for table in [
        "custom_assessments",
        "campus_jobs",
        "interview_attempts",
        "assessment_attempts",
        "roadmaps",
        "skill_analyses",
        "audit_logs",
        "auth_action_tokens",
        "token_blacklist",
        "users",
    ]:
        op.drop_table(table)
    op.execute("DROP TYPE IF EXISTS userrole")
