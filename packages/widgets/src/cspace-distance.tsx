"use client"

import { useId, useMemo, useState, type ReactNode } from "react"

import {
  CSPACE_PRESETS,
  downhillPath,
  gridIndex,
  obstacleDistance,
  wavefront,
  type Connectivity,
  type DistanceMetric,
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
  obstacleNames,
  pathPieces,
  polylineAttr,
  sy,
} from "./cspace-shared"

type Mode = "wave" | "transform"
type GoalName = keyof typeof CSPACE_PRESETS

const GOALS: { name: GoalName; label: string }[] = [
  { name: "seam", label: "(50°, 60°)" },
  { name: "near", label: "(140°, 160°)" },
  { name: "blocked", label: "(220°, 280°)" },
]

const METRICS: { value: DistanceMetric; label: string }[] = [
  { value: "cityblock", label: "맨해튼 (4방향)" },
  { value: "chessboard", label: "체비쇼프 (8방향)" },
  { value: "euclidean", label: "유클리드" },
]

/** Fill of a value on a sequential scale: 0 is darkest, max is lightest. */
function heat(value: number, max: number): string {
  const t = max > 0 ? Math.min(1, value / max) : 0
  const pct = Math.round((1 - t) * 100)
  return `color-mix(in srgb, var(--cs-heat-4) ${pct}%, var(--cs-heat-0))`
}

function MapCells({
  values,
  max,
  mode,
}: {
  values: Float64Array
  max: number
  mode: Mode
}) {
  const cells: ReactNode[] = []
  for (const s1 of SPANS) {
    for (const s2 of SPANS) {
      const n = s1.i * K + s2.i
      const v = values[n]!
      let fill: string
      if (!SCENARIO.free[n])
        fill = mode === "wave" ? "var(--cs-wall)" : heat(0, max)
      else if (v === Infinity) fill = "var(--cs-unreach)"
      else fill = heat(v, max)
      cells.push(
        <rect
          key={`${s1.lo}-${s2.lo}`}
          x={s1.lo}
          y={sy(s2.hi)}
          width={s1.hi - s1.lo}
          height={s2.hi - s2.lo}
          style={{ fill, stroke: "var(--cs-gap)" }}
          strokeWidth={0.6}
        />
      )
    }
  }
  return <g>{cells}</g>
}

export function CSpaceDistanceMaps() {
  const id = useId()
  const [mode, setMode] = useState<Mode>("wave")
  const [goalName, setGoalName] = useState<GoalName>("near")
  const [connectivity, setConnectivity] = useState<Connectivity>(4)
  const [metric, setMetric] = useState<DistanceMetric>("cityblock")
  const [probe, setProbe] = useState<[number, number]>([140, 80])

  const free = SCENARIO.free
  const goalCell = CSPACE_PRESETS[goalName].goal
  const goal = gridIndex(goalCell[0], goalCell[1], K)
  const wave = useMemo(
    () => wavefront(free, K, goal, { wrap: true, connectivity }),
    [free, goal, connectivity]
  )
  const transform = useMemo(
    () => obstacleDistance(free, K, { wrap: true, metric }),
    [free, metric]
  )
  const values = mode === "wave" ? wave : transform
  const { max, reachable } = useMemo(() => {
    let m = 0
    let r = 0
    values.forEach((v, n) => {
      if (free[n] && v !== Infinity) {
        r++
        if (v > m) m = v
      }
    })
    return { max: m, reachable: r }
  }, [values, free])

  const p = gridIndex(probe[0] / 10, probe[1] / 10, K)
  const bits = SCENARIO.grid[p]!
  const downhill = useMemo(
    () =>
      mode === "wave"
        ? downhillPath(wave, free, K, p, { wrap: true, connectivity })
        : [],
    [mode, wave, free, p, connectivity]
  )
  const setAngle = (k: 0 | 1, v: number) => {
    const snapped = Math.max(0, Math.min(350, Math.round(v / 10) * 10))
    setProbe((old) => (k === 0 ? [snapped, old[1]] : [old[0], snapped]))
  }

  const v = values[p]!
  let probeText: string
  if (mode === "wave") {
    if (bits !== 0)
      probeText = `C-Space 장애물 ${obstacleNames(bits)} 안입니다.`
    else if (v === Infinity)
      probeText = "목표와 다른 연결 성분이라서 값이 없습니다(도달 불가)."
    else
      probeText = `목표까지 남은 비용 ${fmtCost(v)}칸. 내리막을 따라가면 ${downhill.length - 1}걸음에 목표에 닿습니다.`
  } else if (bits !== 0) {
    probeText = `C-Space 장애물 ${obstacleNames(bits)} 안이라서 0입니다.`
  } else {
    probeText = `가장 가까운 C-Space 장애물 격자점까지 ${fmt(v, metric === "euclidean" ? 2 : 0)}칸입니다.`
  }

  return (
    <CSpaceFigure label="C-Space 격자의 wavefront와 거리 변환 비교 실습">
      <div className="layout">
        <div className="panel square">
          <div className="title">
            {mode === "wave"
              ? `목표 ${nodeLabel(goal)}까지 남은 비용 (wavefront)`
              : "가장 가까운 C-Space 장애물까지 거리 (거리 변환)"}
          </div>
          <SquareSvg
            role="img"
            aria-label={`C-Space 격자의 ${mode === "wave" ? "wavefront" : "거리 변환"}. 탐침 ${nodeLabel(p)}: ${probeText}`}
          >
            <MapCells values={values} max={max} mode={mode} />
            {pathPieces(downhill).map((line, i) => (
              <polyline key={i} className="down" points={polylineAttr(line)} />
            ))}
            {mode === "wave" &&
              nodeSpots(goal).map(([x, y]) => (
                <rect
                  key={`g${x}-${y}`}
                  className="goal"
                  x={x - 6}
                  y={sy(y) - 6}
                  width={12}
                  height={12}
                />
              ))}
            {nodeSpots(p).map(([x, y]) => (
              <circle
                key={`p${x}-${y}`}
                className="probe"
                cx={x}
                cy={sy(y)}
                r={7}
              />
            ))}
          </SquareSvg>
          <div className="scale" aria-hidden="true">
            <span>0</span>
            <span className="bar" />
            <span>
              {mode === "wave"
                ? fmtCost(max)
                : fmt(max, metric === "euclidean" ? 2 : 0)}
              칸
            </span>
          </div>
          <div className="legend">
            {mode === "wave" ? (
              <>
                <span className="item">
                  <span className="swatch goal-sw" />
                  목표 (0)
                </span>
                <span className="item">
                  <span className="swatch wall-sw" />
                  C-Space 장애물
                </span>
                <span className="item">
                  <span className="swatch unreach-sw" />
                  도달 불가
                </span>
              </>
            ) : (
              <span className="item">
                <span className="swatch zero-sw" />
                C-Space 장애물 (0)
              </span>
            )}
            <span className="item">
              <span className="swatch probe-sw" />
              탐침
            </span>
          </div>
        </div>

        <fieldset className="controls">
          <legend>지도 고르기</legend>
          <div className="row" role="radiogroup" aria-label="지도">
            <label className="radio">
              <input
                type="radio"
                name={`${id}-mode`}
                checked={mode === "wave"}
                onChange={() => setMode("wave")}
              />
              목표까지 남은 비용
            </label>
            <label className="radio">
              <input
                type="radio"
                name={`${id}-mode`}
                checked={mode === "transform"}
                onChange={() => setMode("transform")}
              />
              C-Space 장애물까지 거리
            </label>
          </div>
          {mode === "wave" ? (
            <>
              <div className="row" role="group" aria-label="목표">
                <span className="row-label">목표</span>
                {GOALS.map((g) => (
                  <button
                    key={g.name}
                    type="button"
                    className="choice"
                    aria-pressed={goalName === g.name}
                    onClick={() => setGoalName(g.name)}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <div className="row" role="radiogroup" aria-label="이웃">
                <span className="row-label">이웃</span>
                {([4, 8] as const).map((c) => (
                  <label key={c} className="radio">
                    <input
                      type="radio"
                      name={`${id}-conn`}
                      checked={connectivity === c}
                      onChange={() => setConnectivity(c)}
                    />
                    {c}방향{c === 8 ? " (대각선 √2)" : ""}
                  </label>
                ))}
              </div>
            </>
          ) : (
            <div className="row" role="radiogroup" aria-label="거리">
              <span className="row-label">거리</span>
              {METRICS.map((m) => (
                <label key={m.value} className="radio">
                  <input
                    type="radio"
                    name={`${id}-metric`}
                    checked={metric === m.value}
                    onChange={() => setMetric(m.value)}
                  />
                  {m.label}
                </label>
              ))}
            </div>
          )}
          <RangeField
            id={`${id}-p1`}
            label="탐침 θ₁"
            value={probe[0]}
            min={0}
            max={350}
            step={10}
            display={`${probe[0]}°`}
            onChange={(x) => setAngle(0, x)}
          />
          <RangeField
            id={`${id}-p2`}
            label="탐침 θ₂"
            value={probe[1]}
            min={0}
            max={350}
            step={10}
            display={`${probe[1]}°`}
            onChange={(x) => setAngle(1, x)}
          />
        </fieldset>

        <div className="readout" aria-live="polite">
          <p className="status">{probeText}</p>
          <dl>
            <dt>0인 곳</dt>
            <dd>
              {mode === "wave"
                ? "목표 격자점 하나"
                : `C-Space 장애물 격자점 ${K * K - SCENARIO.freeCount}개`}
            </dd>
            <dt>값이 있는 자유 격자점</dt>
            <dd>
              {reachable}개 / {SCENARIO.freeCount}개
            </dd>
            <dt>가장 큰 값</dt>
            <dd>
              {mode === "wave"
                ? fmtCost(max)
                : fmt(max, metric === "euclidean" ? 2 : 0)}
              칸
            </dd>
            <dt>값을 퍼뜨리는 길</dt>
            <dd>
              {mode === "wave"
                ? "자유 격자점만 지납니다. 장애물을 돌아가는 비용이 들어갑니다."
                : "장애물을 가리지 않고 격자에서 바로 잽니다."}
            </dd>
          </dl>
        </div>

        <div className="panel arm">
          <div className="title">
            작업공간: 탐침의 형상 ({gridDeg(probe[0] / 10)}°,{" "}
            {gridDeg(probe[1] / 10)}°)
          </div>
          <ArmView
            theta1Deg={probe[0]}
            theta2Deg={probe[1]}
            label={`작업공간의 2R 팔. joint 1 각도 ${probe[0]}도, joint 2 각도 ${probe[1]}도.`}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          --cs-unreach: color-mix(in srgb, var(--study-red) 22%, transparent);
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
        .row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.35rem 0.9rem;
          margin: 0.45rem 0;
        }
        .row-label {
          min-width: 3rem;
        }
        .radio {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
        }
        .radio input {
          accent-color: var(--cs-accent);
        }
        .choice {
          padding: 0.2rem 0.5rem;
          border: 1px solid var(--cs-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
          cursor: pointer;
        }
        .choice[aria-pressed="true"] {
          border-color: var(--cs-accent);
          background: color-mix(in srgb, var(--cs-accent) 16%, transparent);
          font-weight: 600;
        }
        .status {
          margin: 0 0 0.5rem;
          font-weight: 600;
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
        .scale {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          max-width: 30rem;
          margin: 0.4rem auto 0;
          font-size: 0.8rem;
          font-variant-numeric: tabular-nums;
        }
        .bar {
          flex: 1;
          height: 0.6rem;
          border-radius: 0.3rem;
          border: 1px solid var(--cs-border);
          background: linear-gradient(
            to right,
            var(--cs-heat-4),
            var(--cs-heat-0)
          );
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
        .goal-sw {
          background: var(--cs-goal);
        }
        .wall-sw {
          background: var(--cs-wall);
        }
        .unreach-sw {
          background: var(--cs-unreach);
        }
        .zero-sw {
          background: var(--cs-heat-4);
        }
        .probe-sw {
          border-radius: 50%;
          border: 2.5px solid currentColor;
        }
        .down {
          fill: none;
          stroke: var(--cs-path);
          stroke-width: 3;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .goal {
          fill: var(--cs-goal);
          stroke: var(--cs-gap);
          stroke-width: 2;
        }
        .probe {
          fill: none;
          stroke: currentColor;
          stroke-width: 3;
        }
      `}</style>
    </CSpaceFigure>
  )
}

export default CSpaceDistanceMaps
