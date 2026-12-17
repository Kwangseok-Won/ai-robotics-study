"use client"

import { Component, lazy, Suspense, useState, type ReactNode } from "react"
import {
  figures,
  type FigureEntry,
  type FigureNumber,
} from "./textbook-figures"

const SpaceView = lazy(() => import("./figure-space"))

class ModelFallback extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <p role="status">
        3D 모형을 불러오지 못했습니다. 위 그림으로 확인하세요.
      </p>
    ) : (
      this.props.children
    )
  }
}

function ModelToggle({
  number,
}: {
  number: "table-2.2" | "columbia-4.2" | "mit-39.5"
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="model">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "3D 닫기" : "3D로 살펴보기"}
      </button>
      {open && (
        <ModelFallback>
          <Suspense
            fallback={<p role="status">3D 모형을 불러오고 있습니다.</p>}
          >
            <SpaceView number={number} />
          </Suspense>
        </ModelFallback>
      )}
      <style jsx>{`
        .model {
          max-width: 38rem;
          margin-top: 0.5rem;
        }
        button {
          border: 1px solid currentColor;
          border-radius: 0.5rem;
          padding: 0.5rem 0.875rem;
          font: inherit;
          font-size: 0.95rem;
          font-weight: 600;
          background: transparent;
          color: inherit;
          cursor: pointer;
        }
        button:hover,
        button[aria-expanded="true"] {
          color: white;
          background: #195db2;
          border-color: #195db2;
        }
      `}</style>
    </div>
  )
}

function Illustration({ number }: { number: FigureNumber }) {
  const item: FigureEntry = figures[number]
  const { authors, title, publication, label, href, license, note, panels } =
    item
  const wide =
    item.illustration ||
    panels.length > 1 ||
    panels[0]!.width > panels[0]!.height * 1.5
  return (
    <figure data-figure={number} className="illustration">
      <div className={wide ? "panels wide" : "panels"}>
        {panels.map(({ image, width, height, alt }, index) => (
          <img
            tabIndex={0}
            key={index}
            src={typeof image === "string" ? image : image.src}
            width={width}
            height={height}
            alt={alt}
            loading="lazy"
          />
        ))}
      </div>
      {(number === "table-2.2" ||
        number === "columbia-4.2" ||
        number === "mit-39.5") && <ModelToggle number={number} />}
      <figcaption>
        {item.illustration && <strong>수업용으로 다시 그린 그림 · </strong>}
        {authors}, <cite>{title}</cite> ({publication}).{" "}
        <a href={href}>{label}</a>
        {license && (
          <>
            {" "}
            · <a href={license.href}>{license.name}</a>
          </>
        )}
        {note && <>. {note}</>}
      </figcaption>
      <style jsx>{`
        .illustration {
          min-width: 0;
          margin: 1.25rem 0;
        }
        .panels {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 15rem), 1fr)
          );
          gap: 0.75rem;
          align-items: end;
          max-width: 27rem;
        }
        .wide {
          max-width: 38rem;
        }
        [data-figure="10.10(a)"] .panels {
          max-width: 10rem;
        }
        [data-figure="10.10(b)"] .panels {
          max-width: 12rem;
        }
        .panels img {
          display: block;
          width: 100%;
          height: auto;
          margin: 0;
          background: white;
        }
        figcaption {
          font-size: 0.875rem;
          line-height: 1.55;
          margin-top: 0.5rem;
          overflow-wrap: anywhere;
        }
      `}</style>
    </figure>
  )
}

export function TextbookFigure(
  props: { number: FigureNumber } | { collection: string }
) {
  if ("number" in props) return <Illustration number={props.number} />
  return (
    <div className="collection">
      {props.collection.split(" ").map((key) => {
        if (!Object.hasOwn(figures, key))
          throw new Error(`Unknown figure: ${key}`)
        return <Illustration key={key} number={key as FigureNumber} />
      })}
      <style jsx>{`
        .collection {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 16rem), 1fr)
          );
          column-gap: 1.5rem;
        }
      `}</style>
    </div>
  )
}
