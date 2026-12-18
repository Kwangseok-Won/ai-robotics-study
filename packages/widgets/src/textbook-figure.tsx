"use client"

import { lazy } from "react"
import { ModelToggle } from "./model-toggle"
import {
  figures,
  type FigureEntry,
  type FigureNumber,
} from "./textbook-figures"

const SpaceView = lazy(() => import("./figure-space"))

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
        number === "mit-39.5") && (
        <ModelToggle>
          <SpaceView number={number} />
        </ModelToggle>
      )}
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
