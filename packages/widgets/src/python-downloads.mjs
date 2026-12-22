// Count the downloaded bytes, so that the page can tell a slow connection from
// a dead one. Pyodide looks up fetch each time it needs a file.
export function countDownloads(scope, report) {
  const download = scope.fetch
  let bytes = 0
  scope.fetch = async (...request) => {
    const response = await download.apply(scope, request)
    if (!response.body) return response
    const counter = new TransformStream({
      transform(chunk, controller) {
        bytes += chunk.byteLength
        report(bytes)
        controller.enqueue(chunk)
      },
    })
    // Keep the status and headers: WebAssembly checks them while it streams.
    return new Response(response.body.pipeThrough(counter), response)
  }
}
