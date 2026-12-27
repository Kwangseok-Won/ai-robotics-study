"use client"

import { useId, useMemo, useState, type ReactNode } from "react"

import {
  CSPACE_PRESETS,
  aStar,
  admissibilityCheck,
  consistencyCheck,
  gridCoords,
  gridIndex,
  heuristicField,
  wavefront,
  type AStarOptions,
  type Connectivity,
  type SearchHeuristic,
} from "@workspace/kinematics"

import {
  ArmView,
  CSpaceFigure,
  K,
  RangeField,
  SCENARIO,
  SPANS,
  SquareSvg,
  fmt,
  fmtCost,
  gridDeg,
  nodeLabel,
  nodeSpots,
  pathPieces,
  polylineAttr,
  sy,
} from "./cspace-shared"

type PresetName = keyof typeof CSPACE_PRESETS

const PRESETS: { name: PresetName; label: string; note: string }[] = [
  {
    name: "seam",
    label: "가장자리 건너기",
    note: "θ₁ = 50°에서 θ₂를 300°에서 60°로 바꿉니다. 360°(= 0°)를 지나면 12칸입니다.",
  },
  {
    name: "near",
    label: "날개 돌아가기",
    note: "θ₁ = 140°에서 θ₂를 80°에서 160°로 바꿉니다. 사이에 B의 날개가 있습니다.",
  },
  {
    name: "blocked",
    label: "다른 연결 성분",
    note: "출발점은 연결 성분 3번, 목표는 2번에 있습니다. 길이 없습니다.",
  },
]

const HEURISTICS: { value: SearchHeuristic; label: string }[] = [
  { value: "zero", label: "h = 0 (다익스트라)" },
  { value: "manhattan", label: "맨해튼 거리" },
  { value: "euclidean", label: "유클리드 거리" },
  { value: "chebyshev", label: "체비쇼프 거리" },
  { value: "octile", label: "옥타일 거리" },
  { value: "exact", label: "정확한 남은 비용" },
]

/** Search state of a grid node when the search stopped. */
type CellState = "wall" | "free" | "closed" | "open"

function cellFill(state: CellState): string {
  switch (state) {
    case "wall":
      return "var(--cs-wall)"
    case "closed":
      return "var(--cs-closed)"
    case "open":
      return "var(--cs-open)"
    default:
      return "var(--cs-free)"
  }
}

function SearchCells({ states }: { states: CellState[] }) {
  const cells: ReactNode[] = []
  for (const s1 of SPANS) {
    for (const s2 of SPANS) {
      const state = states[s1.i * K + s2.i]!
      cells.push(
        <rect
          key={`${s1.lo}-${s2.lo}`}
          x={s1.lo}
          y={sy(s2.hi)}
          width={s1.hi - s1.lo}
          height={s2.hi - s2.lo}
          style={{ fill: cellFill(state), stroke: "var(--cs-gap)" }}
          strokeWidth={0.6}
        />
      )
    }
  }
  return <g>{cells}</g>
}

/** "12칸 (120°)" for a cost in grid steps of 10 degrees. */
function stepsText(cost: number): string {
  return `${fmtCost(cost)}칸 (${fmtCost(cost * 10)}°)`
}

export function CSpaceAStar() {
  const id = useId()
  const [preset, setPreset] = useState<PresetName>("near")
  const [connectivity, setConnectivity] = useState<Connectivity>(4)
  const [kind, setKind] = useState<SearchHeuristic>("manhattan")
  const [hWrap, setHWrap] = useState(true)
  const [weight, setWeight] = useState(1)
  const [step, setStep] = useState<number | null>(null)
  const [pos, setPos] = useState(0)

  const { start: startCell, goal: goalCell } = CSPACE_PRESETS[preset]
  const start = gridIndex(startCell[0], startCell[1], K)
  const goal = gridIndex(goalCell[0], goalCell[1], K)
  const options: AStarOptions = useMemo(
    () => ({
      wrap: true,
      connectivity,
      heuristic: kind,
      heuristicWrap: hWrap,
      weight,
    }),
    [connectivity, kind, hWrap, weight]
  )
  const free = SCENARIO.free

  const exact = useMemo(
    () => wavefront(free, K, goal, { wrap: true, connectivity }),
    [free, goal, connectivity]
  )
  const full = useMemo(
    () => aStar(free, K, start, goal, { ...options, exactCostToGo: exact }),
    [free, start, goal, options, exact]
  )
  const total = full.expanded.length
  const shown = step === null ? total : Math.min(step, total)
  const run = useMemo(
    () =>
      shown >= total
        ? full
        : aStar(free, K, start, goal, {
            ...options,
            exactCostToGo: exact,
            maxExpansions: shown,
          }),
    [free, start, goal, options, exact, full, shown, total]
  )
  const h = useMemo(
    () => heuristicField(free, K, goal, { ...options, exactCostToGo: exact }),
    [free, goal, options, exact]
  )
  const adm = useMemo(
    () => admissibilityCheck(free, K, goal, options),
    [free, goal, options]
  )
  const cons = useMemo(
    () => consistencyCheck(free, K, goal, options),
    [free, goal, options]
  )

  const states = useMemo(() => {
    const s: CellState[] = Array.from(free, (f) => (f ? "free" : "wall"))
    for (const n of run.open) s[n] = "open"
    for (const n of run.expanded) s[n] = "closed"
    return s
  }, [free, run])

  const finished = shown >= total
  const current = run.expanded[run.expanded.length - 1]
  // While searching, the parent chain of the last expanded node; at the end, the path.
  const chain = useMemo(() => {
    if (run.found) return run.path
    if (current === undefined) return []
    const nodes: number[] = []
    for (let n = current; n !== -1; n = run.parent[n]!) nodes.push(n)
    return nodes.reverse()
  }, [run, current])
  const armNode =
    run.found && run.path.length > 0
      ? run.path[Math.min(pos, run.path.length - 1)]!
      : (current ?? start)
  const [a1, a2] = gridCoords(armNode, K)

  const reset = (fn: () => void) => {
    fn()
    setStep(null)
    setPos(0)
  }
  const minCost = exact[start]!
  const presetInfo = PRESETS.find((p) => p.name === preset)!
  const wf = (n: number) => weight * h[n]!

  let status: string
  if (run.found)
    status = `목표에 도달했습니다. 경로 비용 ${stepsText(run.cost)}`
  else if (!finished)
    status = `탐색 중입니다. ${shown}번째 확장까지 보여 줍니다.`
  else status = "OPEN이 비었습니다. 목표로 가는 경로가 없습니다."

  return (
    <CSpaceFigure label="2R 로봇 팔의 C-Space 격자에서 A* 알고리즘 실습">
      <div className="layout">
        <div className="panel square">
          <div className="title">C-Space 격자 (토러스를 펼친 정사각형)</div>
          <SquareSvg
            role="img"
            aria-label={`A* 알고리즘. 출발 ${nodeLabel(start)}, 목표 ${nodeLabel(goal)}. ${status}`}
          >
            <SearchCells states={states} />
            {pathPieces(chain).map((line, i) => (
              <polyline
                key={i}
                className={run.found ? "path" : "chain"}
                points={polylineAttr(line)}
              />
            ))}
            {current !== undefined &&
              !run.found &&
              nodeSpots(current).map(([x, y]) => (
                <circle
                  key={`c${x}-${y}`}
                  className="current"
                  cx={x}
                  cy={sy(y)}
                  r={7}
                />
              ))}
            {nodeSpots(start).map(([x, y]) => (
              <circle
                key={`s${x}-${y}`}
                className="start"
                cx={x}
                cy={sy(y)}
                r={6.5}
              />
            ))}
            {nodeSpots(goal).map(([x, y]) => (
              <rect
                key={`g${x}-${y}`}
                className="goal"
                x={x - 6}
                y={sy(y) - 6}
                width={12}
                height={12}
              />
            ))}
            {run.found &&
              nodeSpots(armNode).map(([x, y]) => (
                <circle
                  key={`a${x}-${y}`}
                  className="armpos"
                  cx={x}
                  cy={sy(y)}
                  r={9}
                />
              ))}
          </SquareSvg>
          <div className="legend">
            <span className="item">
              <span className="swatch start-sw" />
              출발
            </span>
            <span className="item">
              <span className="swatch goal-sw" />
              목표
            </span>
            <span className="item">
              <span className="swatch closed-sw" />
              CLOSED
            </span>
            <span className="item">
              <span className="swatch open-sw" />
              OPEN
            </span>
            <span className="item">
              <span className="swatch wall-sw" />
              C-Space 장애물
            </span>
          </div>
        </div>

        <fieldset className="controls">
          <legend>탐색 문제와 휴리스틱</legend>
          <div className="buttons" role="group" aria-label="탐색 문제">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                className="choice"
                aria-pressed={preset === p.name}
                onClick={() => reset(() => setPreset(p.name))}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="note">{presetInfo.note}</p>
          <div className="row" role="radiogroup" aria-label="이웃">
            <span className="row-label">이웃</span>
            {([4, 8] as const).map((c) => (
              <label key={c} className="radio">
                <input
                  type="radio"
                  name={`${id}-conn`}
                  checked={connectivity === c}
                  onChange={() => reset(() => setConnectivity(c))}
                />
                {c}방향{c === 8 ? " (대각선 √2)" : ""}
              </label>
            ))}
          </div>
          <div className="row">
            <label className="row-label" htmlFor={`${id}-h`}>
              휴리스틱 h
            </label>
            <select
              id={`${id}-h`}
              value={kind}
              onChange={(e) =>
                reset(() => setKind(e.target.value as SearchHeuristic))
              }
            >
              {HEURISTICS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={hWrap}
              disabled={kind === "zero" || kind === "exact"}
              onChange={(e) => reset(() => setHWrap(e.target.checked))}
            />
            h의 거리도 토러스에서 잽니다 (각 축의 차이를 짧은 쪽으로 셈)
          </label>
          <RangeField
            id={`${id}-w`}
            label="가중치 η"
            value={weight}
            min={1}
            max={5}
            step={0.5}
            display={`η = ${weight.toFixed(1)}`}
            onChange={(v) => reset(() => setWeight(v))}
          />
          <RangeField
            id={`${id}-step`}
            label="확장한 노드 수"
            value={shown}
            min={0}
            max={total}
            step={1}
            display={`${shown} / ${total}`}
            onChange={(v) => {
              setStep(Math.round(v))
              setPos(0)
            }}
          />
        </fieldset>

        <div className="readout" aria-live="polite">
          <p
            className={
              run.found ? "status ok" : finished ? "status fail" : "status"
            }
          >
            {status}
          </p>
          <dl>
            <dt>출발 → 목표</dt>
            <dd>
              {nodeLabel(start)} → {nodeLabel(goal)}
            </dd>
            <dt>최소 비용</dt>
            <dd>
              {minCost === Infinity
                ? "없음 (다른 연결 성분)"
                : stepsText(minCost)}
            </dd>
            <dt>CLOSED, OPEN</dt>
            <dd>
              {run.expanded.length}개, {run.open.length}개
            </dd>
            {current !== undefined && (
              <>
                <dt>마지막으로 꺼낸 노드</dt>
                <dd>
                  {nodeLabel(current)}: past_cost{" "}
                  {fmtCost(run.pastCost[current]!)}, η·h {fmt(wf(current))}, 합{" "}
                  {fmt(run.pastCost[current]! + wf(current))}
                </dd>
              </>
            )}
            <dt>출발점의 η·h와 실제 남은 비용</dt>
            <dd>
              {fmt(wf(start))}칸 /{" "}
              {minCost === Infinity ? "∞" : `${fmtCost(minCost)}칸`}
            </dd>
            <dt>허용적인가</dt>
            <dd className={adm.admissible ? "" : "bad"}>
              {adm.admissible
                ? `예. 목표에 갈 수 있는 ${adm.checked}개 격자점에서 η·h ≤ 남은 비용`
                : `아니요. ${adm.overCount}개 격자점에서 과대 추정 (최대 ${fmt(adm.maxExcess)}칸${adm.worstNode === null ? "" : `, ${nodeLabel(adm.worstNode)}`})`}
            </dd>
            <dt>일관적인가</dt>
            <dd className={cons.consistent ? "" : "bad"}>
              {cons.consistent
                ? "예. 모든 이웃 쌍에서 η·h(u) ≤ 비용(u, v) + η·h(v)"
                : `아니요. ${cons.violations}개 이웃 쌍에서 어긋남 (최대 ${fmt(cons.maxViolation)}칸)`}
            </dd>
          </dl>
        </div>

        <div className="panel arm">
          <div className="title">
            작업공간: {run.found ? "경로 위의 형상" : "마지막으로 꺼낸 형상"} (
            {gridDeg(a1)}°, {gridDeg(a2)}°)
          </div>
          <ArmView
            theta1Deg={gridDeg(a1)}
            theta2Deg={gridDeg(a2)}
            label={`작업공간의 2R 팔. joint 1 각도 ${gridDeg(a1)}도, joint 2 각도 ${gridDeg(a2)}도.`}
          />
          {run.found && (
            <RangeField
              id={`${id}-pos`}
              label="경로 위의 위치"
              value={Math.min(pos, run.path.length - 1)}
              min={0}
              max={run.path.length - 1}
              step={1}
              display={`${Math.min(pos, run.path.length - 1)} / ${run.path.length - 1}`}
              onChange={(v) => setPos(Math.round(v))}
            />
          )}
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 1rem;
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas:
            "square"
            "controls"
            "readout"
            "arm";
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            grid-template-areas:
              "square controls"
              "readout arm";
            align-items: start;
          }
        }
        .square {
          grid-area: square;
        }
        .controls {
          grid-area: controls;
          margin: 0;
          padding: 0.6rem 0.75rem;
          border: 1px solid var(--cs-border);
          border-radius: 0.5rem;
          min-width: 0;
        }
        .readout {
          grid-area: readout;
          min-width: 0;
        }
        .arm {
          grid-area: arm;
        }
        .panel {
          min-width: 0;
        }
        .title {
          margin-bottom: 0.35rem;
          font-weight: 600;
        }
        legend {
          padding: 0 0.25rem;
          font-weight: 600;
        }
        .buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }
        .choice {
          padding: 0.25rem 0.6rem;
          border: 1px solid var(--cs-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 0.85rem;
          cursor: pointer;
        }
        .choice[aria-pressed="true"] {
          border-color: var(--cs-accent);
          background: color-mix(in srgb, var(--cs-accent) 16%, transparent);
          font-weight: 600;
        }
        .row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.35rem 0.9rem;
          margin: 0.45rem 0;
        }
        .row-label {
          min-width: 6.5rem;
        }
        .radio {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
        }
        .radio input,
        .check input {
          accent-color: var(--cs-accent);
        }
        select {
          min-width: 0;
          max-width: 100%;
          padding: 0.2rem 0.3rem;
          border: 1px solid var(--cs-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
        }
        select option {
          color: var(--study-ink);
          background: var(--study-bg);
        }
        .check {
          display: flex;
          gap: 0.5rem;
          align-items: flex-start;
          margin: 0.4rem 0;
          font-size: 0.85rem;
        }
        .check input {
          margin-top: 0.2rem;
        }
        .note {
          margin: 0.35rem 0;
          color: var(--cs-muted);
          font-size: 0.8rem;
        }
        .status {
          margin: 0 0 0.5rem;
          font-weight: 600;
        }
        .ok {
          color: var(--cs-start);
        }
        .fail,
        .bad {
          color: var(--cs-hit);
        }
        dl {
          display: grid;
          grid-template-columns: minmax(0, auto) minmax(0, 1fr);
          gap: 0.3rem 0.75rem;
          margin: 0;
          font-variant-numeric: tabular-nums;
        }
        dt {
          color: var(--cs-muted);
        }
        dd {
          margin: 0;
        }
        @container (max-width: 420px) {
          dl {
            grid-template-columns: minmax(0, 1fr);
            gap: 0.1rem;
          }
          dd {
            margin-bottom: 0.35rem;
          }
        }
        .legend {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem 0.75rem;
          margin-top: 0.4rem;
          font-size: 0.8rem;
        }
        .item {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
        }
        .swatch {
          display: inline-block;
          width: 0.85rem;
          height: 0.85rem;
          border-radius: 0.2rem;
          border: 1px solid var(--cs-border);
          flex: none;
        }
        .start-sw {
          border-radius: 50%;
          background: var(--cs-start);
        }
        .goal-sw {
          background: var(--cs-goal);
        }
        .closed-sw {
          background: var(--cs-closed);
        }
        .open-sw {
          background: var(--cs-open);
        }
        .wall-sw {
          background: var(--cs-wall);
        }
        .path,
        .chain {
          fill: none;
          stroke: var(--cs-path);
          stroke-width: 3.5;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .chain {
          stroke-dasharray: 6 5;
          stroke-width: 2.5;
        }
        .start {
          fill: var(--cs-start);
          stroke: var(--cs-gap);
          stroke-width: 2;
        }
        .goal {
          fill: var(--cs-goal);
          stroke: var(--cs-gap);
          stroke-width: 2;
        }
        .current {
          fill: none;
          stroke: currentColor;
          stroke-width: 2.5;
        }
        .armpos {
          fill: none;
          stroke: currentColor;
          stroke-width: 3;
        }
      `}</style>
    </CSpaceFigure>
  )
}

export default CSpaceAStar
