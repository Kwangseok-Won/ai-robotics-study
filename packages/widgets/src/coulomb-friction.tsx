"use client"

/**
 * Lesson 7, section "쿨롱 마찰": Coulomb friction of Modern Robotics 12.2.1 (p. 484),
 * f_t <= mu f_n, with a static coefficient mu_s and a kinetic coefficient
 * mu_k <= mu_s. A block of weight W = 10 N rests on a level table and is pulled
 * sideways with the force P, starting from rest. The scene draws the forces on the
 * block at one scale; the graph draws the friction force against P. Every number
 * comes from coulombState in friction.ts; this file draws, places the labels and
 * formats the numbers.
 */

import { useId, useState } from "react"

import { coulombState, type Vec2 } from "@workspace/kinematics"

import {
  Choices,
  Facts,
  FrictionFigure,
  Legend,
  RangeField,
  Verdict,
  arrow,
  fmt,
  fmtN,
  toSvg,
  type Tone,
} from "./friction-shared"
import { svgCircle, svgLine, svgNum, svgViewBox } from "./svg-number"

/** Weight of the block; on a level table the normal force equals it. */
const WEIGHT = 10
/** Largest pull: the end of the slider and of the graph's axes. */
const P_MAX = 12
const START = { p: 3, muS: 0.5, muK: 0.4 }

/** The pulls the lesson quotes: 3 N and 5 N stick, 6 N slides (mu_s 0.5). */
const PULLS = [
  { value: "3", label: "3 N" },
  { value: "5", label: "5 N" },
  { value: "6", label: "6 N" },
] as const

/* ------------------------------ Drawing parts ------------------------------ */

/**
 * Text in a drawing on one or two lines, centred vertically on `at` (SVG
 * coordinates), on a halo in the background colour so that it stays readable where
 * it crosses a line. Text takes no vector-effect, so the halo width is in viewBox
 * units. A tone colours the text, mixed with the text colour for contrast.
 */
function SvgLabel({
  at,
  lines,
  size,
  halo,
  anchor = "middle",
  tone,
  bold = false,
}: {
  at: Vec2
  lines: readonly [string] | readonly [string, string]
  size: number
  halo: number
  anchor?: "start" | "middle" | "end"
  tone?: Tone
  bold?: boolean
}) {
  const x = svgNum(at[0])
  return (
    <text
      className="svg-label"
      x={x}
      y={svgNum(at[1])}
      fontSize={size}
      fontWeight={bold ? 600 : undefined}
      strokeWidth={halo}
      textAnchor={anchor}
      dominantBaseline="central"
      style={
        tone
          ? { fill: `color-mix(in srgb, var(--fr-${tone}) 70%, currentColor)` }
          : undefined
      }
    >
      {lines.length === 1
        ? lines[0]
        : lines.map((line, i) => (
            <tspan key={i} x={x} dy={i === 0 ? "-0.6em" : "1.2em"}>
              {line}
            </tspan>
          ))}
      <style jsx>{`
        .svg-label {
          fill: currentColor;
          paint-order: stroke;
          stroke: var(--fr-gap);
          stroke-linejoin: round;
          pointer-events: none;
        }
      `}</style>
    </text>
  )
}

/** A force arrow from `from` to `to` (model coordinates, y up); none without length. */
function ForceArrow({
  from,
  to,
  tone,
  head,
  dashed = false,
}: {
  from: Vec2
  to: Vec2
  tone: Tone
  head: number
  dashed?: boolean
}) {
  const shape = arrow(toSvg(from), toSvg(to), head)
  if (!shape) return null
  return (
    <g style={{ color: `var(--fr-${tone})` }}>
      <line className={dashed ? "shaft dashed" : "shaft"} {...shape.line} />
      <polygon className="head" points={shape.head} />
      <style jsx>{`
        .shaft {
          stroke: currentColor;
          stroke-width: 3px;
          vector-effect: non-scaling-stroke;
        }
        .dashed {
          stroke-width: 2px;
          stroke-dasharray: 5 4;
        }
        .head {
          fill: currentColor;
        }
      `}</style>
    </g>
  )
}

/* ---------------------------------- Scene ---------------------------------- */

/*
 * The scene in newtons, y up: every arrow is as long as its force (1 unit = 1 N), so
 * that the lengths compare, and the longest pull (12 N) and the largest friction
 * force (10 N) fit on either side of the block. The bottom face of the block lies on
 * the table at y = 0. The drawing is 30.2 units across, about 324 px on a 390 px
 * page (10.7 px per unit): SYMBOL is then 13.4 px, WORD 11.8 px and SCENE_HALO 3 px.
 */
const BLOCK = { left: -3, right: 3, top: 4 }
/** Centre of mass, where the weight acts. */
const CENTER: Vec2 = [0, 2]
/**
 * The normal force stands a little right of the weight so that the two arrows do
 * not overlap.
 */
const NORMAL_X = 1
const SCENE = { left: -13.6, right: 16.6, bottom: -8.7, top: 10.6 }
const SYMBOL = 1.25
const WORD = 1.1
const SCENE_HALO = 0.28
const SCENE_HEAD = 1.2
/** The mark of sliding: above the block, right of the normal force. */
const SLIDE: [Vec2, Vec2] = [
  [2.2, 5.5],
  [6.8, 5.5],
]
/** Strokes under the table surface, one unit apart. */
const HATCH = Array.from({ length: 30 }, (_, i) => SCENE.left + 0.9 + i)
  .map((x) => `M ${svgNum(x)} 0 L ${svgNum(x - 0.7)} 0.7`)
  .join(" ")

function SceneView({
  p,
  friction,
  sticks,
  label,
}: {
  p: number
  friction: number
  sticks: boolean
  label: string
}) {
  return (
    <svg
      className="scene"
      viewBox={svgViewBox(
        SCENE.left,
        -SCENE.top,
        SCENE.right - SCENE.left,
        SCENE.top - SCENE.bottom
      )}
      role="img"
      aria-label={label}
    >
      <line className="table" {...svgLine([SCENE.left, 0], [SCENE.right, 0])} />
      <path className="hatch" d={HATCH} />
      <rect
        className="block"
        x={BLOCK.left}
        y={-BLOCK.top}
        width={BLOCK.right - BLOCK.left}
        height={BLOCK.top}
        rx={0.45}
      />
      <circle className="center" {...svgCircle(toSvg(CENTER), 0.3)} />

      <ForceArrow
        from={CENTER}
        to={[CENTER[0], CENTER[1] - WEIGHT]}
        tone="weight"
        head={SCENE_HEAD}
      />
      <ForceArrow
        from={[NORMAL_X, 0]}
        to={[NORMAL_X, WEIGHT]}
        tone="normal"
        head={SCENE_HEAD}
      />
      {/* Friction acts along the bottom face; its arrow starts at the left end of
          that face, clear of the weight and the normal force. */}
      <ForceArrow
        from={[BLOCK.left, 0]}
        to={[BLOCK.left - friction, 0]}
        tone="tangent"
        head={SCENE_HEAD}
      />
      <ForceArrow
        from={[BLOCK.right, CENTER[1]]}
        to={[BLOCK.right + p, CENTER[1]]}
        tone="force"
        head={SCENE_HEAD}
      />
      {!sticks && (
        <ForceArrow
          from={SLIDE[0]}
          to={SLIDE[1]}
          tone="slip"
          head={SCENE_HEAD}
          dashed
        />
      )}

      <SvgLabel
        at={toSvg([CENTER[0] - 0.6, -5.2])}
        lines={["W"]}
        size={SYMBOL}
        halo={SCENE_HALO}
        anchor="end"
        tone="weight"
        bold
      />
      <SvgLabel
        at={toSvg([NORMAL_X + 0.6, 8.6])}
        lines={["N"]}
        size={SYMBOL}
        halo={SCENE_HALO}
        anchor="start"
        tone="normal"
        bold
      />
      {p > 0 && (
        <SvgLabel
          at={toSvg([BLOCK.right + p + 0.4, CENTER[1]])}
          lines={["P"]}
          size={SYMBOL}
          halo={SCENE_HALO}
          anchor="start"
          tone="force"
          bold
        />
      )}
      {friction > 0 && (
        <SvgLabel
          at={toSvg([BLOCK.left - friction / 2, -1.5])}
          lines={["마찰력"]}
          size={WORD}
          halo={SCENE_HALO}
          tone="tangent"
          bold
        />
      )}
      {!sticks && (
        <SvgLabel
          at={toSvg([(SLIDE[0][0] + SLIDE[1][0]) / 2, 6.75])}
          lines={["미끄러짐"]}
          size={WORD}
          halo={SCENE_HALO}
          tone="slip"
          bold
        />
      )}
      <style jsx>{`
        .scene {
          display: block;
          width: 100%;
          height: auto;
          max-width: 30rem;
          margin: 0 auto;
        }
        .scene line,
        .scene path,
        .scene rect,
        .scene circle {
          vector-effect: non-scaling-stroke;
        }
        .table {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        .hatch {
          fill: none;
          stroke: var(--fr-faint);
          stroke-width: 1px;
        }
        .block {
          fill: var(--fr-body);
          stroke: color-mix(in srgb, currentColor 55%, transparent);
          stroke-width: 1.5px;
        }
        .center {
          fill: currentColor;
        }
      `}</style>
    </svg>
  )
}

/* ---------------------------------- Graph ---------------------------------- */

/*
 * The graph in newtons, y up: the pull P from 0 to 12 across, the friction force F
 * from 0 to 12 up. The drawing is 13.75 units across, about 324 px on a 390 px page
 * (23.6 px per unit): G_FONT is then 12.3 px, G_TICK 11.3 px and G_HALO 3 px.
 */
const G_VIEW = { left: -1.2, right: 12.55, bottom: -2.1, top: 13.3 }
const G_TICKS = [0, 2, 4, 6, 8, 10, 12]
const G_FONT = 0.52
const G_TICK = 0.48
const G_HALO = 0.13
/** Line height of a label. */
const G_LINE = 1.2 * G_FONT
const DOT = 0.26
/**
 * The middle of the P tick labels below the axis and the right end of the F tick
 * labels left of it. At P = 0 the state dot sits on the origin and reaches DOT plus
 * its outline, about 0.3, toward both "0" labels; these keep them clear of it.
 */
const P_TICK_Y = -0.62
const F_TICK_X = -0.42
/** Half the width of the tick at the top of the P − F marker. */
const END_TICK = 0.22
/** Room between a line and its label, and around what a label keeps clear of. */
const G_GAP = 0.14
const G_PAD = 0.12
/**
 * Room between the faint line and its label. The top of the P − F marker lies on that
 * line and its tick reaches END_TICK to the left, so this keeps at least 6 px between
 * tick and label at every slider state.
 */
const NEED_GAP = 0.3
/**
 * Label widths in graph units, for a Korean font with 1 em syllables and 0.33 em
 * spaces, and some room. The one-line label of the dashed line comes first; where it
 * finds no room, its two-line form takes its place.
 */
const LIMIT_LABELS = [
  { lines: ["최대 정지 마찰력"], width: 7.8 * G_FONT },
  { lines: ["최대 정지", "마찰력"], width: 4.5 * G_FONT },
] as const
const NEED_LINES = ["버티는 데", "필요한 마찰력"] as const
const NEED_WIDTH = 6.5 * G_FONT

/** The Coulomb law for the current coefficients and the current state, in newtons. */
interface Law {
  /** mu_s N, where sticking ends. */
  limit: number
  /** mu_k N, the friction force while sliding. */
  kinetic: number
  p: number
  friction: number
  sticks: boolean
}

/** A label's extent in graph units, y up. */
interface Box {
  x0: number
  x1: number
  y0: number
  y1: number
}

type Span = readonly [number, number]

const meets = (a0: number, a1: number, b0: number, b1: number) =>
  a0 < b1 && b0 < a1

/**
 * The leftmost start of a stretch `width` long within [lo, hi] that misses every
 * blocked span, or null.
 */
function freeStart(
  blocked: readonly Span[],
  lo: number,
  hi: number,
  width: number
): number | null {
  let start = lo
  const spans = [...blocked, [hi, Infinity] as const].sort(
    (a, b) => a[0] - b[0]
  )
  for (const [a, b] of spans) {
    if (a - start >= width) return start
    start = Math.max(start, b)
  }
  return null
}

/**
 * The label of the faint line F = P beyond mu_s N: above it and to its left, at the
 * middle of the line, low enough to stay inside the axes.
 */
function needBox(limit: number): Box {
  const m = Math.min((limit + P_MAX) / 2, P_MAX - NEED_GAP - 2 * G_LINE - 0.1)
  return {
    x0: m - NEED_GAP - NEED_WIDTH,
    x1: m - NEED_GAP,
    y0: m + NEED_GAP,
    y1: m + NEED_GAP + 2 * G_LINE,
  }
}

/**
 * The label of the dashed line F = mu_s N: just above the line, else just below it,
 * as far left as it keeps clear of the other lines, the state and the label of the
 * faint line. Returns the left end and the vertical middle of the text.
 */
function limitLabel(law: Law, need: Box) {
  const { limit, kinetic, p, friction, sticks } = law
  const blocked = (y0: number, y1: number): Span[] => {
    // The line F = P, solid up to mu_s N and faint beyond, crosses at x = y.
    const spans: Span[] = [[y0 - G_PAD, y1 + G_PAD]]
    if (meets(kinetic, limit, y0, y1))
      spans.push([limit - G_PAD, limit + G_PAD])
    if (meets(kinetic - 0.1, kinetic + 0.1, y0, y1))
      spans.push([limit - G_PAD, P_MAX])
    if (!sticks && meets(friction, p, y0, y1))
      spans.push([p - END_TICK - G_PAD, p + END_TICK + G_PAD])
    if (meets(friction - DOT, friction + DOT, y0, y1))
      spans.push([p - DOT - G_PAD, p + DOT + G_PAD])
    if (meets(need.y0, need.y1, y0, y1))
      spans.push([need.x0 - G_PAD, need.x1 + G_PAD])
    return spans
  }
  for (const { lines, width } of LIMIT_LABELS) {
    const height = lines.length * G_LINE
    for (const y0 of [limit + G_GAP, limit - G_GAP - height]) {
      if (y0 < 0.1) continue
      const x = freeStart(blocked(y0, y0 + height), 0.2, P_MAX - 0.2, width)
      if (x !== null) return { x, y: y0 + height / 2, lines }
    }
  }
  // Every slider state finds room above or below the line; this only keeps the
  // label inside the axes.
  return {
    x: 0.2,
    y: limit + G_GAP + G_LINE / 2,
    lines: LIMIT_LABELS[0].lines,
  }
}

function GraphView({ law, label }: { law: Law; label: string }) {
  const { limit, kinetic, p, friction, sticks } = law
  const at = (x: number, y: number) => toSvg([x, y])
  const need = needBox(limit)
  const limitText = limitLabel(law, need)
  return (
    <svg
      className="graph"
      viewBox={svgViewBox(
        G_VIEW.left,
        -G_VIEW.top,
        G_VIEW.right - G_VIEW.left,
        G_VIEW.top - G_VIEW.bottom
      )}
      role="img"
      aria-label={label}
    >
      {G_TICKS.map((v) => (
        <g key={v}>
          {v > 0 && (
            <>
              <line className="grid" {...svgLine(at(v, 0), at(v, P_MAX))} />
              <line className="grid" {...svgLine(at(0, v), at(P_MAX, v))} />
            </>
          )}
          <SvgLabel
            at={at(v, P_TICK_Y)}
            lines={[String(v)]}
            size={G_TICK}
            halo={G_HALO}
            tone="muted"
          />
          <SvgLabel
            at={at(F_TICK_X, v)}
            lines={[String(v)]}
            size={G_TICK}
            halo={G_HALO}
            anchor="end"
            tone="muted"
          />
        </g>
      ))}
      <line className="axis" {...svgLine(at(0, 0), at(P_MAX, 0))} />
      <line className="axis" {...svgLine(at(0, 0), at(0, P_MAX))} />

      <line className="need" {...svgLine(at(limit, limit), at(P_MAX, P_MAX))} />
      <line className="limit" {...svgLine(at(0, limit), at(P_MAX, limit))} />
      {kinetic < limit && (
        <line
          className="drop"
          {...svgLine(at(limit, limit), at(limit, kinetic))}
        />
      )}
      <line className="stick" {...svgLine(at(0, 0), at(limit, limit))} />
      <line
        className="slip"
        {...svgLine(at(limit, kinetic), at(P_MAX, kinetic))}
      />
      {!sticks && (
        <g className="gap">
          <line {...svgLine(at(p, friction), at(p, p))} />
          <line {...svgLine(at(p - END_TICK, p), at(p + END_TICK, p))} />
        </g>
      )}
      <circle
        className={sticks ? "dot stick-dot" : "dot slip-dot"}
        {...svgCircle(at(p, friction), DOT)}
      />

      <SvgLabel
        at={at(need.x1, (need.y0 + need.y1) / 2)}
        lines={NEED_LINES}
        size={G_FONT}
        halo={G_HALO}
        anchor="end"
        bold
      />
      <SvgLabel
        at={at(limitText.x, limitText.y)}
        lines={limitText.lines}
        size={G_FONT}
        halo={G_HALO}
        anchor="start"
        bold
      />
      <SvgLabel
        at={at(P_MAX / 2, -1.55)}
        lines={["당기는 힘 P (N)"]}
        size={G_FONT}
        halo={G_HALO}
      />
      <SvgLabel
        at={at(-1.1, 12.75)}
        lines={["마찰력 (N)"]}
        size={G_FONT}
        halo={G_HALO}
        anchor="start"
      />
      <style jsx>{`
        .graph {
          display: block;
          width: 100%;
          height: auto;
          max-width: 24rem;
          margin: 0 auto;
        }
        .graph line,
        .graph circle {
          vector-effect: non-scaling-stroke;
        }
        .grid {
          stroke: var(--fr-border);
          stroke-width: 1px;
        }
        .axis {
          stroke: var(--fr-muted);
          stroke-width: 1.25px;
        }
        .need {
          stroke: var(--fr-faint);
          stroke-width: 1.5px;
          stroke-dasharray: 3 3;
        }
        .limit {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
          stroke-dasharray: 6 4;
        }
        .drop {
          stroke: var(--fr-slip);
          stroke-width: 2px;
          stroke-dasharray: 1 4;
          stroke-linecap: round;
        }
        .stick {
          stroke: var(--fr-stick);
          stroke-width: 3px;
          stroke-linecap: round;
        }
        .slip {
          stroke: var(--fr-slip);
          stroke-width: 3px;
          stroke-linecap: round;
        }
        .gap line {
          stroke: var(--fr-force);
          stroke-width: 2.5px;
        }
        .dot {
          stroke: var(--fr-gap);
          stroke-width: 2px;
        }
        .stick-dot {
          fill: var(--fr-stick);
        }
        .slip-dot {
          fill: var(--fr-slip);
        }
      `}</style>
    </svg>
  )
}

/* --------------------------------- Widget --------------------------------- */

export function CoulombFriction() {
  const id = useId()
  const [p, setP] = useState(START.p)
  const [mu, setMu] = useState({ s: START.muS, k: START.muK })

  const { limit, sticks, friction, net } = coulombState(WEIGHT, p, mu.s, mu.k)
  // P_MAX lies above every mu_s N (mu_s <= 1), so the right end of the graph always
  // slides: its friction force is mu_k N.
  const kinetic = coulombState(WEIGHT, P_MAX, mu.s, mu.k).friction
  const pull = PULLS.find((o) => Number(o.value) === p)?.value ?? null

  return (
    <FrictionFigure label="쿨롱 마찰 실습: 당기는 힘과 마찰력">
      {/* Non-breaking spaces keep a short formula or a number with its unit on
          one line. */}
      <figcaption className="intro">
        무게 W&nbsp;=&nbsp;10&nbsp;N인 블록이 수평인 책상 위에 멈춰 있습니다.
        블록을 오른쪽으로 당기는 힘 P를 0부터 키웁니다. 책상이 떠받치는
        법선력(normal force) N은 W와 같은 10&nbsp;N입니다. 숫자 뒤의 N은 힘의
        단위 뉴턴(newton)입니다. 쿨롱 마찰(Coulomb friction)에서 마찰력(friction
        force) F는 P가 최대 정지 마찰력 μ<sub>s</sub>N 이하인 동안 P와 같은
        크기로 버팁니다. 이 상태가 고착(stick)입니다. P가 μ<sub>s</sub>N을
        넘으면 미끄러짐(slip)이 시작되고, F는 미끄러지는 속도와 상관없이 μ
        <sub>k</sub>
        N입니다. μ<sub>s</sub>는 정지 마찰 계수(static friction coefficient), μ
        <sub>k</sub>는 운동 마찰 계수(kinetic friction coefficient)입니다. N과
        F는 교재 12.2.1절(484쪽)의 법선력 f<sub>n</sub>과 접선력(tangential
        force) f<sub>t</sub>입니다.
      </figcaption>
      <div className="layout">
        <div className="panel scene-panel">
          <div className="title">옆에서 본 블록과 힘</div>
          <SceneView
            p={p}
            friction={friction}
            sticks={sticks}
            label={`책상 위 블록에 작용하는 힘을 옆에서 본 그림. 무게 W와 법선력 N은 ${fmt(WEIGHT, 0)} N, 당기는 힘 P는 ${fmt(p, 1)} N, 마찰력은 ${fmt(friction, 2)} N입니다. ${sticks ? "블록은 고착 상태로 멈춰 있습니다." : "블록이 오른쪽으로 미끄러집니다."}`}
          />
          <Legend
            items={[
              { tone: "weight", shape: "line", label: "W 무게" },
              { tone: "normal", shape: "line", label: "N 법선력" },
              { tone: "force", shape: "line", label: "P 당기는 힘" },
              { tone: "tangent", shape: "line", label: "마찰력 F" },
            ]}
          />
          <p className="hint">
            힘의 화살표는 모두 같은 척도로 그렸습니다. 길이로 크기를 비교할 수
            있습니다. 점은 무게중심입니다. N과 마찰력은 바닥면 전체에 퍼져
            작용하는 힘을 화살표 하나로 나타냅니다. N은 W와 겹치지 않도록 조금
            오른쪽에 그렸습니다.
          </p>
        </div>

        <div className="controls-box">
          <fieldset className="controls">
            <legend>힘과 마찰 계수</legend>
            <RangeField
              id={`${id}-p`}
              label="당기는 힘 P"
              value={p}
              min={0}
              max={P_MAX}
              step={0.1}
              display={`${fmt(p, 1)} N`}
              onChange={setP}
            />
            <Choices
              label="당기는 힘"
              value={pull}
              options={PULLS}
              onChange={(v) => setP(Number(v))}
            />
            <RangeField
              id={`${id}-mus`}
              label={
                <>
                  정지 마찰 계수 μ<sub>s</sub>
                </>
              }
              value={mu.s}
              min={0.1}
              max={1}
              step={0.05}
              display={fmt(mu.s, 2)}
              onChange={(s) => setMu((m) => ({ s, k: Math.min(m.k, s) }))}
            />
            <RangeField
              id={`${id}-muk`}
              label={
                <>
                  운동 마찰 계수 μ<sub>k</sub>
                </>
              }
              value={mu.k}
              min={0.05}
              max={1}
              step={0.05}
              display={fmt(mu.k, 2)}
              onChange={(k) => setMu((m) => ({ s: m.s, k: Math.min(k, m.s) }))}
            />
            <p className="hint">
              교재의 조건 μ<sub>s</sub>&nbsp;≥&nbsp;μ<sub>k</sub>를 지킵니다.
            </p>
          </fieldset>
        </div>

        <div className="readout" aria-live="polite">
          <Verdict tone={sticks ? "stick" : "slip"}>
            {sticks ? (
              <>
                고착(stick): 마찰력이 당기는 힘과 같은 크기로 버팁니다. 블록은
                움직이지 않습니다.
              </>
            ) : kinetic < limit ? (
              <>
                미끄러짐(slip): 당기는 힘이 최대 정지 마찰력 μ<sub>s</sub>N을
                넘었습니다. 마찰력은 μ<sub>k</sub>N으로 줄어듭니다.
              </>
            ) : (
              <>
                미끄러짐(slip): 당기는 힘이 최대 정지 마찰력 μ<sub>s</sub>N을
                넘었습니다. μ<sub>k</sub>&nbsp;=&nbsp;μ<sub>s</sub>라서 마찰력은
                μ<sub>s</sub>N 그대로입니다.
              </>
            )}
          </Verdict>
          <Facts
            items={[
              { term: "무게 W = 법선력 N", value: fmtN(WEIGHT) },
              {
                term: (
                  <>
                    최대 정지 마찰력 μ<sub>s</sub>N
                  </>
                ),
                value: fmtN(limit),
              },
              {
                term: (
                  <>
                    운동 마찰력 μ<sub>k</sub>N
                  </>
                ),
                value: fmtN(kinetic),
              },
              { term: "지금 마찰력 F", value: fmtN(friction) },
              {
                term: <>당기는 힘에서 마찰력을 뺀 값 P&nbsp;−&nbsp;F</>,
                value: (
                  <>
                    {fmtN(net)}
                    <span className="note">
                      {sticks
                        ? "고착 상태에서는 마찰력이 P와 같아서 0입니다."
                        : "이 힘이 블록을 점점 빠르게 합니다."}
                    </span>
                  </>
                ),
              },
            ]}
          />
          <p className="remark">
            교재는 μ<sub>s</sub>&nbsp;=&nbsp;μ<sub>k</sub>&nbsp;=&nbsp;μ 하나로
            계산합니다(12.2.1절). 두 값을 같게 하면 그래프의 계단이 사라집니다.
          </p>
        </div>

        <div className="panel graph-panel">
          <div className="title">당기는 힘 P와 마찰력 F</div>
          <GraphView
            law={{ limit, kinetic, p, friction, sticks }}
            label={`당기는 힘 P에 따른 마찰력 F의 그래프. P가 최대 정지 마찰력 ${fmt(limit, 2)} N 이하이면 F = P이고, 넘으면 F는 운동 마찰력 ${fmt(kinetic, 2)} N입니다. 지금 상태는 P ${fmt(p, 1)} N, F ${fmt(friction, 2)} N${sticks ? "" : `, P − F ${fmt(net, 2)} N`}입니다.`}
          />
          <Legend
            items={[
              {
                tone: "stick",
                shape: "line",
                label: <>고착: F&nbsp;=&nbsp;P</>,
              },
              {
                tone: "slip",
                shape: "line",
                // One span: each child of a legend item is a flex item, and a flex
                // item drops the lowering of <sub>.
                label: (
                  <span>
                    미끄러짐: F&nbsp;=&nbsp;μ<sub>k</sub>N
                  </span>
                ),
              },
              {
                tone: "force",
                shape: "line",
                label: <>P&nbsp;−&nbsp;F (미끄러질 때)</>,
              },
            ]}
          />
          <p className="hint">
            점은 지금 상태 (P,&nbsp;F)입니다. 미끄러지는 동안에는 점에서 위의
            흐린 점선까지 이어진 세로 막대가 P&nbsp;−&nbsp;F입니다. μ
            <sub>s</sub>&nbsp;&gt;&nbsp;μ<sub>k</sub>이면 P가 μ<sub>s</sub>N을
            넘는 순간 마찰력이 μ<sub>k</sub>N으로 떨어집니다. 그래프와 판정은
            멈춰 있던 블록에 P를 가한 경우입니다. 이미 미끄러지는 블록은 P를 μ
            <sub>s</sub>N 아래로 줄여도 P가 μ<sub>k</sub>N보다 크면 계속
            미끄러집니다.
          </p>
        </div>
      </div>
      <style jsx>{`
        .intro {
          margin: 0 0 0.9rem;
          color: var(--fr-muted);
        }
        .layout {
          display: grid;
          gap: 1rem;
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas:
            "scene"
            "controls"
            "readout"
            "graph";
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            grid-template-areas:
              "scene controls"
              "graph readout";
            align-items: start;
          }
        }
        .panel {
          min-width: 0;
        }
        .scene-panel {
          grid-area: scene;
        }
        .graph-panel {
          grid-area: graph;
        }
        .title {
          margin-bottom: 0.35rem;
          font-weight: 600;
        }
        /* Containers, so that the fields and the facts follow the width of their
           own column rather than the whole figure. */
        .controls-box {
          grid-area: controls;
          min-width: 0;
          container-type: inline-size;
        }
        .controls {
          margin: 0;
          padding: 0.6rem 0.75rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.5rem;
          min-width: 0;
        }
        legend {
          padding: 0 0.25rem;
          font-weight: 600;
        }
        .readout {
          grid-area: readout;
          min-width: 0;
          container-type: inline-size;
        }
        .hint {
          margin: 0.4rem 0 0;
          font-size: 0.8rem;
          color: var(--fr-muted);
        }
        .note {
          display: block;
          color: var(--fr-muted);
          font-size: 0.8rem;
        }
        .remark {
          margin: 0.6rem 0 0;
          font-size: 0.85rem;
        }
      `}</style>
    </FrictionFigure>
  )
}
