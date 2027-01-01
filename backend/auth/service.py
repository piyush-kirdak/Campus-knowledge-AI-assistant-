from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.auth.models import User
from backend.auth.schemas import SignupRequest, normalize_email
from backend.auth.security import hash_password, verify_password


class EmailAlreadyExistsError(Exception):
    """Raised when trying to register an email address that is already in use."""


class InvalidCredentialsError(Exception):
    """Raised on invalid login credentials without revealing account existence."""


class InactiveAccountError(Exception):
    """Raised when an authenticated user's account has been disabled."""


class OAuthSecurityError(Exception):
    """Raised when an OAuth login fails verification or safe-linking rules."""


def get_user_by_email(db: Session, email: str) -> User | None:
    normalized = normalize_email(email)
    stmt = select(User).where(User.email == normalized)
    return db.execute(stmt).scalar_one_or_none()


def get_user_by_id(db: Session, user_id: int) -> User | None:
    stmt = select(User).where(User.id == user_id)
    return db.execute(stmt).scalar_one_or_none()


def create_local_user(db: Session, payload: SignupRequest) -> User:
    """Create a new local email/password user with an Argon2id password hash."""
    normalized_email = normalize_email(str(payload.email))

    existing = get_user_by_email(db, normalized_email)
    if existing is not None:
        raise EmailAlreadyExistsError("An account with this email already exists.")

    user = User(
        full_name=payload.full_name,
        email=normalized_email,
        hashed_password=hash_password(payload.password),
        provider="local",
        is_active=True,
        is_verified=False,
    )

    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise EmailAlreadyExistsError(
            "An account with this email already exists."
        ) from exc

    db.refresh(user)
    return user


def authenticate_local_user(db: Session, email: str, password: str) -> User:
    """Verify email and password securely. Uses generic errors to avoid user enumeration."""
    user = get_user_by_email(db, email)

    stored_hash = user.hashed_password if user is not None else None
    password_valid = verify_password(password, stored_hash)

    if user is None or user.provider != "local" or not password_valid:
        raise InvalidCredentialsError("Invalid email or password.")

    if not user.is_active:
        raise InactiveAccountError("This account is inactive.")

    return user


def upsert_verified_google_user(
    db: Session,
    *,
    email: str,
    full_name: str,
    provider_account_id: str,
    email_verified: bool,
) -> User:
    """Safely find or create a Google OAuth user.

    Security rules:
    - Refuses unverified Google emails.
    - Never auto-links a Google account to an existing local password account.
    """
    if not email_verified:
        raise OAuthSecurityError("Google email must be verified to sign in.")

    normalized_email = normalize_email(email)

    stmt = select(User).where(
        User.provider == "google",
        User.provider_account_id == provider_account_id,
    )
    oauth_user = db.execute(stmt).scalar_one_or_none()
    if oauth_user is not None:
        if not oauth_user.is_active:
            raise InactiveAccountError("This account is inactive.")
        return oauth_user

    existing_by_email = get_user_by_email(db, normalized_email)
    if existing_by_email is not None:
        raise OAuthSecurityError(
            "An account with this email already exists with a different sign-in method."
        )

    user = User(
        full_name=full_name.strip(),
        email=normalized_email,
        hashed_password=None,
        provider="google",
        provider_account_id=provider_account_id,
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise OAuthSecurityError(
            "Unable to associate Google account with this email."
        ) from exc

    db.refresh(user)
    return user
