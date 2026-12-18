"""Index the public lesson JSON or serve its read-only search API on loopback."""

import argparse
import base64
import hashlib
import http.client
import json
import os
import re
import ssl
import unicodedata
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

# Public limits are shared with the search dialog and static ranking code.
LIMITS = json.loads(
    (
        Path(__file__).resolve().parents[2] / "packages/widgets/src/search-limits.json"
    ).read_bytes()
)
LIMIT = LIMITS["maxResults"]
MAX_QUERY_LENGTH = LIMITS["maxQueryLength"]
# A sequence of single-character tokens searched as a phrase matches Korean
# words across spaces and before particles, without a language-specific plugin.
MAPPING = {
    "settings": {
        "analysis": {
            "tokenizer": {
                "characters": {
                    "type": "ngram",
                    "min_gram": 1,
                    "max_gram": 1,
                    "token_chars": ["letter", "digit", "punctuation", "symbol"],
                }
            },
            "analyzer": {
                "lesson": {
                    "type": "custom",
                    "tokenizer": "characters",
                    "filter": ["lowercase"],
                }
            },
        }
    },
    "mappings": {
        "dynamic": "strict",
        "properties": {
            key: {"type": "text", "analyzer": "lesson"}
            for key in ("title", "heading", "text", "context")
        },
    },
}


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode()


class OpenSearch:
    def __init__(self, role):
        url = urlsplit(os.environ["OPENSEARCH_URL"])
        if (
            url.scheme != "https"
            or not url.hostname
            or url.username is not None
            or url.path not in ("", "/")
            or url.query
            or url.fragment
        ):
            raise ValueError("Expected an HTTPS origin without credentials")
        self.host = url.hostname
        self.port = url.port
        self.context = ssl.create_default_context(cafile=os.getenv("OPENSEARCH_CA"))
        username = os.environ[f"OPENSEARCH_{role}_USERNAME"]
        password = os.environ[f"OPENSEARCH_{role}_PASSWORD"]
        if not username or ":" in username or not password:
            raise ValueError("Missing or invalid credentials")
        token = base64.b64encode(f"{username}:{password}".encode()).decode()
        self.authorization = f"Basic {token}"

    def request(self, method, path, body, timeout=3):
        # Never forward Authorization through redirects or unverified TLS.
        connection = http.client.HTTPSConnection(
            self.host, self.port, context=self.context, timeout=timeout
        )
        try:
            bulk = isinstance(body, bytes)
            headers = {
                "Content-Type": "application/x-ndjson" if bulk else "application/json",
                "Authorization": self.authorization,
            }
            connection.request(method, path, body if bulk else encode(body), headers)
            response = connection.getresponse()
            if response.status not in (200, 201):
                if method == "PUT" and response.status == 400:
                    error = json.loads(response.read(8192))["error"]
                    if error["type"] == "resource_already_exists_exception":
                        return  # Resume an interrupted import of this exact version.
                raise RuntimeError(f"OpenSearch returned HTTP {response.status}")
            return json.loads(response.read(1_000_000))
        finally:
            connection.close()


class Lessons:
    def __init__(self, client, path):
        self.client = client
        data = path.read_bytes()
        self.rows = json.loads(data)
        fields = {"title", "slug", "heading", "anchor", "text"}
        if (
            not isinstance(self.rows, list)
            or not self.rows
            or not all(
                isinstance(row, dict)
                and row.keys() == fields
                and all(isinstance(v, str) for v in row.values())
                and re.fullmatch("[a-z0-9-]*", row["slug"])
                for row in self.rows
            )
        ):
            raise ValueError("Expected the generated lesson-search.json array")
        digest = hashlib.sha256(encode(MAPPING) + data).hexdigest()[:24]
        self.path = f"/robotics-lessons-{digest}"

    def index(self):
        self.client.request("PUT", self.path, MAPPING, timeout=45)
        lines = []
        for i, row in enumerate(self.rows):
            # Boost the page itself for a title match, not every section on it.
            doc = {key: row[key] for key in ("title", "heading", "text")}
            if row["anchor"]:
                doc["context"] = doc.pop("title")
            lines.extend((encode({"create": {"_id": str(i)}}), encode(doc)))
        filters = "items.create.status,items.create.error.type"
        result = self.client.request(
            "POST",
            f"{self.path}/_bulk?refresh=true&filter_path={filters}",
            b"\n".join(lines) + b"\n",
            timeout=45,
        )
        # A retry can encounter previously created documents. Never overwrite or
        # delete an index that another process might still be serving.
        if len(result["items"]) != len(self.rows):
            raise RuntimeError("Incomplete bulk response")
        for item in result["items"]:
            action = item["create"]
            if (
                action["status"] == 409
                and action["error"]["type"] == "version_conflict_engine_exception"
            ):
                continue
            if action["status"] != 201:
                raise RuntimeError("OpenSearch failed to index a lesson")

    def search(self, query):
        def match(term, fields):
            return {"multi_match": {"query": term, "type": "phrase", "fields": fields}}

        terms = list(dict.fromkeys(query.split()))
        scoring = ["title^10", "heading^5", "text"]
        # Every term must be present. A page title can supply context for
        # "YOLO joint", but at least one term must match the section itself.
        required = {
            "should": [match(t, scoring) for t in terms],
            "minimum_should_match": 1,
        }
        if len(terms) > 1:
            required["filter"] = [match(t, scoring + ["context"]) for t in terms]
        payload = {
            "query": {"bool": required},
            "timeout": "2s",
            "size": LIMIT,
            "_source": False,
        }
        response = self.client.request("POST", self.path + "/_search", payload)
        if response["timed_out"] or response["_shards"]["failed"]:
            raise RuntimeError("Incomplete search response")
        # Resolve only local public records. No upstream source fields, scripts
        # or HTML fragments are forwarded to the client.
        rows = []
        for hit in response["hits"]["hits"][:LIMIT]:
            i = int(hit["_id"])
            if not 0 <= i < len(self.rows):
                raise ValueError("Unknown section")
            rows.append(self.rows[i])
        return rows


class SearchHandler(BaseHTTPRequestHandler):
    timeout = 5

    def reply(self, status, rows=None):
        data = encode(rows)
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        if self.path != "/api/lesson-search":
            return self.reply(404)
        if self.headers.get_content_type() != "application/json":
            return self.reply(415)
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 1024 or "Transfer-Encoding" in self.headers:
                return self.reply(413)
            body = json.loads(self.rfile.read(length).decode())
            if not isinstance(body, dict) or set(body) != {"q"}:
                return self.reply(400)
            query = body["q"]
            if (
                not isinstance(query, str)
                or not query.strip()
                or len(query) > MAX_QUERY_LENGTH
            ):
                return self.reply(400)
            query.encode()  # Reject unpaired surrogate escapes.
        except (ValueError, RecursionError):
            return self.reply(400)
        try:
            rows = self.server.lessons.search(unicodedata.normalize("NFC", query))
        except (
            OSError,
            http.client.HTTPException,
            RuntimeError,
            ValueError,
            LookupError,
            TypeError,
        ):
            return self.reply(503)
        self.reply(200, rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("index", "serve"))
    parser.add_argument("file", type=Path)
    parser.add_argument("--port", type=int, default=8787)
    args = parser.parse_args()
    try:
        role = "WRITER" if args.command == "index" else "READER"
        lessons = Lessons(OpenSearch(role), args.file)
        if args.command == "index":
            lessons.index()
            print(f"Indexed {len(lessons.rows)} sections in {lessons.path}")
            return
        with ThreadingHTTPServer(("127.0.0.1", args.port), SearchHandler) as server:
            server.lessons = lessons
            print(
                f"Serving {lessons.path} on 127.0.0.1:{server.server_port}", flush=True
            )
            server.serve_forever()
    except KeyError as error:
        parser.error(f"Missing environment variable or response field {error}")
    except RuntimeError as error:
        parser.error(str(error))
    except (ValueError, OSError, http.client.HTTPException):
        parser.error("Check the lesson file, HTTPS origin, CA, credentials and server")


if __name__ == "__main__":
    main()
