import jwt
from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from backend.auth.models import User
from backend.auth.security import ACCESS_TOKEN_COOKIE_NAME, decode_access_token
from backend.auth.service import get_user_by_id
from backend.database.connection import get_db


def _extract_token(request: Request) -> str | None:
    """Extract JWT from HttpOnly cookie first, or Authorization Bearer header."""
    cookie_token = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)
    if cookie_token:
        return cookie_token.strip()

    auth_header = request.headers.get("Authorization", "")
    if auth_header.lower().startswith("bearer "):
        token = auth_header[7:].strip()
        if token:
            return token

    return None


def get_current_user(
    request: Request,
    db: Session = Depends(get_db),
) -> User:
    """Reusable FastAPI dependency authenticating the current user via JWT."""
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication required or session has expired.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    token = _extract_token(request)
    if not token:
        raise unauthorized

    try:
        payload = decode_access_token(token)
        user_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        raise unauthorized

    user = get_user_by_id(db, user_id)
    if user is None or not user.is_active:
        raise unauthorized

    return user
