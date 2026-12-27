"use client"

import type { ReactNode } from "react"
import type { CameraAction } from "./camera-key"
export type { CameraAction } from "./camera-key"

const directions = [
  ["left", "왼쪽으로", "←"],
  ["right", "오른쪽으로", "→"],
  ["up", "위로", "↑"],
  ["down", "아래로", "↓"],
] as const

export function CameraToolbar({
  onAction,
  focusLabel,
  children,
  resetLabel = "시점 복원",
}: {
  onAction: (action: CameraAction) => void
  focusLabel?: string
  children?: ReactNode
  resetLabel?: string
}) {
  return (
    <div
      className="camera"
      data-camera-toolbar=""
      role="group"
      aria-label="3D 시점 조절"
    >
      <div className="camera-row">
        <div className="camera-zoom">
          <button
            type="button"
            data-camera-action="in"
            onClick={() => onAction("in")}
          >
            <b aria-hidden="true">+</b> 확대
          </button>
          <button
            type="button"
            data-camera-action="out"
            onClick={() => onAction("out")}
          >
            <b aria-hidden="true">−</b> 축소
          </button>
        </div>
        <div className="camera-arrows" role="group" aria-label="회전 중심 이동">
          <span>회전 중심 이동</span>
          <div className="camera-keys">
            {directions.map(([action, label, symbol]) => (
              <button
                key={action}
                type="button"
                data-camera-action={action}
                aria-label={`회전 중심을 ${label} 이동`}
                title={`회전 중심을 ${label} 이동`}
                onClick={() => onAction(action)}
              >
                {symbol}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="camera-row">
        {focusLabel && (
          <button
            type="button"
            data-camera-action="focus"
            onClick={() => onAction("focus")}
          >
            {focusLabel}
          </button>
        )}
        <button
          type="button"
          data-camera=""
          data-camera-action="reset"
          onClick={() => onAction("reset")}
        >
          {resetLabel}
        </button>
        {children}
      </div>
      <style jsx>{`
        .camera {
          margin: 0.6rem 0;
          display: grid;
          min-width: 0;
          width: 100%;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.38rem;
          font-size: 0.875rem;
          line-height: 1.3;
        }
        .camera-row,
        .camera-zoom,
        .camera-arrows,
        .camera-keys {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.32rem;
        }
        .camera-zoom,
        .camera-arrows,
        .camera-keys {
          column-gap: 0.25rem;
        }
        .camera-arrows span {
          margin-inline: 0.3rem;
          font-weight: 600;
        }
        .camera button {
          background: var(--button-bg, var(--study-bg));
          color: var(--study-ink);
          font: inherit;
          font-weight: 600;
          min-width: 44px;
          min-height: 44px;
          padding: 0.35rem 0.6rem;
          border: 1px solid var(--panel-border, var(--study-line));
          border-radius: 0.5rem;
          cursor: pointer;
          touch-action: manipulation;
        }
        .camera-arrows button,
        b {
          font-size: 1.1rem;
        }
        .camera button:hover {
          background: color-mix(in srgb, currentColor 9%, transparent);
        }
        .camera button:active {
          background: color-mix(in srgb, currentColor 18%, transparent);
        }
        .camera button:focus-visible {
          outline: 2px solid currentColor;
          outline-offset: 2px;
        }
      `}</style>
    </div>
  )
}
