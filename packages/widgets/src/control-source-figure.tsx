"use client"

import { controlExcerpts } from "./control-source-excerpts"
import { controlDrawings } from "./control-source-drawings"
import { RebuiltFigure } from "./rebuilt-figure"

export type ControlFigureId =
  keyof typeof controlExcerpts | keyof typeof controlDrawings

function isExcerpt(id: ControlFigureId): id is keyof typeof controlExcerpts {
  return Object.hasOwn(controlExcerpts, id)
}

export function ControlSourceFigure({ id }: { id: ControlFigureId }) {
  if (!isExcerpt(id)) {
    const { title, source, note, alt, Diagram } = controlDrawings[id]
    return (
      <RebuiltFigure label={title} title={title} source={source} note={note}>
        <svg
          viewBox="0 0 328 210"
          role="img"
          aria-label={alt}
          fontSize={14}
          fill="currentColor"
          style={{
            width: "100%",
            maxWidth: "31rem",
            display: "block",
            marginInline: "auto",
          }}
        >
          <Diagram />
        </svg>
      </RebuiltFigure>
    )
  }
  const { image, width, height, source, page, label, alt, note } =
    controlExcerpts[id]
  const src = typeof image === "string" ? image : image.src
  return (
    <figure className="control-source" data-control-source={id}>
      <a
        href={src}
        aria-label={label + " 원본 크기로 보기. " + alt}
        style={{ maxWidth: Math.min(640, width / 2) }}
      >
        <img src={src} alt={alt} loading="lazy" width={width} height={height} />
      </a>
      <figcaption>
        {note}
        <small>
          원문 그림 발췌 · {source.title} ·{" "}
          <a href={source.pdf + "#page=" + page}>{label}</a>
          {source.license && (
            <>
              {" "}
              · <a href={source.license.href}>{source.license.name}</a>
            </>
          )}
          {id === "motor" && (
            <>
              {" "}
              ·{" "}
              <a href="https://hades.mech.northwestern.edu/index.php/Modern_Robotics_Errata,_First_Edition_Version_1">
                정오표
              </a>
            </>
          )}{" "}
          · <a href={src}>PNG로 확대</a>
        </small>
      </figcaption>
      <style jsx>{`
        .control-source {
          margin: 1.25rem 0;
          min-width: 0;
        }
        .control-source > a {
          display: block;
          margin-inline: auto;
          cursor: zoom-in;
        }
        img {
          display: block;
          width: 100%;
          height: auto;
          margin: 0;
          background: white;
          filter: brightness(var(--study-paper));
        }
        figcaption {
          margin-top: 0.65rem;
          font-size: 0.925rem;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }
        small {
          display: block;
          margin-top: 0.4rem;
          font-size: 0.825rem;
        }
        small a {
          text-decoration: underline;
        }
      `}</style>
    </figure>
  )
}
