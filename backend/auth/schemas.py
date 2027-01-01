import re
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

PASSWORD_UPPER_RE = re.compile(r"[A-Z]")
PASSWORD_LOWER_RE = re.compile(r"[a-z]")
PASSWORD_DIGIT_RE = re.compile(r"\d")


def normalize_email(email: str) -> str:
    return email.strip().lower()


class SignupRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    confirm_password: str = Field(..., min_length=1, max_length=128)

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Full name must be at least 2 characters.")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_and_normalize_email(cls, value: EmailStr) -> str:
        return normalize_email(str(value))

    @field_validator("password")
    @classmethod
    def validate_password_policy(cls, value: str) -> str:
        # Reasonable password policy: >=8 chars, uppercase, lowercase, and digit
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters long.")
        if not PASSWORD_UPPER_RE.search(value):
            raise ValueError("Password must include at least one uppercase letter.")
        if not PASSWORD_LOWER_RE.search(value):
            raise ValueError("Password must include at least one lowercase letter.")
        if not PASSWORD_DIGIT_RE.search(value):
            raise ValueError("Password must include at least one number.")
        return value

    @model_validator(mode="after")
    def validate_passwords_match(self) -> "SignupRequest":
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match.")
        return self


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def validate_and_normalize_email(cls, value: EmailStr) -> str:
        return normalize_email(str(value))


class GoogleOAuthCallbackRequest(BaseModel):
    """Server-to-server payload sent by Auth.js after verifying Google identity."""

    email: EmailStr
    full_name: str = Field(..., min_length=1, max_length=120)
    provider_account_id: str = Field(..., min_length=1, max_length=255)
    email_verified: bool = False

    @field_validator("email")
    @classmethod
    def normalize_oauth_email(cls, value: EmailStr) -> str:
        return normalize_email(str(value))

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Full name is required.")
        return cleaned


class UserResponse(BaseModel):
    """Safe public representation of a user. Never exposes hashed_password."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str
    provider: str
    is_active: bool
    is_verified: bool
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class MessageResponse(BaseModel):
    message: str
