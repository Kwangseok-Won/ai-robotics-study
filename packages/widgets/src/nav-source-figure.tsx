"use client"

import { useId, useState, type ReactNode } from "react"

import { arrow, RadioChoices, FrictionFigure } from "./friction-shared"
import {
  contour,
  costProjection,
  cube,
  exitProbabilities,
  pursuitTriangle,
  routesToC,
  sampleDepth,
  secondLook,
  steeringAngle,
} from "./nav-source-geometry"
import { svgLine, svgNum } from "./svg-number"
import { RebuiltFigure } from "./rebuilt-figure"
import encoder from "./nav-source-encoder.jpg"
import bridges from "./nav-source-bridges.png"

const blue = "var(--fr-accent)",
  red = "var(--fr-force)",
  green = "var(--fr-stick)",
  muted = "var(--fr-muted)",
  faint = "var(--fr-faint)",
  paper = "var(--fr-gap)",
  ink = "currentColor"
type Point = [number, number]

function Segment({
  a,
  b,
  color = muted,
  dashed = false,
  tip = false,
  width = 2,
}: {
  a: Point
  b: Point
  color?: string
  dashed?: boolean
  tip?: boolean
  width?: number
}) {
  const shape = tip ? arrow(a, b, 9) : null
  const line = shape?.line ?? svgLine(a, b)
  return (
    <>
      <line
        {...line}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dashed ? "5 4" : undefined}
      />
      {shape && <polygon fill={color} points={shape.head} />}
    </>
  )
}

function Tag({
  x,
  y,
  w = 0,
  color = ink,
  children,
}: {
  x: number
  y: number
  w?: number
  color?: string
  children: ReactNode
}) {
  return (
    <g>
      {w > 0 && (
        <rect
          x={svgNum(x - w / 2)}
          y={svgNum(y - 15)}
          width={w}
          height="30"
          rx="7"
          fill={paper}
          stroke={color}
          strokeWidth="1.5"
        />
      )}
      <text x={svgNum(x)} y={svgNum(y)} dy="0.34em" fill={color}>
        {children}
      </text>
    </g>
  )
}

function Picture({
  height,
  desc,
  children,
}: {
  height: number
  desc: string
  children: ReactNode
}) {
  return (
    <svg
      role="img"
      aria-label={desc}
      viewBox={`0 0 320 ${height}`}
      textAnchor="middle"
      fontSize="15"
      fill={ink}
      style={{
        display: "block",
        margin: "0 auto",
        width: "100%",
        maxWidth: "480px",
      }}
    >
      <title>{desc}</title>
      {children}
    </svg>
  )
}

function Switch({
  options,
  value,
  set,
}: {
  options: string[]
  value: number
  set: (index: number) => void
}) {
  return (
    <RadioChoices
      name={useId()}
      label="비교"
      options={options.map((label, i) => ({ value: String(i), label }))}
      value={String(value)}
      onChange={(v) => set(Number(v))}
    />
  )
}

function Pursuit() {
  const { radius, distance } = pursuitTriangle(4, 2)
  const r = radius * 34,
    x = 86 + 4 * 34,
    y = 202 - 2 * 34
  return (
    <Picture
      height={239}
      desc="차에서 위로 5 m인 회전 중심과 목표점을 잇습니다. 가로 4 m, 세로 3 m인 직각삼각형의 빗변도 5 m입니다."
    >
      <Segment a={[86, 202]} b={[299, 202]} tip />
      <Segment a={[86, 202]} b={[86, 202 - r]} color={blue} />
      <Segment a={[86, 202 - r]} b={[x, y]} color={blue} />
      <Segment a={[86, 202]} b={[x, y]} dashed color={red} />
      <Segment a={[86, y]} b={[x, y]} dashed />
      <Segment a={[x, y]} b={[x, 202]} dashed />
      <path
        d={`M86 202 A${r} ${r} 0 0 0 ${x} ${y}`}
        fill="none"
        stroke={green}
        strokeWidth="4"
      />
      <circle cx="86" cy={202 - r} r="5" fill={blue} />
      <circle cx={x} cy={y} r="5" fill={red} />
      <circle cx="86" cy="202" r="5" />
      <Tag x={86} y={12}>
        회전 중심
      </Tag>
      <Tag x={43} y={82} color={blue}>
        R − y = 3
      </Tag>
      <Tag x={177} y={72} color={blue}>
        R = {radius}
      </Tag>
      <Tag x={161} y={119}>
        x = 4
      </Tag>
      <Tag x={35} y={165}>
        y = 2
      </Tag>
      <Tag x={272} y={131}>
        목표점
      </Tag>
      <Tag x={76} y={222}>
        뒷바퀴 축
      </Tag>
      <Tag x={248} y={222}>
        차의 앞쪽
      </Tag>
      <g transform="translate(142 157) rotate(-26.565)">
        <Tag x={0} y={0} color={red}>
          L
          <tspan dy="3" fontSize="12">
            d
          </tspan>
          <tspan dy="-3"> ≈ {distance.toFixed(2)}</tspan>
        </Tag>
      </g>
    </Picture>
  )
}

function Bicycle() {
  const x = 80 + 30 * 2.79
  const angle = svgNum(steeringAngle(2.79, 5))
  return (
    <Picture
      height={238}
      desc="뒷바퀴에서 위로 5 m 떨어진 회전 중심, 오른쪽으로 2.79 m 떨어진 앞바퀴가 직각삼각형을 만듭니다. 앞바퀴는 29.2도 왼쪽으로 돌아갑니다."
    >
      <Segment a={[80, 29]} b={[80, 179]} color={blue} />
      <Segment a={[80, 29]} b={[x, 179]} color={blue} />
      <Segment a={[80, 179]} b={[x, 179]} width={3} />
      <Segment a={[x, 179]} b={[292, 179]} dashed />
      <circle cx={80} cy={29} r="4" fill={blue} />
      <rect x={63} y={174} width={34} height={10} rx={3} />
      <g transform={`translate(${x} 179) rotate(-${angle})`}>
        <rect x={-17} y={-5} width={34} height={10} rx={3} fill={red} />
        <Segment a={[17, 0]} b={[117, 0]} tip color={red} />
        <path d="M0 -16 h16 v16" fill="none" stroke={muted} />
      </g>
      <path
        d="M215.7 179 A52 52 0 0 0 209.115 153.66"
        fill="none"
        stroke={red}
        strokeWidth={2}
      />
      <Tag x={80} y={12}>
        회전 중심
      </Tag>
      <Tag x={39} y={101} color={blue}>
        R = 5
      </Tag>
      <Tag x={201} y={94} color={red}>
        앞바퀴 방향
      </Tag>
      <Tag x={262} y={163} color={red}>
        δ ≈ {angle.toFixed(1)}°
      </Tag>
      <Tag x={122} y={201}>
        L = 2.79
      </Tag>
      <Tag x={60} y={223}>
        뒷바퀴
      </Tag>
      <Tag x={184} y={223}>
        앞바퀴
      </Tag>
    </Picture>
  )
}

function Projection() {
  const { along, normal } = costProjection()
  const q: Point = [108, 122],
    x = 108 + 150 * along,
    y = 122 - 150 * normal
  return (
    <Picture
      height={227}
      desc="오른쪽으로 움직이는 점에서 비용 기울기는 오른쪽 위를 향합니다. 수평 성분을 지우면 위쪽 성분만 남습니다. 이를 빼면 점은 아래로 이동합니다."
    >
      <circle cx="268" cy="42" r="160" fill="var(--fr-body)" stroke={faint} />
      <circle cx="268" cy="42" r="4" />
      <Tag x={247} y={21}>
        기둥 중심
      </Tag>
      <Segment a={q} b={[268, 42]} dashed />
      <Segment a={[20, 122]} b={[308, 122]} tip />
      <Segment a={q} b={[x, y]} tip color={blue} width={3} />
      <Segment a={[108, y]} b={[x, y]} dashed />
      <Segment a={q} b={[108, y]} tip color={red} width={3} />
      <Segment a={q} b={[108, 244 - y]} tip color={green} width={3} />
      <circle cx={108} cy={122} r="4" />
      <Tag x={53} y={92} color={red}>
        Pᵢ∇c
      </Tag>
      <Tag x={154} y={52} color={blue}>
        ∇c
      </Tag>
      <Tag x={241} y={141}>
        진행 방향
      </Tag>
      <Tag x={61} y={138}>
        점 (1, 0)
      </Tag>
      <Tag x={108} y={193} color={green}>
        −Pᵢ∇c
      </Tag>
      <Tag x={223} y={212}>
        세로 성분 {normal.toFixed(3)}
      </Tag>
    </Picture>
  )
}

function CoverageGraph() {
  return (
    <Picture
      height={232}
      desc="선반 때문에 바닥을 왼쪽, 위, 아래, 오른쪽 구역으로 나눴습니다. 위와 아래 구역은 갈라지는 점과 합쳐지는 점을 잇는 서로 다른 엣지입니다."
    >
      <rect x={17} y={9} width={286} height={104} stroke={ink} fill="none" />
      <rect
        x={112}
        y={44}
        width={96}
        height={34}
        fill="var(--fr-body)"
        stroke={faint}
      />
      <Tag x={160} y={61}>
        선반
      </Tag>
      {[112, 208].map((x) => (
        <Segment key={x} a={[x, 9]} b={[x, 113]} dashed />
      ))}
      <Tag x={63} y={61}>
        1
      </Tag>
      <Tag x={160} y={26} color={blue}>
        2
      </Tag>
      <Tag x={160} y={96} color={red}>
        3
      </Tag>
      <Tag x={255} y={61}>
        4
      </Tag>
      <Segment a={[17, 177]} b={[112, 177]} />
      <Segment a={[208, 177]} b={[303, 177]} />
      <path
        d="M112 177 Q160 111 208 177"
        fill="none"
        stroke={blue}
        strokeWidth={3}
      />
      <path
        d="M112 177 Q160 243 208 177"
        fill="none"
        stroke={red}
        strokeWidth={3}
      />
      {[17, 112, 208, 303].map((x) => (
        <circle key={x} cx={x} cy={177} r={5} />
      ))}
      <Tag x={63} y={161}>
        1
      </Tag>
      <Tag x={160} y={130} color={blue}>
        2
      </Tag>
      <Tag x={160} y={222} color={red}>
        3
      </Tag>
      <Tag x={255} y={161}>
        4
      </Tag>
    </Picture>
  )
}

function GrayCycle() {
  return (
    <Picture
      height={218}
      desc="000, 001, 011, 010, 110, 111, 101, 100을 차례로 잇고 000으로 닫습니다. 실선은 여덟 변, 점선은 쓰지 않은 네 변입니다."
    >
      {cube.flatMap((a, i) =>
        cube.map((b, j) => {
          const xor = parseInt(a.code, 2) ^ parseInt(b.code, 2)
          if (j <= i || ![1, 2, 4].includes(xor)) return null
          const cycle = j === i + 1 || j - i === 7
          return (
            <Segment
              key={i + "-" + j}
              a={[a.x, a.y]}
              b={[b.x, b.y]}
              color={cycle ? blue : muted}
              dashed={!cycle}
              width={cycle ? 4 : 1.6}
            />
          )
        })
      )}
      {cube.map(({ x, y, code }) => (
        <Tag key={code} x={x} y={y} w={47} color={code === "000" ? red : ink}>
          {code}
        </Tag>
      ))}
    </Picture>
  )
}

function BetterRoute() {
  const [i, set] = useState(1)
  const { viaA, viaB, toGoal } = routesToC
  const cost = i ? viaB : viaA
  return (
    <>
      <Switch options={["A를 꺼낸 뒤", "B를 꺼낸 뒤"]} value={i} set={set} />
      <Picture
        height={244}
        desc={
          i
            ? "B를 거친 비용은 5입니다. C의 부모가 B로 바뀝니다."
            : "A를 거친 비용은 약 8.8입니다. C의 부모는 A입니다."
        }
      >
        <Segment
          a={[37, 176]}
          b={[37, 94]}
          color={i ? blue : muted}
          width={i ? 4 : 2}
        />
        <Segment
          a={[37, 94]}
          b={[37, 30]}
          color={i ? blue : muted}
          width={i ? 4 : 2}
        />
        <Segment
          a={[37, 176]}
          b={[126, 176]}
          color={i ? muted : blue}
          width={i ? 2 : 4}
        />
        <Segment
          a={[126, 176]}
          b={[37, 30]}
          color={i ? muted : blue}
          width={i ? 2 : 4}
        />
        <Segment a={[126, 176]} b={[207, 176]} />
        <Segment a={[37, 30]} b={[290, 176]} dashed color={green} />
        {(["S", "B", "C", "A", "D", "G"] as const).map((name, k) => (
          <Tag
            key={name}
            x={[37, 37, 37, 126, 207, 290][k]!}
            y={[176, 94, 30, 176, 176, 176][k]!}
            w={32}
            color={name === "C" ? blue : ink}
          >
            {name}
          </Tag>
        ))}
        <Tag x={12} y={62}>
          1
        </Tag>
        <Tag x={12} y={134}>
          4
        </Tag>
        <Tag x={103} y={93}>
          5.8
        </Tag>
        <Tag x={80} y={161}>
          3
        </Tag>
        <Tag x={166} y={161}>
          3
        </Tag>
        <Tag x={174} y={86} color={green}>
          11.2
        </Tag>
        <Tag x={160} y={220}>
          f(C) ≈ {cost.toFixed(1)} + {toGoal.toFixed(1)} ={" "}
          {(cost + toGoal).toFixed(1)}
        </Tag>
      </Picture>
    </>
  )
}

function Walk() {
  const [i, set] = useState(2)
  const times = [0, 1, 9][i]!
  const grid = exitProbabilities(times)
  return (
    <>
      <Switch options={["처음", "한 번", "아홉 번"]} value={i} set={set} />
      <Picture
        height={224}
        desc={`내부 다섯 점에서 탈출할 확률을 이웃 평균으로 ${times}번 갱신했습니다. 아래 줄 가운데 점의 값은 ${grid[2]![2]!.toFixed(3)}입니다.`}
      >
        <Segment a={[31, 121]} b={[287, 121]} />
        <Segment a={[95, 72]} b={[287, 72]} />
        <Segment a={[95, 72]} b={[95, 170]} />
        <Segment a={[159, 23]} b={[159, 170]} />
        <Segment a={[223, 23]} b={[223, 170]} />
        {grid.flatMap((row, y) =>
          row.map((p, x) => {
            if (p === null) return null
            const boundary =
              y === 0 || y === 3 || x === 0 || x === 4 || (y === 1 && x === 1)
            return (
              <Tag
                key={y * 5 + x}
                x={31 + 64 * x}
                y={23 + y * 49}
                w={boundary ? 33 : 51}
                color={boundary ? (p ? green : red) : blue}
              >
                {boundary ? (p ? "E" : "P") : p.toFixed(3)}
              </Tag>
            )
          })
        )}
        <Tag x={87} y={207} color={green}>
          E · 탈출 (1)
        </Tag>
        <Tag x={231} y={207} color={red}>
          P · 경찰 (0)
        </Tag>
      </Picture>
    </>
  )
}
function StarWorld() {
  const [i, set] = useState(0)
  const star = i === 1
  return (
    <>
      <Switch value={i} set={set} options={["원형 장애물", "별 모양 장애물"]} />
      <Picture
        height={286}
        desc="둥근 방 한가운데 장애물이 있습니다. 오른쪽 목표는 등고선이 감싸고, 왼쪽 안장점에서는 두 등고선 가지가 만납니다. 장애물 모양을 바꿔도 이 관계가 유지됩니다."
      >
        <circle
          cx="160"
          cy="126"
          r="120"
          stroke={muted}
          fill="none"
          strokeWidth="2"
        />
        {[0.1, 0.28, 0.5, 0.7, 0.8, 0.9, 1].flatMap((level) =>
          contour(level, star).map((points, k) => (
            <polygon
              key={level + "-" + k}
              points={points.join(" ")}
              stroke={level === 1 ? muted : level === 0.8 ? red : blue}
              strokeWidth={level === 0.8 ? 2.7 : 1.5}
              fill={level === 1 ? "var(--fr-body)" : "none"}
            />
          ))
        )}
        <rect x="75" y="121" width="10" height="10" fill={red} />
        <circle cx={240} cy={126} r={5} fill={green} />
        <Tag x={80} y={266} color={red}>
          ■ 안장점
        </Tag>
        <Tag x={240} y={266} color={green}>
          ● 목표
        </Tag>
      </Picture>
    </>
  )
}

function Balance() {
  return (
    <Picture
      height={225}
      desc="통로 앞에서 오른쪽으로 당기는 힘 1에 왼쪽 위와 왼쪽 아래로 미는 힘이 각각 가로 성분 −0.5씩 더해져 합이 0입니다."
    >
      {[1, -1].map((sign) => (
        <g key={sign}>
          <circle
            cx={225}
            cy={112 + 60 * sign}
            r="45"
            fill="var(--fr-body)"
            stroke={faint}
          />
          <circle cx={225} cy={112 + 60 * sign} r="3" />
          <Segment a={[180, 112]} b={[225, 112 + 60 * sign]} dashed />
          <Segment
            a={[180, 112]}
            b={[135, 112 - 60 * sign]}
            tip
            color={red}
            width={3}
          />
          <Tag x={76} y={112 - 60 * sign} color={red}>
            {sign === 1 ? "(−½, ⅔)" : "(−½, −⅔)"}
          </Tag>
        </g>
      ))}
      <Segment a={[180, 112]} b={[270, 112]} tip width={3} color={blue} />
      <Tag x={294} y={112} color={blue}>
        (1, 0)
      </Tag>
      <circle cx={180} cy={112} r="4" />
      <Tag x={121} y={112}>
        균형점
      </Tag>
    </Picture>
  )
}

function KalmanChain() {
  return (
    <Picture
      height={185}
      desc="이전 위치와 이동량이 새 위치에 영향을 줍니다. 각 시각의 센서값은 그 시각의 위치에서 나옵니다."
    >
      <Segment a={[137, 85]} b={[183, 85]} tip color={blue} />
      <Segment a={[248, 40]} b={[248, 70]} tip color={blue} />
      <Tag x={248} y={25} w={106} color={blue}>
        이동 u
      </Tag>
      {["이전", "현재"].map((label, i) => {
        const x = 72 + 176 * i
        return (
          <g key={label}>
            <Tag x={x} y={85} w={130}>
              {label} 위치 X
            </Tag>
            <Segment a={[x, 100]} b={[x, 143]} tip color={green} />
            <Tag x={x} y={158} w={130} color={green}>
              {label} 관측 Z
            </Tag>
          </g>
        )
      })}
      <Tag x={217} y={54} color={blue}>
        Q
      </Tag>
      <Tag x={276} y={122} color={green}>
        R
      </Tag>
    </Picture>
  )
}

function FlatSlope() {
  return (
    <Picture
      height={182}
      desc="4, 5, 6 m에서 거리는 각각 루트 2, 1, 루트 2 m입니다. 5 m의 접선은 세 점 모두 1 m로 예측합니다."
    >
      <path
        d={
          "M" +
          Array.from({ length: 101 }, (_, i) => {
            const dx = (i - 50) / 50
            return `${svgNum(160 + dx * 84)},${svgNum(106 - 148 * (Math.hypot(1, dx) - 1))}`
          }).join(" L")
        }
        fill="none"
        stroke={blue}
        strokeWidth="3"
      />
      <Segment a={[33, 106]} b={[287, 106]} color={red} dashed />
      {[-1, 0, 1].map((dx) => {
        const x = 160 + dx * 84,
          y = svgNum(106 - 148 * (Math.hypot(1, dx) - 1))
        return (
          <g key={dx}>
            <Segment a={[x, y]} b={[x, 137]} dashed color={muted} />
            <Tag x={x} y={y - 20} color={blue}>
              {Math.hypot(1, dx).toFixed(3)} m
            </Tag>
            <circle cx={x} cy={y} r="5" fill={blue} />
            <Tag x={x} y={158}>
              위치 {5 + dx} m
            </Tag>
          </g>
        )
      })}
      <Tag x={272} y={124} color={red}>
        접선
      </Tag>
    </Picture>
  )
}

function Corridor() {
  const [i, set] = useState(0)
  return (
    <>
      <Switch value={i} set={set} options={["복도", "방 안"]} />
      <Picture
        height={220}
        desc={
          i
            ? "두 방 안에서 앞벽까지 예상 거리는 각각 1 m와 2 m입니다."
            : "두 후보 모두 복도에서 양옆 벽까지 1 m입니다."
        }
      >
        {[0, 1].map((k) => {
          const x = 77 + 166 * k,
            top = 60 - 30 * k,
            y = i ? 90 : 158
          return (
            <g key={k}>
              <path
                d={`M${x - 70} 188 h140 M${x - 70} 128 h50 V${top} h80 V128 h10`}
                stroke={ink}
                strokeWidth="3"
                fill="none"
              />
              {i ? (
                <Segment a={[x, y]} b={[x, top]} tip color={blue} />
              ) : (
                <>
                  <Segment a={[x - 41, y]} b={[x - 41, 128]} tip color={blue} />
                  <Segment a={[x - 41, y]} b={[x - 41, 188]} tip color={blue} />
                </>
              )}
              <circle cx={i ? x : x - 41} cy={y} r="5" fill={blue} />
              <Tag
                x={i ? x + 31 : x + 10}
                y={i ? (y + top) / 2 : y}
                color={blue}
              >
                {i ? k + 1 + " m" : "각 1 m"}
              </Tag>
              <Tag x={x} y={205}>
                후보 {k ? "B" : "A"}
              </Tag>
            </g>
          )
        })}
      </Picture>
    </>
  )
}

function Reobserve() {
  return (
    <Picture
      height={228}
      desc="A를 다시 관측한 뒤 로봇과 A, C, B 모두 분산이 작아집니다. C와 B는 각각 0.5에서 0.4375 제곱미터로 줄어듭니다."
    >
      <Tag x={91} y={17} color={muted}>
        위 · 관측 전
      </Tag>
      <Tag x={224} y={17} color={blue}>
        아래 · 관측 후
      </Tag>
      {secondLook(0.25).map(({ name, before, after }, k) => {
        const y = 45 + k * 47
        return (
          <g key={name}>
            <Tag x={26} y={y + 10}>
              {name}
            </Tag>
            {[before, after].map((v, i) => (
              <g key={i}>
                <rect
                  x={58}
                  y={y - 6 + 18 * i}
                  width={v * 350}
                  height="12"
                  fill={i ? blue : faint}
                />
                <Tag
                  x={58 + v * 350 + 39}
                  y={y + 18 * i}
                  color={i ? blue : muted}
                >
                  {v}
                </Tag>
              </g>
            ))}
          </g>
        )
      })}
    </Picture>
  )
}

function Stereo() {
  return (
    <Picture
      height={245}
      desc="왼쪽 좌표를 360 화소로 고정하고 오른쪽 좌표를 계산하면 깊이 2, 4, 4.8, 8 m에서 차이가 24, 12, 10, 6 화소로 줄어듭니다."
    >
      <Tag x={33} y={17}>
        깊이
      </Tag>
      <Tag x={160} y={17}>
        오른쪽 화소
      </Tag>
      <Tag x={279} y={17}>
        분류
      </Tag>
      <Segment a={[220, 32]} b={[220, 202]} dashed />
      {[2, 4, 4.8, 8].map((z, k) => {
        const { shift, right, near } = sampleDepth(z)
        const x = 220 - 5.4 * shift,
          y = 50 + k * 44,
          color = near ? green : blue
        return (
          <g key={z}>
            <Tag x={33} y={y}>
              {z} m
            </Tag>
            <Segment a={[x, y]} b={[220, y]} color={color} width={4} />
            <circle cx={svgNum(x)} cy={y} r="5" fill={color} />
            <Tag x={svgNum(x)} y={y + 16} color={color}>
              {right}
            </Tag>
            <Tag x={279} y={y} color={color}>
              {near ? "가까움" : "멂"}
            </Tag>
          </g>
        )
      })}
      <Tag x={220} y={229}>
        왼쪽 화소 360
      </Tag>
    </Picture>
  )
}

function OrbThreads() {
  return (
    <Picture
      height={257}
      desc="추적은 사진에서 자세를 찾습니다. 새 키프레임은 지역 지도 작성으로 넘어가고 처리된 키프레임은 루프 검사를 받습니다. 세 작업은 지도를 공유합니다."
    >
      <Segment a={[82, 27]} b={[82, 57]} tip />
      <Segment a={[82, 87]} b={[82, 138]} tip />
      <Segment a={[82, 168]} b={[82, 218]} tip />
      <Tag x={82} y={15}>
        새 사진
      </Tag>
      <Tag x={82} y={72} w={137} color={blue}>
        추적
      </Tag>
      <Tag x={82} y={112} w={124} color={muted}>
        새 키프레임
      </Tag>
      <Tag x={82} y={153} w={137} color={green}>
        지역 지도 작성
      </Tag>
      <Tag x={82} y={193} w={140} color={muted}>
        처리한 키프레임
      </Tag>
      <Tag x={82} y={233} w={137} color={red}>
        루프 닫기
      </Tag>
      <rect
        x="201"
        y="54"
        width="113"
        height="194"
        rx="9"
        stroke={faint}
        fill="var(--fr-body)"
      />
      <Tag x={257} y={78}>
        공유 지도
      </Tag>
      <Tag x={257} y={131}>
        키프레임
      </Tag>
      <Tag x={257} y={155}>
        지도점
      </Tag>
      <Tag x={257} y={179}>
        그래프
      </Tag>
      <Segment a={[201, 72]} b={[151, 72]} tip color={blue} />
      {[153, 233].map((y) => (
        <g key={y}>
          <Segment a={[201, y - 5]} b={[151, y - 5]} tip />
          <Segment a={[151, y + 5]} b={[201, y + 5]} tip />
        </g>
      ))}
    </Picture>
  )
}

function Essential() {
  const [i, set] = useState(1)
  return (
    <>
      <Switch value={i} set={set} options={["공동 관측", "루프 보정"]} />
      <Picture
        height={236}
        desc={
          i
            ? "신장 트리 세 변과 120점을 공유한 A와 C의 연결, 루프로 확인한 D와 A의 연결을 남깁니다."
            : "A와 B, B와 C, C와 D, A와 C, B와 D를 잇습니다. A와 D는 15점을 함께 보지 못했습니다."
        }
      >
        <Segment a={[57, 38]} b={[263, 38]} color={blue} width={3} />
        <Segment a={[263, 38]} b={[263, 188]} color={blue} width={3} />
        <Segment a={[263, 188]} b={[57, 188]} color={blue} width={3} />
        <Segment a={[57, 38]} b={[263, 188]} color={green} width={3} />
        {i ? (
          <Segment a={[57, 188]} b={[57, 38]} color={red} dashed width={3} />
        ) : (
          <Segment a={[263, 38]} b={[57, 188]} color={muted} />
        )}
        <Tag x={160} y={19} color={blue}>
          90
        </Tag>
        <Tag x={293} y={112} color={blue}>
          130
        </Tag>
        <Tag x={160} y={211} color={blue}>
          80
        </Tag>
        <Tag x={136} y={67} color={green}>
          120
        </Tag>
        {i ? (
          <Tag x={27} y={111} color={red}>
            루프
          </Tag>
        ) : (
          <Tag x={183} y={67}>
            17
          </Tag>
        )}
        <Tag x={57} y={38} w={36}>
          A
        </Tag>
        <Tag x={263} y={38} w={36}>
          B
        </Tag>
        <Tag x={263} y={188} w={36}>
          C
        </Tag>
        <Tag x={57} y={188} w={36}>
          D
        </Tag>
      </Picture>
    </>
  )
}
function RosEndpoints() {
  return (
    <Picture
      height={222}
      desc="보내는 쪽에서 속도 명령을 한 번 발행합니다. DDS에서 같은 토픽을 구독하는 두 노드가 각각 그 명령을 전달받습니다."
    >
      <Tag x={160} y={23} w={144}>
        명령 발행 노드
      </Tag>
      <Segment a={[160, 38]} b={[160, 69]} tip />
      <Tag x={160} y={84} w={185} color={blue}>
        DDS · DataWriter
      </Tag>
      {[75, 245].map((x, i) => (
        <g key={x}>
          <Segment a={[160, 99]} b={[x, 133]} tip color={blue} />
          <Tag x={x} y={148} w={134} color={blue}>
            DataReader
          </Tag>
          <Segment a={[x, 163]} b={[x, 184]} tip />
          <Tag x={x} y={199} w={134}>
            로봇 {i ? "B" : "A"} 구독 노드
          </Tag>
        </g>
      ))}
      <Tag x={160} y={121} w={92}>
        /cmd_vel
      </Tag>
    </Picture>
  )
}

function Voxels() {
  return (
    <Picture
      height={214}
      desc="카트를 옆에서 본 세로 열 두 곳에 0.75 m 높이의 점이 있습니다. 두 열을 바닥 칸 하나로 합치면 높이 정보가 사라집니다."
    >
      {[0, 1].map((k) => (
        <g key={k}>
          {[0, 1].map((j) => (
            <rect
              key={j}
              x={91 + k * 64}
              y={10 + j * 64}
              width={64}
              height={64}
              fill={j === 0 ? "var(--fr-body)" : "none"}
              stroke={faint}
            />
          ))}
        </g>
      ))}
      <rect x={91} y={169} width={128} height={32} rx={4} fill={red} />
      {[123, 187].map((x) => (
        <g key={x}>
          <circle cx={x} cy={42} r={6} fill={blue} />
          <Segment a={[x, 50]} b={[x, 165]} dashed tip />
        </g>
      ))}
      <Tag x={45} y={42} color={blue}>
        0.75 m
      </Tag>
      <Tag x={48} y={138}>
        바닥
      </Tag>
      <Tag x={269} y={42}>
        카트 옆면
      </Tag>
      <Tag x={267} y={185}>
        지도 한 칸
      </Tag>
    </Picture>
  )
}

const berkeley =
  "https://people.eecs.berkeley.edu/~pabbeel/cs287-fa13/slides/EKF_UKF.pdf#page="
const orb =
  "https://courses.cs.washington.edu/courses/csep576/21au/resources/ORB-SLAM_A_Versatile_and_Accurate_Monocular_SLAM_System.pdf#page="

const catalog = {
  pursuit: {
    title: "회전 중심에서 두 점까지의 길이는 같습니다",
    name: "Coulter, CMU-RI-TR-92-01, 5쪽 그림 1",
    href: "https://www.ri.cmu.edu/pub_files/pub3/coulter_r_craig_1992_1/coulter_r_craig_1992_1.pdf#page=11",
    note: "수업의 축에 맞춰 앞쪽을 x, 왼쪽을 y로 정했습니다. 길이는 m로 표시합니다. 점선은 직선거리이고 굽은 실선은 차가 달릴 길입니다.",
    Draw: Pursuit,
  },
  bicycle: {
    title: "앞바퀴가 가리키는 방향은 반지름과 직각입니다",
    name: "Snider, CMU-RI-TR-09-08, 8쪽 그림 9와 식 (1)",
    href: "https://www.ri.cmu.edu/pub_files/2009/2/Automatic_Steering_Methods_for_Autonomous_Automobile_Path_Tracking.pdf#page=15",
    note: "Snider의 L과 δ는 각각 수업의 축간거리와 조향각입니다. 위에서 계산한 반지름 5 m와 실습 차의 축간거리 2.79 m를 썼습니다.",
    Draw: Bicycle,
  },
  cells: {
    title: "바닥의 네 구역을 엣지 네 개로 바꿉니다",
    name: "Karapetyan 외, arXiv:1808.02541, 2쪽 그림 2",
    href: "https://arxiv.org/pdf/1808.02541#page=2",
    note: "논문의 구역 번호를 따르고 장애물을 직사각형 선반으로 정했습니다. 숫자는 구역 번호입니다. 선의 길이에는 이동 비용을 반영하지 않았습니다.",
    Draw: CoverageGraph,
  },
  projection: {
    title: "기울기에서 진행 방향 성분을 지웁니다",
    name: "Zucker 외, CHOMP, 1169쪽 그림 2와 1170쪽 식 (12)",
    href: "https://personalrobotics-files.cs.washington.edu/zucker2013chomp.pdf#page=6",
    note: "아래 손계산의 첫 점과 반지름 1인 기둥을 썼습니다. 비용이 커지는 쪽으로 ∇c를 그렸습니다. 화살표 길이와 거리의 축척은 다릅니다.",
    Draw: Projection,
  },
  cube: {
    title: "한 자리만 바꿔 여덟 꼭짓점을 돕니다",
    name: "영문 위키백과 Gray code, Mathematical puzzles 절",
    href: "https://en.wikipedia.org/w/index.php?title=Gray_code&oldid=1390039053#Mathematical_puzzles",
    note: "위 표의 세 자리 코드로 계산했습니다. 실선만 따라가면 다시 000입니다. 점선도 한 자리만 바뀌지만 이 순서에서는 쓰지 않습니다.",
    Draw: GrayCycle,
  },
  route: {
    title: "더 싼 길을 찾으면 C의 부모가 바뀝니다",
    name: "Illinois ECE 470, 20강 슬라이드 15~17 (PDF 17~19쪽)",
    href: "https://publish.illinois.edu/ece470-intro-robotics/files/2026/11/ECE470FA26Lec20.pdf#page=17",
    note: "강의의 여섯 노드와 비용을 썼습니다. 배치는 바꾸고 길이는 소수 첫째 자리까지 표시합니다. 굵은 선은 C까지 온 길이고 점선은 목표 G까지 남은 한 엣지입니다.",
    Draw: BetterRoute,
  },
  walk: {
    title: "출구에 먼저 닿을 확률을 이웃에서 읽습니다",
    name: "Doyle과 Snell, 12쪽 그림 3, 4와 20쪽 계산",
    href: "https://arxiv.org/pdf/math/0001057v1#page=12",
    note: "원문의 격자와 갱신 순서로 직접 계산했습니다. 전기 회로로 보면 E는 1 V, P는 0 V이고 모든 선의 저항이 같습니다.",
    Draw: Walk,
  },
  world: {
    title: "장애물을 변형하면 등고선도 함께 움직입니다",
    name: "Modern Robotics 2017년 5월 공개본 390쪽 10.6.2절과 391쪽 그림 10.22",
    href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=409",
    note: "교재는 장애물 다섯 개를 씁니다. 여기서는 장애물을 하나로 줄이고 수업에서 정한 함수의 등고선을 계산했습니다. 같은 색의 곡선도 높이가 다를 수 있습니다.",
    Draw: StarWorld,
  },
  balance: {
    title: "목표가 당기는 힘과 두 원이 밀어내는 힘을 더합니다",
    name: "Columbia, Potential Field Path Planning, 13쪽과 16쪽",
    href: "https://www.cs.columbia.edu/~allen/F17/NOTES/potentialfield.pdf#page=13",
    note: "강의의 힘의 균형을 수업의 두 원과 통로 폭 0.6으로 계산했습니다. 모든 화살표에 같은 힘 눈금을 썼습니다. 점선은 두 원의 중심을 가리킵니다.",
    Draw: Balance,
  },
  chain: {
    title: "위치가 달라지면 센서가 읽는 값도 달라집니다",
    name: "UC Berkeley CS 287, 2013년 EKF·UKF 강의 2쪽",
    href: berkeley + "2",
    note: "두 시각만 떼어 냈습니다. 화살표는 원인에서 결과로 향합니다. 이동 중에는 Q만큼, 센서가 읽을 때는 R만큼 오차 분산이 더해집니다.",
    Draw: KalmanChain,
  },
  slope: {
    title: "수평 접선이 놓친 거리 차이",
    name: "UC Berkeley CS 287, 2013년 EKF·UKF 강의 32쪽",
    href: berkeley + "32",
    note: "강의의 위로 볼록한 곡선을 수업의 거리 함수로 바꿨습니다. 점선은 세 위치 모두에서 1 m를 가리킵니다. 곡선에서는 양쪽 점이 더 높습니다.",
    Draw: FlatSlope,
  },
  corridor: {
    title: "같은 복도에서 다른 방으로 들어갑니다",
    name: "MIT 16.412J, Particle Filters, 5~6쪽과 11~12쪽",
    href: "https://web.mit.edu/16.412j/www/html/Advanced%20lectures/Slides/Hsaio_plinval_miller_ParticleFiltersPrint.pdf#page=6",
    note: "강의의 대칭 상황을 방 두 개로 줄였습니다. 방의 깊이와 센서 위치는 수업에서 정했습니다. 검은 선은 벽, 화살표는 선택한 방향의 측정 거리입니다.",
    Draw: Corridor,
  },
  again: {
    title: "A만 다시 봐도 C와 B의 분산이 줄어듭니다",
    name: "MIT 16.412J, Introduction to SLAM, 12~18쪽",
    href: "https://web.mit.edu/16.412j/www/html/lectures/L3_Introduction%20to%20SLAM.pdf#page=17",
    note: "강의에서 타원으로 나타낸 변화를 수업의 1차원 모델에서 계산했습니다. 막대는 위치 오차의 분산(m²)입니다.",
    Draw: Reobserve,
  },
  depth: {
    title: "멀리 있는 점일수록 두 화소가 가깝습니다",
    name: "Mur-Artal과 Tardós, ORB-SLAM2, 5쪽 III-A절과 6쪽 그림 3",
    href: "https://arxiv.org/pdf/1610.06475#page=6",
    note: "KITTI 01의 사진에 표시한 분류 기준을 수업의 네 점에 적용했습니다. 가로 막대의 길이는 시차입니다.",
    Draw: Stereo,
  },
  threads: {
    title: "추적과 지도 작성, 루프 닫기가 지도를 공유합니다",
    name: "Mur-Artal 외, ORB-SLAM, 워싱턴대 배포본 4쪽 그림 1",
    href: orb + "4",
    note: "세 작업 사이의 자료 전달만 골랐습니다. 아래쪽 두 작업이 진행되는 동안에도 추적은 다음 사진을 받을 수 있습니다.",
    Draw: OrbThreads,
  },
  essential: {
    title: "루프를 보정할 때 어떤 연결을 남길까요?",
    name: "Mur-Artal 외, ORB-SLAM, 워싱턴대 배포본 4쪽 그림 2와 5쪽 III-D절",
    href: orb + "4",
    note: "수업용 키프레임 네 장과 공유 점 수를 정했습니다. A, B, C, D를 차례로 잇는 굵은 선이 신장 트리입니다. 점선은 확인한 루프입니다.",
    Draw: Essential,
  },
  endpoints: {
    title: "한 명령을 두 노드가 듣습니다",
    name: "Lee 외, The Three Dimensions of ROS 2 Middleware, 3~4쪽 그림 1",
    href: "https://arxiv.org/pdf/2607.01304v1#page=4",
    note: "DDS를 쓰는 경우만 골랐습니다. 보내는 쪽과 받는 쪽의 연결을 수업의 두 로봇으로 표시했습니다. 화살표 수는 실제 네트워크 패킷 수와 다를 수 있습니다.",
    Draw: RosEndpoints,
  },
  voxels: {
    title: "세로로 쌓인 칸에서 바닥 칸으로",
    name: "Nav2 Lyrical, STVL 안내서 5절 RVIZ",
    href: "https://docs.nav2.org/lyrical/tutorials/general_tutorials/navigation2_with_stvl/#5-rviz",
    note: "수업의 warehouse.ply에서 y가 5.25 m인 두 점을 썼습니다. 입체 칸의 한 변은 그림에서 0.5 m로 정했습니다. 바닥 지도는 가로 1 m가 한 칸입니다.",
    Draw: Voxels,
  },
}

type Id = keyof typeof catalog
export const navFigureIds = Object.keys(catalog) as Id[]

export function NavSourceFigure({ id }: { id: Id | "encoder" | "bridges" }) {
  if (id === "bridges")
    return (
      <FrictionFigure label="쾨니히스베르크에서 다리 일곱 개 찾기">
        <img
          src={typeof bridges === "string" ? bridges : bridges.src}
          alt="파란 강을 가로지르는 자주색 다리 일곱 개가 보입니다. 가운데 작은 섬은 위와 아래로 두 개씩, 오른쪽으로 한 개가 이어집니다."
          loading="lazy"
          width={960}
          height={668}
          style={{
            width: "100%",
            maxWidth: 628,
            height: "auto",
            display: "block",
            margin: "0 auto 0.8rem",
          }}
        />
        <figcaption>
          Twotwos,{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Bridges_of_Konigsberg.png">
            Bridges of Konigsberg
          </a>{" "}
          (2025, Wikimedia Commons,{" "}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">
            CC BY-SA 4.0
          </a>
          ). Merian-Erben의 1652년 지도에 다리를 표시한 자료입니다. Commons가
          제공한 960화소판을 그대로 실었습니다.
        </figcaption>
      </FrictionFigure>
    )
  if (id === "encoder")
    return (
      <FrictionFigure label="13개 트랙을 쓰는 절대형 엔코더">
        <img
          src={typeof encoder === "string" ? encoder : encoder.src}
          alt="분해한 절대형 엔코더입니다. 위쪽 케이스에는 동심원 무늬 원판이 있고 아래쪽 녹색 기판에는 센서가 있습니다."
          loading="lazy"
          width={960}
          height={1840}
          style={{
            width: "100%",
            maxWidth: 340,
            height: "auto",
            display: "block",
            margin: "0 auto 0.8rem",
          }}
        />
        <figcaption>
          Mike1024 촬영, Dicklyon 명암 조정.{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Gray_code_rotary_encoder_13-track_opened.jpg">
            Gray code rotary encoder 13-track opened
          </a>{" "}
          (Wikimedia Commons, Public domain). 위쪽 원판에는 13개 트랙이
          있습니다. 아래 기판의 센서가 무늬를 읽습니다. 실습은 트랙을 세 개로
          줄였습니다.
        </figcaption>
      </FrictionFigure>
    )
  const { title, name, href, note, Draw } = catalog[id]
  return (
    <RebuiltFigure
      label={title}
      title={title}
      source={{ name, href }}
      note={note}
    >
      <Draw />
    </RebuiltFigure>
  )
}
