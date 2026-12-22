"""Run the local contract tests with uv run --locked --directory tools/search pytest."""

import json
import unicodedata
from unittest.mock import Mock

import pytest
import schemathesis
from api import CONTRACT, MAX_BODY_BYTES, PROBLEM_JSON, ROUTE, app, load_lessons
from fastapi.testclient import TestClient
from opensearch import LIMIT, MAX_QUERY_LENGTH
from test_opensearch import ROW


@pytest.fixture
def lessons():
    reader = Mock()
    reader.search.return_value = [ROW]
    return reader


@pytest.fixture
def service(lessons):
    """The app with a mock index in place of the one it loads at startup."""
    app.dependency_overrides[load_lessons] = lambda: lessons
    yield app
    app.dependency_overrides.clear()


@pytest.fixture
def client(service):
    # Lifespan dependencies are ready only inside the context manager.
    with TestClient(service) as client:
        yield client


def assert_problem(response, status):
    assert response.status_code == status
    assert response.headers["content-type"] == PROBLEM_JSON
    assert response.headers["cache-control"] == "no-store"
    assert "access-control-allow-origin" not in response.headers
    body = response.json()
    assert set(body) == {"status", "title", "type"}
    assert body["status"] == status
    assert body["type"] == "about:blank"
    assert body["title"]


def test_export_matches_running_contract(client):
    response = client.get("/openapi.json")
    assert response.json() == json.loads(CONTRACT.read_bytes())
    schema = response.json()
    operation = schema["paths"][ROUTE]["post"]
    assert set(operation["responses"]) == {"200", "400", "413", "415", "503"}
    query = schema["components"]["schemas"]["SearchQuery"]["properties"]["q"]
    assert query["maxLength"] == MAX_QUERY_LENGTH
    result = operation["responses"]["200"]["content"]["application/json"]
    assert result["schema"]["maxItems"] == LIMIT


def test_search_contract_in_process(service, lessons):
    schema = schemathesis.openapi.from_asgi("/openapi.json", service)
    operation = schema[ROUTE]["POST"]
    for query in (
        "RRRP",
        "A*",
        unicodedata.normalize("NFD", "로봇 팔"),
        "가" * MAX_QUERY_LENGTH,
    ):
        case = operation.Case(body={"q": query}, media_type="application/json")
        response = case.call()
        assert response.status_code == 200
        case.validate_response(response)
        assert response.json() == [ROW]
        assert response.headers["cache-control"] == ["no-store"]
        lessons.search.assert_called_with(unicodedata.normalize("NFC", query))


@pytest.mark.parametrize(
    "body",
    [
        [],
        {"q": {}},
        {"q": " "},
        {"q": "a" * (MAX_QUERY_LENGTH + 1)},
        {"q": "x", "size": 10},
    ],
)
def test_invalid_json_shape(client, lessons, body):
    assert_problem(client.post(ROUTE, json=body), 400)
    lessons.search.assert_not_called()


def test_http_errors_before_search(client, lessons):
    json_headers = {"Content-Type": "application/json"}
    for content in (b"{", b'{"q":"\\ud800"}', b'{"q":"\\u001c\\u001d\\u001e\\u001f"}'):
        assert_problem(client.post(ROUTE, content=content, headers=json_headers), 400)
    assert_problem(client.post(ROUTE, content="q=x"), 415)
    assert_problem(client.post(ROUTE, json={"q": "x" * MAX_BODY_BYTES}), 413)
    assert_problem(
        client.post(ROUTE, json={"q": "x"}, headers={"Transfer-Encoding": "chunked"}),
        413,
    )
    assert_problem(client.post("/_search", json={"q": "x"}), 404)
    assert_problem(client.get(ROUTE), 405)
    lessons.search.assert_not_called()


def test_unavailable_cluster(client, lessons):
    lessons.search.side_effect = OSError("sensitive connection data")
    response = client.post(ROUTE, json={"q": "RRRP"})
    assert_problem(response, 503)
    assert "sensitive" not in response.text
    assert "RRRP" not in response.text


def test_loads_the_index_once_at_startup(service, lessons):
    loads = []

    def load():
        loads.append(1)
        return lessons

    service.dependency_overrides[load_lessons] = load
    with TestClient(service) as client:
        assert loads == [1]
        for _ in range(2):
            assert client.post(ROUTE, json={"q": "RRRP"}).json() == [ROW]
    assert loads == [1]


def test_does_not_start_without_settings(monkeypatch):
    for name in ("OPENSEARCH_URL", "LESSON_INDEX"):
        monkeypatch.delenv(name, raising=False)
    with pytest.raises(KeyError, match="OPENSEARCH_URL"), TestClient(app):
        pass
