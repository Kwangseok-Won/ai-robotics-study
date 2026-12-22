"use client"

/**
 * The components of Autoware as a map to walk along: pick one to see which topics it reads
 * and sends, follow an input back to the component that makes it, or silence a component
 * and see where its data is missing (autoware-parts.ts).
 */

import { Fragment, useState, type KeyboardEvent } from "react"

import {
  cutOff,
  links,
  order,
  parts,
  sends,
  topics,
  type PartId,
  type Topic,
} from "./autoware-parts"
import { FrictionFigure, Legend, Verdict } from "./friction-shared"

/** Box of every component: x, y and width. All boxes are 42 high. */
const boxes: Record<PartId, [number, number, number]> = {
  sensing: [112, 8, 136],
  localization: [112, 72, 136],
  perception: [112, 136, 136],
  planning: [112, 200, 136],
  control: [112, 264, 136],
  map: [6, 136, 70],
  vehicle: [286, 136, 70],
}

/** Every connection as a line with its arrow at the end: path, tip and direction. */
const wires: Record<string, [string, number, number, number]> = {
  "sensing localization": ["M180 50V66", 180, 71, 90],
  "localization perception": ["M180 114V130", 180, 135, 90],
  "perception planning": ["M180 178V194", 180, 199, 90],
  "planning control": ["M180 242V258", 180, 263, 90],
  "sensing perception": ["M112 29H97V148H106", 111, 148, 0],
  "map localization": ["M41 136V93H106", 111, 93, 0],
  "map perception": ["M76 164H106", 111, 164, 0],
  "map planning": ["M41 178V221H106", 111, 221, 0],
  "localization planning": ["M248 101H262V221H254", 249, 221, 180],
  "localization control": ["M248 86H275V273H254", 249, 273, 180],
  "vehicle sensing": ["M334 136V29H254", 249, 29, 180],
  "vehicle control": ["M308 178V285H254", 249, 285, 180],
  "control vehicle": ["M248 297H334V184", 334, 179, -90],
}

const label = (id: PartId) => `${parts[id].name}(${parts[id].english})`
const list = (ids: readonly PartId[]) =>
  ids.map((id) => parts[id].name).join(", ")

function Diagram({
  chosen,
  silent,
  cut,
  onChoose,
}: {
  chosen: PartId
  silent: PartId | null
  cut: readonly PartId[]
  onChoose: (id: PartId) => void
}) {
  const press = (id: PartId) => (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return
    event.preventDefault()
    onChoose(id)
  }
  // The highlighted lines last, so that they are drawn on top.
  const rank = (link: string) => Number(link.split(" ").includes(chosen))
  return (
    <svg viewBox="0 0 362 314" role="group" aria-label="Autoware의 구성 요소">
      {[...links]
        .sort((a, b) => rank(a) - rank(b))
        .map((link) => {
          const [from, to] = link.split(" ")
          const [path, x, y, turn] = wires[link]!
          const state = to === chosen ? "in" : from === chosen ? "out" : ""
          const dead =
            silent !== null &&
            (from === silent ||
              (from !== "vehicle" && cut.includes(from as PartId)))
          return (
            <g key={link} className={`wire ${state} ${dead ? "dead" : ""}`}>
              <path d={path} />
              <polygon
                points="0,0 -8,-4.5 -8,4.5"
                transform={`translate(${x} ${y}) rotate(${turn})`}
              />
            </g>
          )
        })}
      {order.map((id) => {
        const [x, y, width] = boxes[id]
        const narrow = width < 100
        const state =
          id === silent ? "silent" : cut.includes(id) ? "missing" : ""
        const note =
          id === silent ? "꺼짐" : cut.includes(id) ? "입력 끊김" : ""
        return (
          <g
            key={id}
            className={`box ${state}`}
            role="button"
            tabIndex={0}
            aria-pressed={id === chosen}
            aria-label={`${label(id)}${note && `, ${note}`}`}
            onClick={() => onChoose(id)}
            onKeyDown={press(id)}
          >
            <rect x={x} y={y} width={width} height="42" rx="7" />
            <text
              className="name"
              x={x + width / 2}
              y={y + 18}
              textAnchor="middle"
            >
              {narrow && id === "vehicle" ? "차량" : parts[id].name}
            </text>
            <text
              className="sub"
              x={x + width / 2}
              y={y + 34}
              textAnchor="middle"
            >
              {note || (id === "vehicle" ? "Vehicle" : parts[id].english)}
            </text>
          </g>
        )
      })}
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          max-width: 28rem;
          margin: 0 auto;
        }
        .wire path {
          fill: none;
          stroke: var(--fr-faint);
          stroke-width: 1.5px;
        }
        .wire polygon {
          fill: color-mix(in srgb, currentColor 45%, transparent);
        }
        .in path {
          stroke: var(--fr-cone);
          stroke-width: 3px;
        }
        .in polygon {
          fill: var(--fr-cone);
        }
        .out path {
          stroke: var(--fr-tangent);
          stroke-width: 3px;
        }
        .out polygon {
          fill: var(--fr-tangent);
        }
        .dead path {
          stroke-dasharray: 3 4;
        }
        .box {
          cursor: pointer;
          outline: none;
        }
        .box rect {
          fill: color-mix(in srgb, currentColor 6%, var(--fr-gap));
          stroke: var(--fr-muted);
        }
        .box[aria-pressed="true"] rect {
          fill: color-mix(in srgb, var(--fr-accent) 20%, var(--fr-gap));
          stroke: var(--fr-accent);
          stroke-width: 2.5px;
        }
        .box:focus-visible rect {
          stroke: var(--fr-accent);
          stroke-width: 4px;
        }
        .silent rect,
        .missing rect {
          stroke: var(--fr-slip);
          stroke-dasharray: 5 4;
        }
        text {
          fill: currentColor;
          font-size: 14px;
          pointer-events: none;
        }
        .name {
          font-weight: 700;
        }
        .sub {
          fill: var(--fr-muted);
          font-size: 11.5px;
        }
        .silent .sub,
        .missing .sub {
          fill: var(--fr-slip);
          font-weight: 700;
        }
      `}</style>
    </svg>
  )
}

function Rows({
  heading,
  names,
  tone,
  onFollow,
}: {
  heading: string
  names: readonly Topic[]
  tone: "in" | "out"
  /** Makes each row a button that goes to the component behind the topic. */
  onFollow?: (id: PartId) => void
}) {
  return (
    <div className={tone}>
      <div className="heading">{heading}</div>
      {names.length === 0 && <p>지도 파일을 읽습니다. 받는 토픽은 없습니다.</p>}
      <ul>
        {names.map((name) => {
          const { from, what } = topics[name]
          return (
            <li key={name}>
              {onFollow ? (
                <button type="button" onClick={() => onFollow(from)}>
                  {parts[from].name}
                </button>
              ) : null}
              <span>
                {what}
                <code>
                  {name.split(/(?<=[/_])/).map((part, i) => (
                    <Fragment key={i}>
                      {part}
                      <wbr />
                    </Fragment>
                  ))}
                </code>
              </span>
            </li>
          )
        })}
      </ul>
      <style jsx>{`
        .heading {
          margin: 0.65rem 0 0.2rem;
          padding-left: 0.5rem;
          border-left: 4px solid var(--fr-cone);
          font-weight: 600;
        }
        .out .heading {
          border-left-color: var(--fr-tangent);
        }
        p {
          margin: 0.2rem 0;
        }
        ul {
          margin: 0;
          padding: 0;
          list-style: none;
        }
        li {
          display: flex;
          gap: 0.5rem;
          align-items: flex-start;
          margin: 0;
          padding: 0.22rem 0;
        }
        button {
          flex: none;
          min-width: 5.2rem;
          padding: 0.15rem 0.45rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 0.85rem;
          cursor: pointer;
        }
        code {
          display: block;
          padding: 0;
          border: 0;
          background: none;
          color: var(--fr-muted);
          font-size: 0.75rem;
          line-height: 1.35;
          white-space: normal;
          overflow-wrap: anywhere;
        }
      `}</style>
    </div>
  )
}

export function AutowareMap() {
  const [chosen, setChosen] = useState<PartId>("control")
  const [silent, setSilent] = useState<PartId | null>(null)
  const cut = silent ? cutOff(silent) : []
  const verdict = !silent
    ? "모든 부분이 데이터를 주고받습니다."
    : silent === "control"
      ? "제어를 껐습니다. 차에 앞바퀴 각도를 보내 주는 곳이 없습니다."
      : `${parts[silent].name} 쪽을 껐습니다. ${list(cut)} 쪽으로 가던 입력이 끊깁니다.`

  return (
    <FrictionFigure label="Autoware의 구성 요소와 토픽">
      <div className="layout">
        <div>
          <Diagram
            chosen={chosen}
            silent={silent}
            cut={cut}
            onChoose={setChosen}
          />
          <Legend
            items={[
              { tone: "cone", label: "받는 데이터", shape: "line" },
              { tone: "tangent", label: "내보내는 데이터", shape: "line" },
            ]}
          />
        </div>
        <div className="panel">
          <div className="part">
            <strong>{label(chosen)}</strong>
            <button
              type="button"
              aria-pressed={silent === chosen}
              onClick={() => setSilent(silent === chosen ? null : chosen)}
            >
              {silent === chosen ? "다시 켜기" : "끄기"}
            </button>
          </div>
          <p>{parts[chosen].job}</p>
          <Rows
            heading="받는 데이터"
            names={parts[chosen].reads}
            tone="in"
            onFollow={setChosen}
          />
          <Rows heading="내보내는 데이터" names={sends(chosen)} tone="out" />
          <p>
            <a
              href={`https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/${parts[chosen].page}/`}
            >
              Autoware 문서의 전체 입력과 출력 (영어)
            </a>
          </p>
        </div>
      </div>
      <Verdict tone={silent ? "slip" : "stick"}>{verdict}</Verdict>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .part {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
        }
        .part button {
          padding: 0.25rem 0.8rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        .part button[aria-pressed="true"] {
          border-color: var(--fr-slip);
          background: color-mix(in srgb, var(--fr-slip) 12%, transparent);
        }
        p {
          margin: 0.35rem 0;
        }
        a {
          color: var(--fr-accent);
          text-decoration: underline;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
            align-items: start;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
