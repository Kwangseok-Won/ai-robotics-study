"""FastAPI contract and ASGI entry point for the optional lesson search service."""

import http.client
import json
import os
import unicodedata
from http import HTTPStatus
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.routing import APIRoute
from opensearch import LIMIT, MAX_QUERY_LENGTH, Lessons, OpenSearch
from pydantic import BaseModel, ConfigDict, Field
from starlette.exceptions import HTTPException as StarletteHTTPException

ROUTE = "/api/lesson-search"
CONTRACT = Path(__file__).with_name("openapi.json")
MAX_BODY_BYTES = 1024
PROBLEM_JSON = "application/problem+json"


class SearchQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    q: str = Field(min_length=1, max_length=MAX_QUERY_LENGTH, pattern=r"\S")


class SearchSection(BaseModel):
    model_config = ConfigDict(extra="forbid")
    slug: str = Field(pattern="^[a-z0-9-]*$")
    title: str
    heading: str
    anchor: str
    text: str


class Problem(BaseModel):
    type: str
    title: str
    status: int


def _title(status: int) -> str:
    # The standard-library phrase for 413 varies across Python releases.
    return "Content Too Large" if status == 413 else HTTPStatus(status).phrase


def problem(status: int, headers=None) -> JSONResponse:
    # RFC 9457 about:blank uses the HTTP reason phrase. Do not reflect the
    # search query, validation values or cluster diagnostics in the response.
    body = Problem(type="about:blank", title=_title(status), status=status)
    return JSONResponse(
        body.model_dump(),
        status_code=status,
        media_type=PROBLEM_JSON,
        headers={"Cache-Control": "no-store", **(headers or {})},
    )


class SearchRoute(APIRoute):
    def get_route_handler(self):
        handle = super().get_route_handler()

        async def checked(request: Request):
            # Check framing before FastAPI consumes or parses the JSON body.
            # FastAPI's max_body_size would answer an announced oversize body
            # in text/plain, outside the documented application/problem+json.
            headers = request.headers
            if (
                headers.get("content-type", "").split(";")[0].strip().lower()
                != "application/json"
            ):
                return problem(415)
            length = headers.get("content-length", "").lstrip("0")
            if (
                "transfer-encoding" in headers
                or not length.isdecimal()
                or len(length) > len(str(MAX_BODY_BYTES))
                or not 0 < int(length) <= MAX_BODY_BYTES
            ):
                return problem(413)
            response = await handle(request)
            response.headers["Cache-Control"] = "no-store"
            return response

        return checked


def load_lessons() -> Lessons:
    """Check the reader settings and load the public index, once per worker."""
    return Lessons(OpenSearch("READER"), Path(os.environ["LESSON_INDEX"]))


LessonsDep = Annotated[Lessons, Depends(load_lessons, scope="lifespan")]

app = FastAPI(
    title="Lesson search",
    description="Read-only search of public robotics lessons on the same origin.",
    version="0.1.0",
    contact={"url": "https://github.com/Kwangseok-Won/ai-robotics-study/issues"},
    servers=[{"url": "/"}],
    openapi_tags=[{"name": "search", "description": "Search the public lesson index."}],
    docs_url=None,
    redoc_url=None,
    redirect_slashes=False,
)
app.router.route_class = SearchRoute


@app.exception_handler(RequestValidationError)
async def invalid_request(request: Request, error: RequestValidationError):
    return problem(400)


@app.exception_handler(StarletteHTTPException)
async def http_error(request: Request, error: StarletteHTTPException):
    return problem(error.status_code, error.headers)


@app.post(
    ROUTE,
    operation_id="searchLessons",
    tags=["search"],
    summary="Find public lesson sections",
    description=f"Search with one query in a JSON body of up to {MAX_BODY_BYTES} bytes.",
    response_model=Annotated[list[SearchSection], Field(max_length=LIMIT)],
    responses={
        status: {"model": Problem, "description": _title(status)}
        for status in (400, 413, 415, 503)
    },
)
def search_lessons(body: SearchQuery, lessons: LessonsDep) -> list[dict[str, str]]:
    # Pydantic's Rust regex accepts U+001C through U+001F as non-whitespace.
    # Python's strip() also rejects queries made solely of these separators.
    if not body.q.strip():
        raise HTTPException(400)
    try:
        return lessons.search(unicodedata.normalize("NFC", body.q))
    except (
        OSError,
        http.client.HTTPException,
        RuntimeError,
        ValueError,
        LookupError,
        TypeError,
    ):
        raise HTTPException(503) from None


def _document_problems() -> None:
    # FastAPI defaults to 422 for validation and JSON for all response models.
    # The endpoint uses 400 and RFC 9457 instead. Update the cached schema so
    # /openapi.json and the checked-in export describe the same wire format.
    schema = app.openapi()
    responses = schema["paths"][ROUTE]["post"]["responses"]
    responses.pop("422", None)
    for name in ("HTTPValidationError", "ValidationError"):
        schema["components"]["schemas"].pop(name, None)
    for code, response in responses.items():
        if code != "200":
            content = response["content"]
            content[PROBLEM_JSON] = content.pop("application/json")


_document_problems()


if __name__ == "__main__":
    data = json.dumps(app.openapi(), indent=2, sort_keys=True)
    CONTRACT.write_bytes((data + "\n").encode())
