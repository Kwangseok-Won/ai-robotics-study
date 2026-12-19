import assert from "node:assert/strict"
import { test } from "node:test"
import { onRouteUpdate } from "../src/fragment.mjs"

test("leaves valid bookmarks for native navigation and alias handling", () => {
  for (const hash of [
    "",
    "#rrrp-arm",
    "#rrrp-로봇-팔",
    "#" + encodeURIComponent("계산해-보기-1"),
    "#100%25",
  ]) {
    const location = { hash }
    onRouteUpdate({ location })
    assert.equal(location.hash, hash)
  }
})

test("ignores incomplete escapes before Docusaurus tries to scroll", () => {
  for (const hash of ["#%", "#%E0%A4%A", "#broken%ZZ", "#%EC%95"]) {
    const location = { hash, pathname: "/lessons/", search: "?a=b" }
    onRouteUpdate({ location })
    assert.deepEqual(location, {
      hash: "",
      pathname: "/lessons/",
      search: "?a=b",
    })
  }
})
