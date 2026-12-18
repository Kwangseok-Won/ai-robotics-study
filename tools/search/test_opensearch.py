"""Run with python3 -B -m unittest discover -s tools/search."""

import http.client
import json
import os
import ssl
import threading
import unittest
from unittest.mock import Mock, patch

import opensearch as search

ROW = {
    "slug": "yolo-robot-arm",
    "title": "로봇 팔",
    "heading": "RRRP 로봇 팔",
    "anchor": "rrrp-로봇-팔",
    "text": "회전 joint",
}
READER = {
    "OPENSEARCH_URL": "https://localhost:9200",
    "OPENSEARCH_READER_USERNAME": "reader",
    "OPENSEARCH_READER_PASSWORD": "test",
}


def lessons(row=ROW):
    path = Mock()
    path.read_bytes.return_value = search.encode([row])
    return search.Lessons(Mock(), path)


class OpenSearchTests(unittest.TestCase):
    @patch.dict(os.environ, READER, clear=True)
    def test_requires_verified_tls_and_separate_credentials(self):
        client = search.OpenSearch("READER")
        self.assertTrue(client.context.check_hostname)
        self.assertEqual(client.context.verify_mode, ssl.CERT_REQUIRED)
        with self.assertRaises(KeyError):
            search.OpenSearch("WRITER")
        for url in ("http://localhost", "https://a:b@host", "https://host/path"):
            os.environ["OPENSEARCH_URL"] = url
            with self.assertRaises(ValueError):
                search.OpenSearch("READER")

    @patch.dict(os.environ, READER, clear=True)
    @patch("http.client.HTTPSConnection")
    def test_redirect_not_followed(self, connection):
        connection.return_value.getresponse.return_value.status = 302
        with self.assertRaisesRegex(RuntimeError, "302"):
            search.OpenSearch("READER").request("POST", "/example/_search", {})
        connection.return_value.request.assert_called_once()
        connection.return_value.close.assert_called_once()

    def test_import_requires_public_fields_and_safe_slugs(self):
        for value in ({**ROW, "slug": "../"}, {**ROW, "secret": "private"}):
            with self.assertRaises(ValueError):
                lessons(value)

    def test_import_is_content_addressed_and_create_only(self):
        data = lessons()
        self.assertEqual(data.path, lessons().path)
        self.assertNotEqual(data.path, lessons({**ROW, "text": "new"}).path)
        data.client.request.return_value = {"items": [{"create": {"status": 201}}]}
        data.index()
        create, bulk = data.client.request.call_args_list
        self.assertEqual(create.args, ("PUT", data.path, search.MAPPING))
        self.assertTrue(bulk.args[1].startswith(data.path + "/_bulk?refresh=true"))
        self.assertTrue(bulk.args[2].endswith(b"\n"))
        action, source = map(json.loads, bulk.args[2].splitlines())
        self.assertEqual(action, {"create": {"_id": "0"}})
        self.assertEqual(source["heading"], ROW["heading"])
        self.assertEqual(source["context"], ROW["title"])
        self.assertNotIn("title", source)
        conflict = {
            "status": 409,
            "error": {"type": "version_conflict_engine_exception"},
        }
        data.client.request.return_value = {"items": [{"create": conflict}]}
        data.index()
        for items in ([], [{"create": {"status": 403}}]):
            data.client.request.return_value = {"items": items}
            with self.assertRaises(RuntimeError):
                data.index()

    def test_query_uses_literal_terms_and_only_returns_local_sections(self):
        data = lessons()
        hit = {"_id": "0", "_source": {"secret": "unexpected"}}
        result = {"timed_out": False, "_shards": {"failed": 0}, "hits": {"hits": [hit]}}
        data.client.request.return_value = result
        self.assertEqual(data.search("칼만 필터 *:*"), [ROW])
        method, path, body = data.client.request.call_args.args
        self.assertEqual((method, path), ("POST", data.path + "/_search"))
        self.assertEqual(body["size"], search.LIMIT)
        self.assertFalse(body["_source"])
        clauses = body["query"]["bool"]["filter"]
        self.assertIn("context", clauses[0]["multi_match"]["fields"])
        self.assertEqual(body["query"]["bool"]["minimum_should_match"], 1)
        terms = [q["multi_match"]["query"] for q in clauses]
        self.assertEqual(terms, ["칼만", "필터", "*:*"])
        hit["_id"] = "-1"
        with self.assertRaises(ValueError):
            data.search("RRRP")
        result["timed_out"] = True
        with self.assertRaises(RuntimeError):
            data.search("RRRP")


class SearchApiTests(unittest.TestCase):
    def setUp(self):
        self.server = search.ThreadingHTTPServer(("127.0.0.1", 0), search.SearchHandler)
        self.server.lessons = Mock()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)
        threading.Thread(
            target=self.server.serve_forever, args=(0.02,), daemon=True
        ).start()

    def post(self, body, path="/api/lesson-search", mime="application/json"):
        connection = http.client.HTTPConnection(*self.server.server_address, timeout=2)
        try:
            connection.request(
                "POST", path, search.encode(body), {"Content-Type": mime}
            )
            response = connection.getresponse()
            self.assertIsNone(response.getheader("Access-Control-Allow-Origin"))
            return response.status, response.read()
        finally:
            connection.close()

    @patch.object(search.SearchHandler, "log_message")
    def test_rejects_invalid_request_before_calling_cluster(self, _log):
        for body in (
            [],
            {"q": {}},
            {"q": " "},
            {"q": "a" * (search.MAX_QUERY_LENGTH + 1)},
            {"q": "x", "size": 10},
        ):
            self.assertEqual(self.post(body)[0], 400)
        self.assertEqual(self.post({"q": "x" * 1024})[0], 413)
        self.assertEqual(self.post({"q": "x"}, "/_search")[0], 404)
        self.assertEqual(self.post({"q": "x"}, mime="text/plain")[0], 415)
        self.server.lessons.search.assert_not_called()

    @patch.object(search.SearchHandler, "log_message")
    def test_serves_only_results_and_hides_errors(self, _log):
        self.server.lessons.search.return_value = [ROW]
        self.assertEqual(self.post({"q": "로봇 팔"}), (200, search.encode([ROW])))
        self.server.lessons.search.side_effect = OSError("sensitive connection data")
        self.assertEqual(self.post({"q": "RRRP"}), (503, b"null"))
