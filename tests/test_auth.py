from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker

from backend.api import server
from backend.auth.models import User
from backend.auth.security import (
    ACCESS_TOKEN_COOKIE_NAME,
    create_access_token,
    verify_password,
)
from backend.database.connection import Base, get_db


@pytest.fixture
def auth_test_env(tmp_path, monkeypatch):
    """Provide an isolated temporary SQLite database and mocked RAG startup."""
    test_db_path = tmp_path / "test_auth.db"
    test_engine = create_engine(
        f"sqlite:///{test_db_path.as_posix()}",
        connect_args={"check_same_thread": False},
    )
    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=test_engine,
    )
    Base.metadata.create_all(bind=test_engine)

    # Set a deterministic test JWT secret so token tests never rely on .env
    monkeypatch.setenv("JWT_SECRET_KEY", "unit-test-secret-key-do-not-use-in-prod")
    monkeypatch.setenv("ENVIRONMENT", "development")
    monkeypatch.delenv("GOOGLE_CLIENT_ID", raising=False)
    monkeypatch.delenv("GOOGLE_CLIENT_SECRET", raising=False)
    monkeypatch.delenv("AUTH_SECRET", raising=False)

    # Do not touch the real data/auth.db or initialize Ollama/ChromaDB in auth tests
    monkeypatch.setattr(server, "init_db", lambda: None)
    monkeypatch.setattr(server, "initialize_application", lambda: {"rag": "mocked"})

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    server.app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(server.app) as client:
            yield client, TestingSessionLocal
    finally:
        server.app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=test_engine)
        test_engine.dispose()


def _signup_payload(**overrides):
    data = {
        "full_name": "Aarav Sharma",
        "email": "Aarav@College.EDU",
        "password": "StrongPassword123",
        "confirm_password": "StrongPassword123",
    }
    data.update(overrides)
    return data


def test_signup_success_and_password_hashing(auth_test_env):
    client, SessionLocal = auth_test_env

    response = client.post("/auth/signup", json=_signup_payload())

    assert response.status_code == 201
    body = response.json()
    assert body["full_name"] == "Aarav Sharma"
    # Email is normalized to lowercase
    assert body["email"] == "aarav@college.edu"
    assert body["provider"] == "local"
    assert body["is_active"] is True
    assert "hashed_password" not in body
    assert "password" not in body

    # Verify Argon2id hash stored in SQLite (never plaintext)
    with SessionLocal() as db:
        user = db.execute(
            select(User).where(User.email == "aarav@college.edu")
        ).scalar_one()
        assert user.hashed_password is not None
        assert user.hashed_password != "StrongPassword123"
        assert user.hashed_password.startswith("$argon2")
        assert verify_password("StrongPassword123", user.hashed_password) is True
        assert verify_password("WrongPassword123", user.hashed_password) is False


def test_signup_duplicate_email_returns_409(auth_test_env):
    client, _ = auth_test_env

    first = client.post("/auth/signup", json=_signup_payload())
    assert first.status_code == 201

    # Different casing must still collide after normalization
    second = client.post(
        "/auth/signup",
        json=_signup_payload(email="aarav@college.edu"),
    )
    assert second.status_code == 409


@pytest.mark.parametrize(
    "bad_payload",
    [
        _signup_payload(email="not-an-email"),
        _signup_payload(confirm_password="DifferentPassword123"),
        _signup_payload(password="weak", confirm_password="weak"),
        _signup_payload(password="alllowercase123", confirm_password="alllowercase123"),
        _signup_payload(password="NoDigitsHere", confirm_password="NoDigitsHere"),
        {"email": "a@college.edu"},  # missing required fields
    ],
)
def test_signup_validation_errors(auth_test_env, bad_payload):
    client, _ = auth_test_env

    response = client.post("/auth/signup", json=bad_payload)
    assert response.status_code == 422


def test_login_success_sets_httponly_cookie_and_returns_token(auth_test_env):
    client, _ = auth_test_env
    client.post("/auth/signup", json=_signup_payload())

    response = client.post(
        "/auth/login",
        json={
            "email": "AARAV@college.edu",
            "password": "StrongPassword123",
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert isinstance(body["access_token"], str)
    assert body["user"]["email"] == "aarav@college.edu"
    assert "hashed_password" not in body["user"]

    # Confirm HttpOnly cookie was set
    set_cookie = response.headers.get("set-cookie", "").lower()
    assert f"{ACCESS_TOKEN_COOKIE_NAME}=" in set_cookie
    assert "httponly" in set_cookie
    assert "samesite=lax" in set_cookie


def test_login_incorrect_password_and_unknown_user_return_generic_401(auth_test_env):
    client, _ = auth_test_env
    client.post("/auth/signup", json=_signup_payload())

    wrong_pw = client.post(
        "/auth/login",
        json={"email": "aarav@college.edu", "password": "WrongPassword123"},
    )
    unknown_user = client.post(
        "/auth/login",
        json={"email": "nobody@college.edu", "password": "StrongPassword123"},
    )

    assert wrong_pw.status_code == 401
    assert unknown_user.status_code == 401
    assert wrong_pw.json()["detail"] == unknown_user.json()["detail"]


def test_login_invalid_email_and_missing_fields(auth_test_env):
    client, _ = auth_test_env

    assert (
        client.post(
            "/auth/login",
            json={"email": "invalid-email", "password": "StrongPassword123"},
        ).status_code
        == 422
    )
    assert client.post("/auth/login", json={"email": "a@college.edu"}).status_code == 422


def test_me_with_valid_bearer_and_cookie(auth_test_env):
    client, _ = auth_test_env
    client.post("/auth/signup", json=_signup_payload())
    login_res = client.post(
        "/auth/login",
        json={"email": "aarav@college.edu", "password": "StrongPassword123"},
    )
    token = login_res.json()["access_token"]

    # Test with HttpOnly cookie automatically held by TestClient
    cookie_me = client.get("/auth/me")
    assert cookie_me.status_code == 200
    assert cookie_me.json()["email"] == "aarav@college.edu"

    # Clear cookies and test with Authorization Bearer header
    client.cookies.clear()
    bearer_me = client.get(
        "/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert bearer_me.status_code == 200
    assert bearer_me.json()["email"] == "aarav@college.edu"


def test_me_rejects_missing_invalid_and_expired_tokens(auth_test_env):
    client, _ = auth_test_env
    client.post("/auth/signup", json=_signup_payload())

    # Missing token
    assert client.get("/auth/me").status_code == 401

    # Invalid token
    assert (
        client.get(
            "/auth/me",
            headers={"Authorization": "Bearer not.a.valid.jwt"},
        ).status_code
        == 401
    )

    # Expired token
    expired_token = create_access_token(
        subject="1",
        expires_delta=timedelta(minutes=-5),
    )
    assert (
        client.get(
            "/auth/me",
            headers={"Authorization": f"Bearer {expired_token}"},
        ).status_code
        == 401
    )


def test_logout_clears_cookie(auth_test_env):
    client, _ = auth_test_env
    client.post("/auth/signup", json=_signup_payload())
    client.post(
        "/auth/login",
        json={"email": "aarav@college.edu", "password": "StrongPassword123"},
    )

    # Authenticated before logout
    assert client.get("/auth/me").status_code == 200

    logout_res = client.post("/auth/logout")
    assert logout_res.status_code == 200
    assert "stateless" in logout_res.json()["message"].lower()

    # Browser session cookie is now cleared
    assert client.get("/auth/me").status_code == 401


def test_inactive_account_blocked_on_login_and_me(auth_test_env):
    client, SessionLocal = auth_test_env
    client.post("/auth/signup", json=_signup_payload())
    login_res = client.post(
        "/auth/login",
        json={"email": "aarav@college.edu", "password": "StrongPassword123"},
    )
    token = login_res.json()["access_token"]

    with SessionLocal() as db:
        user = db.execute(
            select(User).where(User.email == "aarav@college.edu")
        ).scalar_one()
        user.is_active = False
        db.commit()

    # Existing token must be rejected
    assert (
        client.get(
            "/auth/me",
            headers={"Authorization": f"Bearer {token}"},
        ).status_code
        == 401
    )

    # Subsequent login attempt returns 403
    login_again = client.post(
        "/auth/login",
        json={"email": "aarav@college.edu", "password": "StrongPassword123"},
    )
    assert login_again.status_code == 403


def test_google_oauth_returns_503_when_unconfigured(auth_test_env):
    client, _ = auth_test_env
    response = client.post(
        "/auth/oauth/google",
        json={
            "email": "student@college.edu",
            "full_name": "Student",
            "provider_account_id": "google-sub-123",
            "email_verified": True,
        },
    )
    assert response.status_code == 503


def test_google_oauth_safe_linking_rules(auth_test_env, monkeypatch):
    client, _ = auth_test_env
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-id")
    monkeypatch.setenv("GOOGLE_CLIENT_SECRET", "test-secret")
    monkeypatch.setenv("AUTH_SECRET", "internal-secret")

    # Missing internal secret header rejected
    unauth = client.post(
        "/auth/oauth/google",
        json={
            "email": "guser@college.edu",
            "full_name": "Google User",
            "provider_account_id": "google-sub-1",
            "email_verified": True,
        },
    )
    assert unauth.status_code == 401

    # Unverified email rejected
    unverified = client.post(
        "/auth/oauth/google",
        headers={"X-Internal-Auth-Secret": "internal-secret"},
        json={
            "email": "guser@college.edu",
            "full_name": "Google User",
            "provider_account_id": "google-sub-1",
            "email_verified": False,
        },
    )
    assert unverified.status_code == 409

    # Valid verified Google user created successfully
    created = client.post(
        "/auth/oauth/google",
        headers={"X-Internal-Auth-Secret": "internal-secret"},
        json={
            "email": "guser@college.edu",
            "full_name": "Google User",
            "provider_account_id": "google-sub-1",
            "email_verified": True,
        },
    )
    assert created.status_code == 200
    assert created.json()["user"]["provider"] == "google"

    # Existing local password account must NOT be silently auto-linked
    client.post("/auth/signup", json=_signup_payload())
    conflict = client.post(
        "/auth/oauth/google",
        headers={"X-Internal-Auth-Secret": "internal-secret"},
        json={
            "email": "aarav@college.edu",
            "full_name": "Aarav Sharma",
            "provider_account_id": "google-sub-999",
            "email_verified": True,
        },
    )
    assert conflict.status_code == 409
