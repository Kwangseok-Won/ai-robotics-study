"use client"

import { lazy, useEffect, useMemo, useRef, useState } from "react"
import { themeIllustration } from "./illustration-palette"
import { useScenePalette } from "./use-scene-palette"
import { ModelToggle } from "./model-toggle"
import {
  figures,
  type FigureEntry,
  type FigureNumber,
} from "./textbook-figures"

const SpaceView = lazy(() => import("./figure-space"))

// SVG files loaded as <img> do not inherit page styles. Keep the static URL
// for SSR and native lazy loading, then colour the loaded drawing as an image.
// Its markup is never inserted into the page. This also preserves the preview.
function Drawing({
  src,
  width,
  height,
  alt,
}: {
  src: string
  width: number
  height: number
  alt: string
}) {
  const img = useRef<HTMLImageElement>(null)
  const [source, setSource] = useState("")
  const palette = useScenePalette()
  useEffect(() => {
    const el = img.current
    if (!el) return
    const controller = new AbortController()
    const read = async () => {
      try {
        const response = await fetch(src, { signal: controller.signal })
        if (!response.ok) return
        const svg = await response.text()
        if (!controller.signal.aborted && /^\s*<svg\b/.test(svg)) setSource(svg)
      } catch {
        // Keep the original if offline or if navigation cancels the request.
      }
    }
    if (el.complete) void read()
    else el.addEventListener("load", read, { once: true })
    return () => {
      el.removeEventListener("load", read)
      controller.abort()
    }
  }, [src])
  const url = useMemo(
    () =>
      source
        ? "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(themeIllustration(source, palette))
        : src,
    [source, palette, src]
  )
  return (
    <img
      ref={img}
      src={url}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      tabIndex={0}
      data-drawing=""
    />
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
        {panels.map(({ image, width, height, alt }, index) => {
          const src = typeof image === "string" ? image : image.src
          return item.illustration || number === "wiki-polar" ? (
            <Drawing
              key={src}
              src={src}
              width={width}
              height={height}
              alt={alt}
            />
          ) : (
            <img
              tabIndex={0}
              key={index}
              src={src}
              width={width}
              height={height}
              alt={alt}
              loading="lazy"
            />
          )
        })}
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
        .panels :global(img) {
          display: block;
          width: 100%;
          height: auto;
          margin: 0;
          background: var(--study-bg);
        }
        .panels img {
          background: white;
          filter: brightness(var(--study-paper));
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
