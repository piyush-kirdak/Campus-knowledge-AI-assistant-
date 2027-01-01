import hmac
import os

from fastapi import APIRouter, Depends, Header, HTTPException, Response, status
from sqlalchemy.orm import Session

from backend.auth.dependencies import get_current_user
from backend.auth.models import User
from backend.auth.schemas import (
    GoogleOAuthCallbackRequest,
    LoginRequest,
    MessageResponse,
    SignupRequest,
    TokenResponse,
    UserResponse,
)
from backend.auth.security import (
    ACCESS_TOKEN_COOKIE_NAME,
    create_access_token,
    get_access_token_expire_minutes,
    is_cookie_secure,
)
from backend.auth.service import (
    EmailAlreadyExistsError,
    InactiveAccountError,
    InvalidCredentialsError,
    OAuthSecurityError,
    authenticate_local_user,
    create_local_user,
    upsert_verified_google_user,
)
from backend.database.connection import get_db

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _set_auth_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=ACCESS_TOKEN_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=is_cookie_secure(),
        samesite="lax",
        max_age=get_access_token_expire_minutes() * 60,
        path="/",
    )


def _is_google_oauth_configured() -> bool:
    return bool(
        os.getenv("GOOGLE_CLIENT_ID", "").strip()
        and os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
        and os.getenv("AUTH_SECRET", "").strip()
    )


@router.post(
    "/signup",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def signup(
    payload: SignupRequest,
    db: Session = Depends(get_db),
):
    """Register a new local student account with an Argon2id password hash."""
    try:
        user = create_local_user(db, payload)
        return user
    except EmailAlreadyExistsError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc


@router.post("/login", response_model=TokenResponse)
def login(
    payload: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    """Authenticate a student and issue a signed JWT plus HttpOnly cookie."""
    try:
        user = authenticate_local_user(db, str(payload.email), payload.password)
    except InvalidCredentialsError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc
    except InactiveAccountError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc

    access_token = create_access_token(
        subject=str(user.id),
        extra_claims={"provider": user.provider},
    )
    _set_auth_cookie(response, access_token)

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user),
    )


@router.get("/me", response_model=UserResponse)
def read_current_user(current_user: User = Depends(get_current_user)):
    """Return the authenticated user's profile."""
    return current_user


@router.post("/logout", response_model=MessageResponse)
def logout(response: Response):
    """Clear the browser's HttpOnly auth cookie.

    Note: Stateless JWTs are not automatically revoked server-side without a
    token denylist or token-version table. Clearing the cookie ends the current
    browser session only.
    """
    response.delete_cookie(
        key=ACCESS_TOKEN_COOKIE_NAME,
        httponly=True,
        secure=is_cookie_secure(),
        samesite="lax",
        path="/",
    )
    return MessageResponse(
        message="Logged out of this browser session. Previously issued stateless tokens remain valid until expiration."
    )


@router.post("/oauth/google", response_model=TokenResponse)
def google_oauth_login(
    payload: GoogleOAuthCallbackRequest,
    response: Response,
    x_internal_auth_secret: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    """Server-to-server endpoint prepared for Auth.js Google OAuth integration.

    Must only be called by the Next.js server after Auth.js verifies Google's ID token.
    Returns HTTP 503 if Google OAuth credentials are not configured.
    """
    if not _is_google_oauth_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google OAuth is not configured on the backend.",
        )

    expected_secret = os.getenv("AUTH_SECRET", "").strip()
    if not x_internal_auth_secret or not hmac.compare_digest(
        x_internal_auth_secret, expected_secret
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid internal auth signature.",
        )

    try:
        user = upsert_verified_google_user(
            db,
            email=str(payload.email),
            full_name=payload.full_name,
            provider_account_id=payload.provider_account_id,
            email_verified=payload.email_verified,
        )
    except OAuthSecurityError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc
    except InactiveAccountError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc

    access_token = create_access_token(
        subject=str(user.id),
        extra_claims={"provider": user.provider},
    )
    _set_auth_cookie(response, access_token)

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user),
    )
