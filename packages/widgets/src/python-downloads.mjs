// Count the downloaded bytes, so that the page can tell a slow connection from
// a dead one. Pyodide looks up fetch each time it needs a file.
export function countDownloads(scope, report, fail) {
  const download = scope.fetch
  let bytes = 0
  const count = (response) => {
    if (!response.ok) throw new Error("HTTP status " + response.status)
    // Count a copy and leave the browser's own response to Pyodide: Chrome
    // keeps compiled WebAssembly only for that one, so later runs start faster.
    return response.clone().body?.pipeTo(
      new WritableStream({
        write(chunk) {
          bytes += chunk.byteLength
          report(bytes)
        },
      })
    )
  }
  scope.fetch = (...request) => {
    const response = download.apply(scope, request)
    // Registered before Pyodide's own handlers, so the copy comes first.
    response.then(count).catch(fail)
    return response
  }
}
