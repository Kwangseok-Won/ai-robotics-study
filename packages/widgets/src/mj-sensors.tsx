"use client"

import type { MainModule } from "@mujoco/mujoco"
import type { Vec2 } from "@workspace/kinematics"
import { useMemo, useState } from "react"
import { useMjModel } from "./mj-shared"
import { cameraReading, cameraXml, scan, scannerXml } from "./mj-sensors-model"
import { svgCircle, svgLine } from "./svg-number"

const blue = "#135dbc"
const orange = "#b94805"
const ink = "#214263"
const pixel = ([u, v]: Vec2) => `(${u.toFixed(2)}, ${v.toFixed(2)})`

function Camera({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, cameraXml)
  const [depth, setDepth] = useState(2)
  const [ray, setRay] = useState(false)
  const reading = useMemo(
    () => sim && cameraReading(mj, sim, depth, ray),
    [mj, sim, depth, ray]
  )
  if (!reading) return null
  const { point, measured, expected } = reading
  const side = (d: number, z: number): [number, number] => [
    32 + d * 54,
    254 - z * 54,
  ]
  const marker = side(depth, point[2])
  return (
    <>
      <svg
        className="mj-plot"
        viewBox="0 0 340 278"
        role="img"
        aria-label={`카메라가 본 표지 ${pixel(measured)} pixel. 옆에서 본 깊이 ${depth} m.`}
      >
        <rect width="340" height="278" rx="12" fill="white" />
        <g stroke="#bbd0e4">
          <rect x="66" y="12" width="208" height="156" rx="2" fill="#f4f9ff" />
          <path d="M66 90 H274 M170 12 V168 M32 254 H302" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} {...svgLine(side(i, 0), side(i, 0.88))} />
          ))}
        </g>
        <g fontSize="14" fill={ink}>
          <text x="10" y="30">
            영상
          </text>
          <text x="10" y="195">
            옆모습
          </text>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <text key={i} x={32 + i * 54} y="271" textAnchor="middle">
              {i}
            </text>
          ))}
          <text x="315" y="271">
            m
          </text>
        </g>
        <path d="M162 90 H178 M170 82 V98" stroke={ink} strokeWidth="2" />
        <g transform="translate(66 12) scale(0.325)">
          <circle
            {...svgCircle(expected, 28)}
            fill="none"
            stroke={orange}
            strokeWidth="6"
          />
          <circle {...svgCircle(measured, 15)} fill={blue} />
        </g>
        <line
          {...svgLine(side(0, 0.8), side(5, 0.05))}
          stroke={orange}
          strokeDasharray="4 4"
          strokeWidth="2"
        />
        <line
          {...svgLine(side(0, 0.8), marker)}
          stroke={blue}
          strokeWidth="2"
        />
        <path d="M12 205 h12 v4 l8 -4 v12 l-8 -4 v4 H12Z" fill={ink} />
        <circle {...svgCircle(marker, 5)} fill={blue} />
      </svg>
      <div className="mj-row">
        <button type="button" aria-pressed={!ray} onClick={() => setRay(false)}>
          앞으로만 이동
        </button>
        <button type="button" aria-pressed={ray} onClick={() => setRay(true)}>
          같은 광선 위로 이동
        </button>
      </div>
      <div className="mj-sliders">
        <label>
          깊이 <b>{depth.toFixed(1)} m</b>
          <input
            type="range"
            aria-label="표지의 깊이"
            aria-valuetext={depth + " m"}
            min={1}
            max={5}
            step={0.1}
            value={depth}
            onChange={(e) => setDepth(e.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
      <div className="mj-readout" aria-live="polite">
        <div style={{ color: blue }}>● MuJoCo {pixel(measured)} pixel</div>
        <div style={{ color: orange }}>○ 투영식 {pixel(expected)} pixel</div>
        <div>
          월드 좌표 ({point.map((x) => Number(x.toFixed(4))).join(", ")}) m
        </div>
      </div>
    </>
  )
}

function Scanner({ mj }: { mj: MainModule }) {
  const sim = useMjModel(mj, scannerXml)
  const [angle, setAngle] = useState(0)
  const [box, setBox] = useState(false)
  const reading = useMemo(
    () => sim && scan(mj, sim, angle, box),
    [mj, sim, angle, box]
  )
  if (!reading) return null
  const { hit, x, y, distance, expected } = reading
  const end: [number, number] = [170 + 18 * x, 135 - 18 * y]
  const result = hit
    ? distance.toFixed(4) + " m"
    : distance < 0
      ? "교점 없음"
      : distance.toFixed(4) + " m · 거리 초과"
  return (
    <>
      <svg
        className="mj-plot"
        viewBox="0 0 340 262"
        role="img"
        aria-label={`위에서 본 거리 센서. ${angle}° 방향으로 ${result}.`}
      >
        <rect width="340" height="262" rx="12" fill="white" />
        <circle
          cx="170"
          cy="135"
          r="108"
          fill="#f4f9ff"
          stroke={blue}
          strokeDasharray="4 4"
        />
        <circle cx="170" cy="135" r="54" fill="none" stroke="#bbd0e4" />
        <path d="M62 135 H278 M170 27 V243" stroke="#bbd0e4" />
        <path d="M224 25 V245" stroke={ink} strokeWidth="4" />
        <g fill={ink} fontSize="14">
          <text x="252" y="22" textAnchor="middle">
            벽 x = 3 m
          </text>
          <text x="68" y="58" textAnchor="middle" fill={blue}>
            6 m
          </text>
          <text x="288" y="140">
            전방
          </text>
        </g>
        {box && <rect x="197" y="126" width="9" height="18" fill={orange} />}
        <line {...svgLine([170, 135], end)} stroke={blue} strokeWidth="3" />
        <circle cx="170" cy="135" r="5" fill={ink} />
        <circle
          {...svgCircle(end, 5)}
          fill={hit ? blue : "white"}
          stroke={blue}
          strokeWidth="2"
        />
      </svg>
      <div className="mj-row">
        <button type="button" onClick={() => setBox(!box)}>
          {box ? "상자 치우기" : "상자 놓기"}
        </button>
        {[0, 30, 60, 65, 90].map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={angle === a}
            onClick={() => setAngle(a)}
          >
            {a}°
          </button>
        ))}
      </div>
      <div className="mj-sliders">
        <label>
          센서 방향 <b>{angle}°</b>
          <input
            type="range"
            aria-label="센서 방향"
            aria-valuetext={angle + "°"}
            min={-180}
            max={180}
            step={1}
            value={angle}
            onChange={(e) => setAngle(e.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
      <div className="mj-readout" aria-live="polite">
        <div>MuJoCo 광선 {result}</div>
        <div>
          6 m 센서{" "}
          <b>
            {hit
              ? (reading.object === "box" ? "상자" : "벽") +
                " · " +
                distance.toFixed(4) +
                " m"
              : "미검출"}
          </b>
        </div>
        <div>
          벽만 있을 때 {expected ? expected.range.toFixed(4) + " m" : "미검출"}
        </div>
      </div>
    </>
  )
}

export default function Sensors({
  mj,
  lesson,
}: {
  mj: MainModule
  lesson: string
}) {
  return lesson === "robot-vision" ? <Camera mj={mj} /> : <Scanner mj={mj} />
}
