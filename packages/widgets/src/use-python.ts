import { useCallback, useEffect, useRef, useState } from "react"

type Result = {
  status: string
  output?: string
}

type Reply =
  | { type: "loading"; bytes: number }
  | { type: "ready" | "unavailable" }
  | { type: "done" | "error" | "limit"; text: string }

const unavailable = {
  status:
    "Python을 불러오지 못했습니다. 연결 상태와 브라우저의 WebAssembly 지원을 확인하고 다시 실행하세요.",
}

export function usePython(baseUrl: string) {
  const current = useRef<Worker | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const [result, setResult] = useState<Result>({ status: "" })
  const [running, setRunning] = useState(false)

  const dispose = useCallback(() => {
    window.clearTimeout(timer.current)
    current.current?.terminate()
    current.current = null
  }, [])
  useEffect(() => dispose, [dispose])

  const finish = useCallback(
    (value: Result) => {
      dispose()
      setRunning(false)
      setResult(value)
    },
    [dispose]
  )
  const reset = useCallback(() => finish({ status: "" }), [finish])

  function run(source: string) {
    if (current.current) return
    try {
      const worker = new Worker(baseUrl + "pyodide/worker.mjs", {
        type: "module",
        // The worker reports its downloads only to a page that names it.
        name: "lesson-python",
      })
      current.current = worker
      setRunning(true)
      setResult({ status: "Python을 불러오는 중…" })
      // A slow connection may need minutes for the first download. Give up
      // only when nothing arrives.
      const waitForDownload = () => {
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => finish(unavailable), 90000)
      }
      waitForDownload()
      const start = performance.now()
      let loading = true
      worker.onerror = worker.onmessageerror = () => {
        if (worker === current.current) finish(unavailable)
      }
      worker.onmessage = ({ data }: MessageEvent<Reply>) => {
        if (worker !== current.current) return
        switch (data.type) {
          case "loading": {
            // A program that downloads something keeps its own limit.
            if (!loading) break
            waitForDownload()
            const megabytes = Math.round(data.bytes / 1e6)
            // Files from the browser cache usually take less time.
            if (megabytes && performance.now() - start > 3000) {
              const status = `Python을 불러오는 중… ${megabytes} MB`
              setResult((old) => (old.status === status ? old : { status }))
            }
            break
          }
          case "ready":
            loading = false
            setResult({ status: "실행 중…" })
            window.clearTimeout(timer.current)
            timer.current = window.setTimeout(
              () =>
                finish({
                  status:
                    "10초가 지나 실행을 중지했습니다. 반복문을 확인하세요.",
                }),
              10000
            )
            break
          case "done":
            finish(
              data.text
                ? { status: "실행 완료", output: data.text }
                : {
                    status:
                      "실행 완료. 출력이 없습니다. print()를 사용해 보세요.",
                  }
            )
            break
          case "error":
            finish({ status: "실행 오류", output: data.text })
            break
          case "limit":
            finish({
              status:
                "출력이 길어 실행을 중지했습니다. 처음 32 KiB까지 표시합니다.",
              output: data.text,
            })
            break
          default:
            finish(unavailable)
        }
      }
      worker.postMessage(source)
    } catch {
      finish(unavailable)
    }
  }
  return {
    running,
    result,
    run,
    reset,
    stop: () => finish({ status: "실행을 중지했습니다." }),
  }
}
