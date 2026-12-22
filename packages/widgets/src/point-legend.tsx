"use client"

/** The legend of a drawing that shows points: its filled signs are round. */

import type { ComponentProps } from "react"

import { Legend } from "./friction-shared"

export function PointLegend({
  ring = false,
  items,
}: ComponentProps<typeof Legend> & {
  /** Draws the points as open rings. */
  ring?: boolean
}) {
  return (
    <div className={ring ? "ring" : "dot"}>
      <Legend items={items} />
      <style jsx>{`
        div > :global(.legend .fill) {
          width: 0.7rem;
          height: 0.7rem;
          border-radius: 50%;
        }
        .dot > :global(.legend .fill) {
          background: currentColor;
        }
        .ring > :global(.legend .fill) {
          border-width: 2.5px;
          background: transparent;
        }
      `}</style>
    </div>
  )
}
