"use client"

/**
 * Lesson 4, how much shift each grade of IoU allows. Lecture 12 of Illinois CS 444 names
 * the grades on slides 8 to 10 with two boxes on a photo. The slides may not be copied, so
 * this figure uses two unit squares: a true box and a predicted box that the learner moves.
 * The vertical guides show where the predicted right edge loses each grade.
 *
 * The overlap is iou-shift.ts, tested against Octave. The two boxes have the colours and
 * outlines of the lesson's next diagram, mit-50.18.
 */

import { useId, useState } from "react"

import {
  IOU_GRADES,
  IOU_LIMITS,
  IOU_START,
  gradeOf,
  shiftAt,
  shiftedOverlap,
  type IouGrade,
  type Overlap,
} from "@workspace/kinematics/iou-shift"

import { RangeField, Verdict, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgLine, svgNum, svgViewBox } from "./svg-number"

/** The areas have at most four decimals, because both shifts move in steps of 0.01. */
const area = (value: number) => String(Number(fmt(value, 4)))

/** The shift at which each grade is lost, at the current vertical shift. */
interface Limit {
  grade: IouGrade
  shift: number | null
}

/* ---------------------------------- Drawing ---------------------------------- */

/** SVG units: about one CSS pixel when the drawing is 326 px wide. */
const SIDE = 180
const LEFT = 12
const TOP = 62
const ROW = 17
const WIDTH = 334
const HEIGHT = TOP + SIDE * (1 + IOU_LIMITS.dy.max) + 22
const FONT = 12.8

function Boxes({
  dx,
  dy,
  overlap,
  limits,
  label,
}: {
  dx: number
  dy: number
  overlap: Overlap
  limits: readonly Limit[]
  label: string
}) {
  const x = (value: number) => LEFT + SIDE * value
  const y = (value: number) => TOP + SIDE * value
  const box = (left: number, top: number, right: number, bottom: number) => ({
    x: svgNum(x(left)),
    y: svgNum(y(top)),
    width: svgNum(SIDE * (right - left)),
    height: svgNum(SIDE * (bottom - top)),
  })
  const truth = box(0, 0, 1, 1)
  const predicted = box(dx, dy, 1 + dx, 1 + dy)
  const center = [x((1 + dx) / 2), y((1 + dy) / 2)] as const
  return (
    <svg
      className="boxes"
      viewBox={svgViewBox(0, 0, WIDTH, HEIGHT)}
      role="img"
      aria-label={label}
      fontSize={FONT}
    >
      <rect className="truth fill" {...truth} />
      <rect className="predicted fill" {...predicted} />
      <rect className="both" {...box(dx, dy, 1, 1)} />
      <rect className="truth edge" {...truth} />
      <rect className="predicted edge" {...predicted} />
      {limits.map(({ grade, shift }, i) => {
        if (shift === null) return null
        const guide = x(1 + shift)
        const row = 14 + ROW * i
        return (
          <g key={grade.name}>
            <line
              className="guide"
              {...svgLine([guide, row - 10], [guide, y(1 + dy)])}
            />
            <text x={svgNum(guide + 5)} y={row}>
              {grade.above} {grade.name}
            </text>
          </g>
        )
      })}
      <text x={LEFT} y={TOP - 7}>
        정답
      </text>
      <text x={svgNum(x(1 + dx))} y={svgNum(y(1 + dy) + 16)} textAnchor="end">
        예측
      </text>
      <text x={svgNum(center[0])} y={svgNum(center[1] - 4)} textAnchor="middle">
        겹친 넓이
      </text>
      <text
        x={svgNum(center[0])}
        y={svgNum(center[1] + 13)}
        textAnchor="middle"
      >
        {area(overlap.intersection)}
      </text>
      <style jsx>{`
        .boxes {
          display: block;
          width: 100%;
          height: auto;
          max-width: 27rem;
          margin: 0 auto;
        }
        .truth {
          --tone: var(--iou-truth);
        }
        .predicted {
          --tone: var(--iou-predicted);
        }
        .fill {
          fill: var(--tone);
          fill-opacity: 0.12;
        }
        .both {
          fill: var(--iou-both);
          fill-opacity: 0.32;
        }
        .edge {
          fill: none;
          stroke: var(--tone);
          stroke-width: 2.5px;
        }
        .predicted.edge {
          stroke-dasharray: 7 4;
        }
        .guide {
          stroke: currentColor;
          stroke-width: 1.25px;
          stroke-dasharray: 1.5 3.5;
          stroke-linecap: round;
        }
        text {
          fill: currentColor;
          font-variant-numeric: tabular-nums;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
      `}</style>
    </svg>
  )
}

/* ----------------------------------- Table ----------------------------------- */

function GradeTable({
  limits,
  current,
}: {
  limits: readonly Limit[]
  current: IouGrade | null
}) {
  return (
    <table className="grades">
      <thead>
        <tr>
          <th scope="col">등급</th>
          <th scope="col">기준</th>
          <th scope="col">기준에 닿는 d</th>
        </tr>
      </thead>
      <tbody>
        {limits.map(({ grade, shift }) => (
          <tr
            key={grade.name}
            className={grade === current ? "now" : undefined}
          >
            <th scope="row">{grade.name}</th>
            <td>{grade.above}</td>
            <td>{shift === null ? "없음" : fmt(shift, 3)}</td>
          </tr>
        ))}
      </tbody>
      <style jsx>{`
        .grades {
          display: table;
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
        }
        /* The class comes first to outrank the table styles of both sites. */
        .grades thead,
        .grades tr,
        .grades th,
        .grades td {
          border: 0;
          background: none;
        }
        .grades th,
        .grades td {
          padding: 0.2rem 0.4rem;
          text-align: right;
        }
        .grades th:first-child {
          text-align: left;
        }
        .grades tbody th {
          font-weight: 400;
        }
        .grades thead th {
          border-bottom: 1px solid var(--fr-border);
          color: var(--fr-muted);
          font-size: 0.8rem;
          font-weight: 600;
        }
        .grades .now {
          background: color-mix(in srgb, var(--fr-accent) 14%, transparent);
        }
        .grades .now th,
        .grades .now td {
          font-weight: 700;
        }
      `}</style>
    </table>
  )
}

/* ----------------------------------- Widget ---------------------------------- */

export function IouGrades() {
  const id = useId()
  const [dx, setDx] = useState(IOU_START.dx)
  const [dy, setDy] = useState(IOU_START.dy)
  const overlap = shiftedOverlap(dx, dy)
  const { intersection, union } = overlap
  const iou = fmt(overlap.iou, 3)
  const grade = gradeOf(overlap.iou)
  const limits = IOU_GRADES.map((g) => ({
    grade: g,
    shift: shiftAt(g.above, dy),
  }))

  return (
    <RebuiltFigure
      label="두 box가 어긋난 정도와 IoU의 등급"
      title="얼마나 어긋나면 IoU의 등급이 바뀔까요?"
      source={{
        name: "Illinois CS 444 12강 슬라이드 5~10",
        href: "https://slazebni.cs.illinois.edu/spring26/lec12_detection_intro.pdf#page=5",
      }}
      note={
        <>
          기준 0.5, 0.7, 0.9와 등급의 이름은 슬라이드에서 가져왔습니다.
          슬라이드는 사진 위의 두 box로 보여 주고, 여기서는 한 변이 1인 두
          정사각형으로 계산했습니다.
        </>
      }
    >
      <div className="iou">
        <div className="drawing">
          <Boxes
            dx={dx}
            dy={dy}
            overlap={overlap}
            limits={limits}
            label={`한 변이 1인 정답 box와 예측 box입니다. 예측 box는 오른쪽으로 ${fmt(dx, 2)}, 아래로 ${fmt(dy, 2)}만큼 어긋나 있습니다. 겹친 넓이는 ${area(intersection)}, 합친 넓이는 ${area(union)}, IoU는 ${iou}입니다.`}
          />
        </div>
        <div className="side">
          <div className="controls">
            <RangeField
              id={`${id}-dx`}
              label="오른쪽으로 d"
              value={dx}
              {...IOU_LIMITS.dx}
              display={fmt(dx, 2)}
              onChange={setDx}
            />
            <RangeField
              id={`${id}-dy`}
              label="아래로 e"
              value={dy}
              {...IOU_LIMITS.dy}
              display={fmt(dy, 2)}
              onChange={setDy}
            />
          </div>
          <Verdict
            tone={
              grade === null
                ? "slip"
                : grade.above === 0.9
                  ? "stick"
                  : "neutral"
            }
          >
            IoU = {area(intersection)} / {area(union)} = {iou}
            <br />
            {grade === null
              ? "세 등급에 들지 못합니다."
              : `등급은 ${grade.name}입니다.`}
          </Verdict>
          <GradeTable limits={limits} current={grade} />
        </div>
        <p className="caption">
          세로 점선은 기준에 닿는 자리입니다. 예측 box의 오른쪽 변이 점선을
          넘으면 IoU가 그 기준보다 작아집니다.
        </p>
      </div>
      <style jsx>{`
        .iou {
          --iou-truth: #2563eb;
          --iou-predicted: #ea580c;
          --iou-both: #0d9488;
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas: "drawing" "side" "caption";
          gap: 0.75rem 1.25rem;
        }
        :global(.dark) .iou,
        :global([data-theme="dark"]) .iou {
          --iou-truth: #3b82f6;
        }
        @container (min-width: 640px) {
          .iou {
            grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
            grid-template-areas: "drawing side" "drawing caption";
            grid-template-rows: auto 1fr;
          }
        }
        .drawing {
          grid-area: drawing;
          min-width: 0;
        }
        .side {
          grid-area: side;
          display: grid;
          align-content: start;
          gap: 0.6rem;
          min-width: 0;
          container-type: inline-size;
        }
        .caption {
          grid-area: caption;
          margin: 0;
          font-size: 0.85rem;
          line-height: 1.55;
        }
      `}</style>
    </RebuiltFigure>
  )
}
