from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from backend.database.connection import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    """SQLAlchemy ORM model representing a registered Campus Knowledge AI user."""

    __tablename__ = "users"
    __table_args__ = (
        UniqueConstraint("email", name="uq_users_email"),
        CheckConstraint(
            "provider IN ('local', 'google')",
            name="ck_users_valid_provider",
        ),
        CheckConstraint(
            "length(trim(email)) > 0",
            name="ck_users_email_not_empty",
        ),
        CheckConstraint(
            "length(trim(full_name)) > 0",
            name="ck_users_full_name_not_empty",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    # Always normalized (stripped + lowercased) in service/schema layer
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    # Nullable so OAuth-only users never hold a local password hash
    hashed_password: Mapped[str | None] = mapped_column(String(255), nullable=True)
    provider: Mapped[str] = mapped_column(String(32), nullable=False, default="local")
    # Stores OAuth provider subject ID (e.g., Google `sub`) to prevent unverified email linking
    provider_account_id: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
        index=True,
    )
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
    )
