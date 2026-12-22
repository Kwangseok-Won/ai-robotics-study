// Published next to the official ESM loader by copy-pyodide.mjs.
// One run per worker. The page terminates it even for a synchronous Python loop.
import { loadPyodide } from "./pyodide.mjs"
import { countDownloads } from "./python-downloads.mjs"
import { loadLessonPackages } from "./python-packages.mjs"

// A tab left open since before this message existed starts an unnamed worker
// and would take the message for a failure.
if (self.name) {
  countDownloads(self, (bytes) => self.postMessage({ type: "loading", bytes }))
}

self.onmessage = async ({ data: source }) => {
  let python
  try {
    python = await loadPyodide({
      indexURL: new URL("./", import.meta.url).href,
      // These arithmetic lessons do not need access to browser globals.
      jsglobals: Object.create(null),
    })
    await loadLessonPackages(python, source)
    python.setStdin({ error: true })
  } catch {
    self.postMessage({ type: "unavailable" })
    return
  }

  // Capture bytes, not lines: print(end="") and split UTF-8 sequences are valid.
  const bytes = new Uint8Array(32 * 1024)
  let length = 0
  let truncated = false
  const write = (buffer) => {
    const part = buffer.subarray(0, bytes.length - length)
    bytes.set(part, length)
    length += part.length
    if (!truncated && part.length < buffer.length) {
      truncated = true
      // Discard a partial UTF-8 character at the byte boundary.
      self.postMessage({
        type: "limit",
        text: new TextDecoder().decode(bytes, { stream: true }),
      })
    }
    return buffer.length
  }
  python.setStdout({ write })
  python.setStderr({ write })
  self.postMessage({ type: "ready" })
  let error
  try {
    await python.runPythonAsync(source, { filename: "lesson.py" })
  } catch (cause) {
    // Start at the learner's code, keeping nested calls and the exception.
    const message = String(cause?.message ?? cause)
    const firstFrame = message.indexOf('  File "lesson.py", line ')
    error = message.slice(Math.max(0, firstFrame)).slice(0, 8192)
  }
  // Flush partial lines before the parent releases this interpreter.
  try {
    python.runPython("import sys; sys.stdout.flush(); sys.stderr.flush()")
  } catch {
    // The learner may have redirected or closed a stream.
  }
  const text = new TextDecoder().decode(bytes.subarray(0, length))
  self.postMessage(
    error === undefined
      ? { type: "done", text }
      : {
          type: "error",
          text: text + (text && !text.endsWith("\n") ? "\n" : "") + error,
        }
  )
}
