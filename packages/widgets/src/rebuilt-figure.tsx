"use client"

/**
 * Frame of a figure that a lesson rebuilds because the original may not be copied:
 * the picture is computed from the definitions, equations and numbers in the source's
 * text, never traced. The caption links the source and says which values are ours.
 *
 * The frame sets the --fr-* colours, so the controls and read-outs of friction-shared
 * (RangeField, RadioChoices, Choices, Verdict, Facts, Legend) work inside it.
 */
import type { ReactNode } from "react"

import { FrictionFigure } from "./friction-shared"

export function RebuiltFigure({
  label,
  title,
  source,
  note,
  children,
}: {
  /** Accessible name of the figure. */
  label: string
  title: ReactNode
  /** Where the original is: name and page, and a link to that page. */
  source: { name: string; href: string }
  /** Which values the lesson chose, as a full sentence. */
  note?: ReactNode
  children: ReactNode
}) {
  return (
    <FrictionFigure label={label}>
      <div className="title">{title}</div>
      {children}
      <figcaption>
        <strong>수업용으로 다시 그린 그림 · </strong>
        <a href={source.href}>{source.name}</a>
        {note && <>. {note}</>}
      </figcaption>
      <style jsx>{`
        .title {
          font-weight: 600;
          font-size: 0.95rem;
          margin-bottom: 0.75rem;
        }
        figcaption {
          margin-top: 0.9rem;
          font-size: 0.85rem;
          line-height: 1.55;
          color: var(--fr-muted);
        }
        figcaption a {
          text-decoration: underline;
        }
      `}</style>
    </FrictionFigure>
  )
}
