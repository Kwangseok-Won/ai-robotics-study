"use client"

import type { MainModule, MjData, MjModel } from "@mujoco/mujoco"
import { useCallback, useEffect, useState } from "react"

export type Sim = { model: MjModel; data: MjData }

// Allocate only after mounting. Each experiment owns its mutable model and data,
// even when several lessons reuse the same WebAssembly module.
export function useMjModel(mj: MainModule, xml: string): Sim | null {
  const [current, setCurrent] = useState<
    (Sim & { mj: MainModule; xml: string }) | null
  >(null)
  useEffect(() => {
    const model = mj.MjModel.from_xml_string(xml)
    let data: MjData
    try {
      data = new mj.MjData(model)
    } catch (error) {
      model.delete()
      throw error
    }
    setCurrent({ mj, xml, model, data })
    return () => {
      data.delete()
      model.delete()
    }
  }, [mj, xml])
  return current?.mj === mj && current.xml === xml ? current : null
}

// One frame is one sample of a trajectory, not necessarily a physics step.
export function usePlayback(last: number, secondsPerStep: number) {
  const [position, setPosition] = useState(0)
  const [running, setRunning] = useState(false)
  const step = Math.min(last, position)
  const playing = running && step < last
  const setStep = useCallback(
    (value: number) => {
      setRunning(false)
      setPosition(Math.max(0, Math.min(last, Math.round(value))))
    },
    [last]
  )
  const reset = useCallback(() => {
    setRunning(false)
    setPosition(0)
  }, [])

  useEffect(() => {
    if (!playing) return
    let id: number
    let previous = performance.now()
    const interval = secondsPerStep * 1000
    function tick(now: number) {
      // Preserve fractional frames but skip the interval spent in a hidden tab.
      const frames = Math.floor((now - previous) / interval)
      if (frames > 0) {
        previous += frames * interval
        setPosition((i) => Math.min(last, i + frames))
      }
      id = requestAnimationFrame(tick)
    }
    const pause = () => {
      if (document.hidden) setRunning(false)
    }
    document.addEventListener("visibilitychange", pause)
    id = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(id)
      document.removeEventListener("visibilitychange", pause)
    }
  }, [playing, last, secondsPerStep])

  const controls = (
    <div className="mj-playback">
      <div className="mj-row">
        <button
          type="button"
          className="mj-key"
          disabled={last === 0}
          onClick={() => {
            if (step === last) setPosition(0)
            setRunning(!playing)
          }}
        >
          {playing ? "일시 정지" : step === last ? "다시 재생" : "재생"}
        </button>
        <button
          type="button"
          onClick={() => setStep(step + 1)}
          disabled={step === last || playing}
        >
          한 칸 진행
        </button>
        <button type="button" onClick={reset}>
          처음으로
        </button>
      </div>
      <input
        aria-label="재생 위치"
        type="range"
        min={0}
        max={last}
        value={step}
        disabled={last === 0}
        onChange={(e) => setStep(e.currentTarget.valueAsNumber)}
      />
    </div>
  )
  return { step, playing, reset, setStep, controls }
}
