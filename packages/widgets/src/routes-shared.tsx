"use client"

/** Parts that the widgets of the lesson on robot routes share. */

import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type SVGProps,
} from "react"

export type XY = readonly [number, number]

/** Makes a shape of a drawing work like a button: tap, Enter and Space. */
export const asButton = (press: () => void): SVGProps<SVGGElement> => ({
  role: "button",
  tabIndex: 0,
  onClick: press,
  onKeyDown: (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return
    event.preventDefault()
    press()
  },
})

/** Buttons that act on the drawing, such as undo and restart. */
export function Actions({
  items,
}: {
  items: readonly {
    label: ReactNode
    onClick: () => void
    disabled?: boolean
    main?: boolean
  }[]
}) {
  return (
    <div className="actions">
      {items.map(({ label, onClick, disabled, main }, i) => (
        <button
          key={i}
          type="button"
          className={main ? "main" : undefined}
          disabled={disabled}
          onClick={onClick}
        >
          {label}
        </button>
      ))}
      <style jsx>{`
        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          margin: 0.6rem 0;
        }
        button {
          flex: 1 1 auto;
          min-height: 2.75rem;
          padding: 0 0.6rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        .main {
          border-color: var(--fr-accent);
          background: color-mix(in srgb, var(--fr-accent) 16%, transparent);
          font-weight: 600;
        }
        button:disabled {
          opacity: 0.5;
          cursor: default;
        }
      `}</style>
    </div>
  )
}

/**
 * The robot. When `trip` changes it drives along these points once; without a trip it
 * stands at `at`.
 */
export function Robot({
  at,
  trip,
  scale = 1,
}: {
  at: XY
  trip?: readonly XY[]
  scale?: number
}) {
  const robot = useRef<SVGGElement>(null)
  const way = trip?.map(([x, y]) => `translate(${x}px, ${y}px)`).join(";")
  useEffect(() => {
    if (!way || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const drive = robot.current?.animate(
      { transform: way.split(";") },
      { duration: 200 + 100 * way.split(";").length, easing: "ease-in-out" }
    )
    return () => drive?.cancel()
  }, [way])
  return (
    <g ref={robot} transform={`translate(${at[0]} ${at[1]})`}>
      <g transform={`scale(${scale})`}>
        <path className="mast" d="M0 -9V-14" />
        <circle className="mast" cy="-15" r="2" />
        <rect x="-13" y="-10" width="26" height="20" rx="6" />
        <circle className="eye" cx="-5" cy="-1" r="3" />
        <circle className="eye" cx="5" cy="-1" r="3" />
      </g>
      <style jsx>{`
        g {
          pointer-events: none;
        }
        rect {
          fill: var(--fr-accent);
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .mast {
          fill: var(--fr-accent);
          stroke: var(--fr-accent);
          stroke-width: 2px;
        }
        .eye {
          fill: var(--fr-gap);
        }
      `}</style>
    </g>
  )
}
