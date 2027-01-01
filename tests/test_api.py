import pytest

from fastapi.testclient import TestClient

from backend.api import server
from backend.api import routes


@pytest.fixture
def client(monkeypatch):

    # Replace actual RAG initialization
    monkeypatch.setattr(
        server,
        "initialize_application",
        lambda: {"test": True}
    )

    with TestClient(server.app) as test_client:
        yield test_client


def test_health_endpoint(client):

    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["rag_initialized"] is True


def test_ask_endpoint(client, monkeypatch):

    # Mock the RAG response
    def fake_ask_question(app, query):
        return {
            "query": query,
            "answer": "Minimum attendance is 75%.",
            "sources": [
                {
                    "document": "attendance_policy.pdf",
                    "page": 2
                }
            ]
        }

    monkeypatch.setattr(
        routes,
        "ask_question",
        fake_ask_question
    )

    response = client.post(
        "/ask",
        json={
            "question": "What is the minimum attendance?"
        }
    )

    assert response.status_code == 200
    assert response.json()["answer"] == "Minimum attendance is 75%."
    assert response.json()["sources"][0]["page"] == 2


def test_invalid_question(client):

    response = client.post(
        "/ask",
        json={
            "question": ""
        }
    )

    assert response.status_code == 422