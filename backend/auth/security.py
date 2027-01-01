import logging
import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any

import jwt
from pwdlib import PasswordHash

logger = logging.getLogger(__name__)

# Uses Argon2id with recommended OWASP-aligned parameters via pwdlib
_password_hash = PasswordHash.recommended()

# Precomputed dummy hash used to keep failed login timing consistent
# when a queried email address does not exist.
_DUMMY_PASSWORD_HASH = _password_hash.hash("campus-ai-timing-equalizer-never-used")

ACCESS_TOKEN_COOKIE_NAME = "campus_ai_token"
TOKEN_ISSUER = "campus-knowledge-ai"

# Ephemeral dev-only secret generated once per process if JWT_SECRET_KEY is unset
_DEV_FALLBACK_SECRET: str | None = None


def _get_environment() -> str:
    return os.getenv("ENVIRONMENT", "development").strip().lower()


def get_jwt_secret_key() -> str:
    """Return the signing key from JWT_SECRET_KEY. Never hardcodes a production secret."""
    global _DEV_FALLBACK_SECRET

    secret = os.getenv("JWT_SECRET_KEY", "").strip()
    if secret:
        return secret

    if _get_environment() == "production":
        raise RuntimeError(
            "JWT_SECRET_KEY must be set as an environment variable in production."
        )

    if _DEV_FALLBACK_SECRET is None:
        logger.warning(
            "JWT_SECRET_KEY is not set; using an ephemeral secret for this dev process. "
            "Set JWT_SECRET_KEY in .env so sessions survive restarts."
        )
        _DEV_FALLBACK_SECRET = secrets.token_urlsafe(32)
    return _DEV_FALLBACK_SECRET


def get_jwt_algorithm() -> str:
    algorithm = os.getenv("JWT_ALGORITHM", "HS256").strip()
    # Restrict to safe symmetric/asymmetric allowlist
    if algorithm not in {"HS256", "HS384", "HS512"}:
        raise RuntimeError(f"Unsupported JWT_ALGORITHM: {algorithm}")
    return algorithm


def get_access_token_expire_minutes() -> int:
    raw = os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60").strip()
    try:
        minutes = int(raw)
        return max(1, minutes)
    except ValueError:
        return 60


def is_cookie_secure() -> bool:
    """Use Secure cookies in production or when COOKIE_SECURE=true."""
    configured = os.getenv("COOKIE_SECURE", "").strip().lower()
    if configured in {"true", "1", "yes"}:
        return True
    if configured in {"false", "0", "no"}:
        return False
    return _get_environment() == "production"


def hash_password(plain_password: str) -> str:
    """Hash a plaintext password using Argon2id. Never log the input or output."""
    return _password_hash.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str | None) -> bool:
    """Verify a plaintext password against a stored Argon2id hash."""
    target_hash = hashed_password if hashed_password else _DUMMY_PASSWORD_HASH
    try:
        is_valid = _password_hash.verify(plain_password, target_hash)
    except Exception:
        return False
    return bool(hashed_password) and is_valid


def create_access_token(
    subject: str,
    extra_claims: dict[str, Any] | None = None,
    expires_delta: timedelta | None = None,
) -> str:
    """Create a signed JWT access token containing sub, iat, exp, iss, and type claims."""
    now = datetime.now(timezone.utc)
    expire = now + (
        expires_delta
        if expires_delta is not None
        else timedelta(minutes=get_access_token_expire_minutes())
    )

    payload: dict[str, Any] = {
        "sub": str(subject),
        "iat": now,
        "exp": expire,
        "iss": TOKEN_ISSUER,
        "type": "access",
    }
    if extra_claims:
        payload.update(extra_claims)

    return jwt.encode(
        payload,
        get_jwt_secret_key(),
        algorithm=get_jwt_algorithm(),
    )


def decode_access_token(token: str) -> dict[str, Any]:
    """Validate JWT signature, issuer, expiration, and required claims."""
    payload = jwt.decode(
        token,
        get_jwt_secret_key(),
        algorithms=[get_jwt_algorithm()],
        issuer=TOKEN_ISSUER,
        options={"require": ["sub", "exp", "iat", "iss"]},
    )
    if payload.get("type") != "access":
        raise jwt.InvalidTokenError("Invalid token type.")
    return payload
