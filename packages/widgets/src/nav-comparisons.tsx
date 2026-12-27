"use client"

import { useState } from "react"
import {
  corridorDefault,
  corridorUpdate,
} from "@workspace/kinematics/particle-filter"
import {
  Segment,
  Tag,
  Picture,
  Switch,
  blue,
  red,
  green,
  muted,
  ink,
  type Point,
} from "./nav-figure-parts"
import { svgNum, svgPoints } from "./svg-number"
import { exitProbabilities } from "./nav-source-geometry"

function Planner() {
  const [step, set] = useState(0)
  const rows = [
    ["규칙으로 계획", "계획한 궤적", "궤적 검증", "제어기로 전달"],
    ["신경망의 후보 궤적들", "수정 후 첫 후보", "궤적 검증", "제어기로 전달"],
    [
      "여러 생성기의 후보 궤적들",
      "안전 조건 검사",
      "통과한 후보의 순위",
      "선택한 궤적을 제어기로 전달",
    ],
  ][step]!
  return (
    <>
      <Switch
        options={["기본 설정", "확산 모델", "설계안"]}
        value={step}
        set={set}
      />
      <Picture height={224} desc={rows.join(" → ")}>
        {rows.map((row, i) => (
          <g key={i}>
            <Tag
              x={160}
              y={26 + i * 56}
              w={232}
              color={i === 0 ? blue : i === 3 ? green : ink}
            >
              {row}
            </Tag>
            {i < 3 && (
              <Segment a={[160, 42 + i * 56]} b={[160, 66 + i * 56]} tip />
            )}
          </g>
        ))}
      </Picture>
    </>
  )
}

function Distances() {
  const [step, set] = useState(2)
  return (
    <>
      <Switch
        options={["장애물까지", "빈칸까지", "앞에서 뒤 빼기"]}
        value={step}
        set={set}
      />
      <Picture
        height={263}
        desc="가운데 세 줄 세 칸을 기둥으로 놓습니다. 두 거리 지도를 빼면 중심은 −2칸, 그 옆은 −1칸, 바로 바깥은 1칸입니다."
      >
        {Array.from({ length: 35 }, (_, k) => {
          const x = (k % 7) - 3,
            y = Math.floor(k / 7) - 2
          const dist = Math.hypot(
            Math.max(0, Math.abs(x) - 1),
            Math.max(0, Math.abs(y) - 1)
          )
          const back = Math.max(0, 2 - Math.max(Math.abs(x), Math.abs(y)))
          const d = step === 0 ? dist : step === 1 ? back : dist - back
          const cx = 160 + x * 44,
            cy = 136 + y * 44
          return (
            <g key={k}>
              <rect
                x={cx - 21}
                y={cy - 21}
                height="42"
                width="42"
                rx="4"
                fill={back ? red : blue}
                fillOpacity={svgNum(0.06 + 0.09 * Math.abs(d))}
              />
              <Tag x={cx} y={cy}>
                {Number(d.toFixed(2))}
              </Tag>
            </g>
          )
        })}
        <rect
          x="94"
          y="70"
          width="132"
          height="132"
          fill="none"
          stroke={red}
          strokeWidth="2"
        />
        <Tag x={160} y={13} color={red}>
          사각 테두리 안은 장애물
        </Tag>
        <Tag x={160} y={250}>
          칸 중심에서 잰 거리 (칸)
        </Tag>
      </Picture>
    </>
  )
}

function Boundary() {
  const p = exitProbabilities(40)
  return (
    <Picture
      height={222}
      desc="탈출구 여섯 점은 1 V, 경찰 세 점은 0 V로 고정합니다. 이웃을 잇는 저항이 모두 같으므로 내부 전압의 숫자는 탈출 확률과 같습니다."
    >
      {p.flatMap((row, j) =>
        row.map((value, i) => {
          if (value === null) return null
          const x = 28 + i * 66,
            y = 22 + j * 52
          const color = value === 1 ? green : value === 0 ? red : blue
          const label =
            value === 1 ? "1 V" : value === 0 ? "0 V" : value.toFixed(3)
          return (
            <g key={j * 5 + i}>
              {[0, 1].map((dir) => {
                const neighbor = p[j + dir]?.[i + 1 - dir]
                if (
                  typeof neighbor !== "number" ||
                  (value === neighbor && (value === 1 || value === 0))
                )
                  return null
                return (
                  <g
                    key={dir}
                    transform={
                      "translate(" + x + " " + y + ") rotate(" + 90 * dir + ")"
                    }
                  >
                    <polyline
                      fill="none"
                      stroke={muted}
                      strokeWidth="1.7"
                      points={
                        dir
                          ? "0,0 18,0 21,-5 24,5 28,-5 31,5 34,0 38,0"
                          : "0,0 26,0 29,-5 32,5 35,-5 38,5 40,0 47,0"
                      }
                    />
                  </g>
                )
              })}
              <Tag
                x={x}
                y={y}
                w={value === 1 || value === 0 ? 40 : 49}
                color={color}
              >
                {label}
              </Tag>
            </g>
          )
        })
      )}
      <Tag x={160} y={207}>
        꺾은선 하나가 저항 하나입니다.
      </Tag>
    </Picture>
  )
}

function Wheel() {
  const [step, set] = useState(1)
  const input = corridorUpdate({
    ...corridorDefault,
    r: [0.1, 0.5, 0.9][step]!,
  })
  function at(t: number, r: number): Point {
    return [
      160 + r * Math.sin(2 * Math.PI * t),
      121 - r * Math.cos(2 * Math.PI * t),
    ]
  }
  const selected = input.counts.flatMap((n, i) =>
    n ? [i + 1 + "번 × " + n] : []
  )
  return (
    <>
      <Switch
        value={step}
        set={set}
        options={["r = 0.1", "r = 0.5", "r = 0.9"]}
      />
      <Picture
        height={284}
        desc={
          "열두 시부터 시계 방향으로 가중치를 쌓습니다. 같은 간격의 여덟 화살표가 고른 후보는 " +
          selected.join(", ") +
          "입니다."
        }
      >
        {input.weights.map((w, i) => {
          const t = input.edges[i]!,
            end = input.edges[i + 1]!
          const [x, y] = at((t + end) / 2, 90)
          return (
            <g key={i}>
              <path
                d={
                  "M " +
                  svgPoints([at(t, 90)]) +
                  " A 90 90 0 0 1 " +
                  svgPoints([at(end, 90)])
                }
                stroke={i === 2 ? blue : i === 5 ? green : muted}
                strokeWidth="27"
                fill="none"
                strokeOpacity={0.23}
              />
              <Segment a={at(t, 75)} b={at(t, 105)} width={1.5} />
              {w > 0.02 && (
                <Tag x={x} y={y}>
                  {i + 1}
                </Tag>
              )}
            </g>
          )
        })}
        {input.draws.map(({ threshold }, j) => (
          <Segment
            key={j}
            color={j === 0 ? red : ink}
            a={at(threshold, 6)}
            b={at(threshold, 75)}
            width={j === 0 ? 4 : 2}
            tip
          />
        ))}
        <Tag x={160} y={245}>
          {selected.slice(0, 2).join(" · ")}
        </Tag>
        <Tag x={160} y={269}>
          {selected.slice(2).join(" · ")}
        </Tag>
      </Picture>
    </>
  )
}

function Loop() {
  const [step, set] = useState(0)
  const points: Point[] = [
    [64, 43],
    [244, 43],
    [244, 185],
    [64, 185],
    [64, 43],
  ]
  const drifted: Point[] = points.map(([x, y], i) => [x + 11 * i, y + 7 * i])
  return (
    <>
      <Switch options={["보정 전", "보정 후"]} value={step} set={set} />
      <Picture
        height={276}
        desc="사각 복도를 돌아왔을 때 출입구가 두 곳으로 기록됩니다. 네 구간에 같은 양의 보정을 나누면 두 기록이 한 점이 됩니다."
      >
        <polyline
          points={svgPoints(drifted)}
          fill="none"
          stroke={muted}
          strokeDasharray="5 4"
          strokeWidth="2"
        />
        <polyline
          points={svgPoints(step ? points : drifted)}
          fill="none"
          stroke={blue}
          strokeWidth="3"
        />
        {drifted.map(([x, y], i) => (
          <g key={i}>
            {step === 1 && i > 0 && (
              <Segment a={[x, y]} b={points[i]!} tip color={red} />
            )}
            <circle
              cx={step ? points[i]![0] : x}
              cy={step ? points[i]![1] : y}
              fill={i === 4 ? green : blue}
              r="5"
            />
          </g>
        ))}
        <Tag x={75} y={20} color={blue}>
          {step ? "출발과 복귀" : "출발"}
        </Tag>
        {step === 0 && (
          <Tag x={112} y={95} color={green}>
            복귀
          </Tag>
        )}
        <Tag x={160} y={140}>
          복도 안뜰
        </Tag>
        <Tag x={160} y={250}>
          {step ? "점선은 보정 전 기록입니다." : "네 구간의 오차가 쌓였습니다."}
        </Tag>
      </Picture>
    </>
  )
}

function Bell() {
  const [i, set] = useState(0)
  const sigma = [1, Math.SQRT2, 2][i]!
  const mu = i ? 100 : 0
  const density = (d: number) =>
    Math.exp(-0.5 * (d / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI))
  const point = (d: number): Point => [168 + 34 * d, 174 - 342 * density(d)]
  return (
    <>
      <Switch options={["교재", "센서 X", "센서 Y"]} value={i} set={set} />
      <Picture
        height={248}
        desc={
          "평균 " +
          mu +
          ", 표준편차 " +
          sigma.toFixed(2) +
          "인 정규 분포입니다. 정점에서 좌우로 표준편차만큼 떨어진 두 위치에서 곡선이 휘는 방향이 바뀝니다."
        }
      >
        <Segment a={[22, 174]} b={[310, 174]} />
        <Segment a={[22, 174]} b={[22, 23]} tip />
        <Tag x={40} y={11}>
          밀도
        </Tag>
        <polyline
          points={svgPoints(
            Array.from({ length: 161 }, (_, k) => point((k - 80) / 20))
          )}
          fill="none"
          stroke={blue}
          strokeWidth="3"
        />
        {[-sigma, 0, sigma].map((d) => {
          const [x, y] = point(d)
          return (
            <g key={d}>
              <Segment a={[x, y]} b={[x, 174]} dashed color={d ? red : blue} />
              <circle
                cx={svgNum(x)}
                cy={svgNum(y)}
                fill={d ? red : blue}
                r="4"
              />
              <Tag x={svgNum(x)} y={d ? 207 : 187} color={d ? red : blue}>
                {d ? Number((mu + d).toFixed(2)) : mu}
              </Tag>
            </g>
          )
        })}
        <Tag x={168} y={232}>
          {i ? "거리 (cm)" : "표준화한 값"} · σ ≈ {Number(sigma.toFixed(2))}
        </Tag>
      </Picture>
    </>
  )
}

const train = [-1, 0, 1]
const unseen = [-0.5, 0.5]
export const fits = [
  (_x: number) => 2 / 3,
  (x: number) => x * x,
  (x: number) => x * x + 2 * x * x * (1 - x * x),
].map((predict) => {
  const mse = (xs: number[]) =>
    xs.reduce((sum, x) => sum + (x * x - predict(x)) ** 2, 0) / xs.length
  return { predict, training: mse(train), check: mse(unseen) }
})

function Capacity() {
  const [i, set] = useState(1)
  const fit = fits[i]!
  const point = (x: number, y: number): Point => [166 + x * 126, 169 - y * 123]
  const line = (predict: (x: number) => number) =>
    svgPoints(
      Array.from({ length: 121 }, (_, k) => {
        const x = (k - 60) / 60
        return point(x, predict(x))
      })
    )
  return (
    <>
      <Switch options={["직선", "2차", "4차"]} value={i} set={set} />
      <Picture
        height={364}
        desc="점선은 정답 포물선입니다. 파란 선은 선택한 모델입니다. 2차와 4차가 모두 훈련점 셋을 지나지만 4차는 가운데에서 떨어진 두 검증점에서 어긋납니다."
      >
        <Segment a={[22, 169]} b={[307, 169]} tip />
        <Segment a={[166, 169]} b={[166, 12]} tip />
        <Tag x={15} y={46}>
          1
        </Tag>
        <polyline
          points={line((x) => x * x)}
          stroke={muted}
          strokeDasharray="4 4"
          strokeWidth="2"
          fill="none"
        />
        <polyline
          points={line(fit.predict)}
          stroke={blue}
          strokeWidth="3"
          fill="none"
        />
        {[...train, ...unseen].map((x, j) => {
          const [a, b] = point(x, x * x)
          return (
            <g key={x}>
              <Segment
                a={[a, b]}
                b={point(x, fit.predict(x))}
                dashed
                color={j < 3 ? ink : red}
              />
              {j < 3 ? (
                <circle cx={a} cy={b} r="5" />
              ) : (
                <rect
                  x={svgNum(a - 5)}
                  y={svgNum(b - 5)}
                  width="10"
                  height="10"
                  fill={red}
                />
              )}
              <Tag x={a} y={186}>
                {x}
              </Tag>
            </g>
          )
        })}
        <Tag x={160} y={212}>
          평균제곱오차
        </Tag>
        <Tag x={97} y={235}>
          ● 훈련
        </Tag>
        <Tag x={229} y={235} color={red}>
          ■ 검증
        </Tag>
        {fits.map(({ training, check }, k) => {
          const y = 260 + k * 38
          return (
            <g key={k}>
              {k === i && (
                <rect
                  x="4"
                  y={y - 18}
                  width="312"
                  height="36"
                  rx="6"
                  stroke={blue}
                  fill="none"
                />
              )}
              <Tag x={27} y={y}>
                {["직선", "2차", "4차"][k]}
              </Tag>
              {[training, check].map((err, n) => (
                <g key={n}>
                  <Tag x={98 + n * 130} y={y - 4} color={n === 0 ? ink : red}>
                    {err.toFixed(4)}
                  </Tag>
                  <rect
                    x={54 + n * 130}
                    y={y + 7}
                    width={svgNum(440 * err)}
                    height="6"
                    fill={n === 0 ? ink : red}
                  />
                </g>
              ))}
            </g>
          )
        })}
      </Picture>
    </>
  )
}

function Escape() {
  return (
    <Picture
      height={225}
      desc="두 장애물 앞에서 멈춘 로봇이 세 방향으로 새 걸음을 시험합니다. 오른쪽 아래의 점선은 이미 방문한 곳으로 향합니다."
    >
      <path
        d="M 158 16 Q 124 62 183 77 T 233 20 Z M 196 165 Q 160 200 216 217 L 260 204 Q 247 159 196 165"
        fill={muted}
        fillOpacity="0.26"
      />
      <Tag x={192} y={44}>
        장애물
      </Tag>
      <Tag x={213} y={192}>
        장애물
      </Tag>
      <path
        d="M 27 86 Q 48 69 67 95 T 135 110"
        fill="none"
        stroke={blue}
        strokeWidth="3"
      />
      <Tag x={27} y={62}>
        출발
      </Tag>
      <circle cx="27" cy="86" r="4" fill={blue} />
      <circle cx="135" cy="110" r="5" fill={red} />
      <Tag x={140} y={151}>
        정지
      </Tag>
      <circle cx="286" cy="129" r="5" fill={green} />
      <Tag x={286} y={155} color={green}>
        목표
      </Tag>
      <Segment a={[135, 110]} b={[94, 37]} tip color={blue} />
      <Segment a={[135, 110]} b={[72, 181]} tip color={blue} />
      <Segment a={[135, 110]} b={[257, 120]} tip color={blue} />
      <Segment a={[135, 110]} b={[184, 148]} tip dashed color={red} />
      <Tag x={72} y={204}>
        새 방향
      </Tag>
      <circle cx="184" cy="148" r="4" fill={red} />
      <Tag x={227} y={145} color={red}>
        방문함
      </Tag>
    </Picture>
  )
}

function Turn() {
  const [step, set] = useState(0)
  return (
    <>
      <Switch options={["돌리기 전", "목표 도착"]} value={step} set={set} />
      <Picture
        height={213}
        desc="위층을 돌리면 앞면의 가 표시와 오른쪽 면의 나 표시가 각각 아홉 칸씩 한 면을 채웁니다."
      >
        {[0, 1].map((face) => (
          <g key={face}>
            <Tag x={82 + 156 * face} y={17}>
              {face ? "오른쪽 면" : "앞면"}
            </Tag>
            {Array.from({ length: 9 }, (_, j) => {
              const side = j < 3 && !step ? face + 1 : face
              const x = 40 + 156 * face + 42 * (j % 3),
                y = 57 + 42 * Math.floor(j / 3)
              return (
                <g key={j}>
                  <rect
                    x={x - 19}
                    y={y - 19}
                    width="38"
                    height="38"
                    rx="4"
                    fill={[blue, green, red][side]}
                    fillOpacity={0.24}
                  />
                  <Tag x={x} y={y}>
                    {["가", "나", "다"][side]}
                  </Tag>
                </g>
              )
            })}
          </g>
        ))}
        <Tag x={160} y={190}>
          {step ? "남은 회전 0° · 도착 보상 5점" : "위층에 남은 회전 90°"}
        </Tag>
      </Picture>
    </>
  )
}

const gain = [-0.5, 0.25, -0.25]
export const covarianceFrames = [0, 1].map((frame) =>
  [
    [0.5, 0, 0.25],
    [0, 0.25, 0],
    [0.25, 0, 0.5],
  ].map((row, i) => row.map((v, j) => v - frame * gain[i]! * gain[j]!))
)

function Matrix() {
  const [step, set] = useState(0)
  return (
    <>
      <Switch options={["관측 전", "A 재관측 후"]} value={step} set={set} />
      <Picture
        height={258}
        desc="A를 다시 관측하면 B의 분산은 0.5에서 0.4375로 줄고, A와 B의 공분산은 0에서 0.0625로 커집니다."
      >
        {["로봇", "A", "B"].map((obj, i) => (
          <g key={i}>
            <Tag x={94 + 86 * i} y={21}>
              {obj}
            </Tag>
            <Tag x={26} y={67 + 61 * i}>
              {obj}
            </Tag>
            {covarianceFrames[step]![i]!.map((v, j) => {
              const x = 94 + 86 * j,
                y = 67 + 61 * i
              return (
                <g key={j}>
                  <rect
                    x={x - 40}
                    y={y - 28}
                    width="80"
                    height="56"
                    rx="6"
                    fill={blue}
                    fillOpacity={0.04 + 0.56 * v}
                    stroke={i === j ? blue : "none"}
                    strokeWidth="2"
                  />
                  <Tag x={x} y={y}>
                    {v}
                  </Tag>
                </g>
              )
            })}
          </g>
        ))}
        <Tag x={160} y={237}>
          테두리 안은 각 위치의 분산 (m²)
        </Tag>
      </Picture>
    </>
  )
}

export const visits: Point[] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [1, 2],
  [2, 2],
  [3, 2],
  [3, 3],
  [2, 3],
  [1, 3],
  [0, 3],
  [0, 2],
  [0, 1],
]
function Tiles() {
  const [step, set] = useState(0)
  return (
    <>
      <Switch
        options={["큰 칸과 트리", "작은 칸 따라 청소"]}
        value={step}
        set={set}
      />
      <Picture
        height={278}
        desc="오른쪽 위 큰 칸에만 장애물이 걸쳐 있습니다. 나머지 큰 칸 세 개의 중심을 연결한 트리를 감싸며 작은 칸 열두 개를 한 번씩 방문하고 돌아옵니다."
      >
        <rect
          x="160"
          y="10"
          width="116"
          height="116"
          fill={red}
          fillOpacity={0.15}
        />
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k}>
            <Segment
              a={[44, 10 + k * 58]}
              b={[276, 10 + k * 58]}
              dashed={k % 2 === 1}
            />
            <Segment
              a={[44 + k * 58, 10]}
              b={[44 + k * 58, 242]}
              dashed={k % 2 === 1}
            />
          </g>
        ))}
        <circle cx="248" cy="42" r="20" fill={red} />
        <Tag x={218} y={88}>
          제외
        </Tag>
        <polyline
          points="102,68 102,184 218,184"
          stroke={green}
          strokeWidth="4"
          fill="none"
        />
        {[
          [102, 68],
          [102, 184],
          [218, 184],
        ].map(([x, y], j) => (
          <circle key={j} cx={x} cy={y} r="7" fill={green} />
        ))}
        {step === 1 &&
          visits.map(([x, y], k) => {
            const [nx, ny] = visits[(k + 1) % visits.length]!
            return (
              <g key={k}>
                <circle cx={73 + x * 58} cy={39 + y * 58} r="4" fill={blue} />
                <Segment
                  a={[73 + x * 58, 39 + y * 58]}
                  b={[73 + nx * 58, 39 + ny * 58]}
                  color={blue}
                  tip
                  width={3}
                />
              </g>
            )
          })}
        <Tag x={160} y={261}>
          {step
            ? "작은 칸 12개를 지나는 순환 경로"
            : "큰 칸 3개를 이은 신장 트리"}
        </Tag>
      </Picture>
    </>
  )
}

function LowerBound() {
  const [step, set] = useState(0)
  return (
    <>
      <Switch options={["장애물", "회전하는 joint"]} value={step} set={set} />
      <Picture
        height={265}
        desc={
          step
            ? "300도에서 60도까지 0도를 지나면 12칸이고 반대로 가면 24칸입니다."
            : "장애물을 관통하는 직선은 실제 우회 경로보다 짧습니다."
        }
      >
        {step ? (
          <g>
            <circle
              cx="160"
              cy="124"
              r="88"
              stroke={muted}
              strokeWidth="2"
              fill="none"
            />
            {Array.from({ length: 36 }, (_, k) => {
              const theta = (k * Math.PI) / 18
              const p = (r: number): Point => [
                160 + r * Math.cos(theta),
                124 - r * Math.sin(theta),
              ]
              return <Segment key={k} a={p(82)} b={p(94)} color={ink} />
            })}
            <path
              d="M 204 200.21 A 88 88 0 0 0 204 47.79"
              fill="none"
              stroke={blue}
              strokeWidth="5"
            />
            <Tag x={274} y={124}>
              0°
            </Tag>
            <Tag x={232} y={26}>
              60°
            </Tag>
            <Tag x={232} y={224}>
              300°
            </Tag>
            <Tag x={199} y={124} color={blue}>
              12칸
            </Tag>
            <Tag x={118} y={124}>
              24칸
            </Tag>
          </g>
        ) : (
          <g>
            <circle cx="160" cy="143" r="53" fill={muted} fillOpacity={0.2} />
            <Tag x={160} y={169}>
              장애물
            </Tag>
            <Segment a={[28, 143]} b={[292, 143]} dashed color={red} />
            <polyline
              points="28,143 105,60 215,60 292,143"
              stroke={blue}
              strokeWidth="3"
              fill="none"
            />
            <Tag x={160} y={41} color={blue}>
              우회하는 길
            </Tag>
            <Tag x={28} y={168}>
              출발
            </Tag>
            <Tag x={292} y={168}>
              목표
            </Tag>
            <Tag x={160} y={221} color={red}>
              점선은 직선거리
            </Tag>
          </g>
        )}
      </Picture>
    </>
  )
}

export const navComparisons = {
  parallax: {
    title: "사진을 한 장 더 기다리는 이유",
    name: "Mur-Artal 외, ORB-SLAM, 워싱턴대 배포본 6쪽 그림 3",
    href: "https://courses.cs.washington.edu/courses/csep576/21au/resources/ORB-SLAM_A_Versatile_and_Accurate_Monocular_SLAM_System.pdf#page=6",
    note: "NewCollege의 영상에서 깊이를 구별하기 어려운 상황을 핀홀 카메라로 재구성했습니다. 이동량과 표식의 깊이는 수업에서 정했고 회전은 없습니다.",
    Draw: Parallax,
  },
  adjustment: {
    title: "서로 다른 센서로 같은 지도를 다듬기",
    name: "Mur-Artal과 Tardós, ORB-SLAM2, 4쪽 그림 2(a·b)",
    href: "https://arxiv.org/pdf/1610.06475#page=4",
    note: "두 입력에서 깊이를 구할 수 있는 특징점 하나가 처리되는 흐름을 골랐습니다. 아래쪽 화살표는 작업을 넘기는 순서입니다. 여러 사진의 처리는 겹칠 수 있습니다.",
    Draw: GlobalAdjustment,
  },
  planning: {
    title: "궤적을 누가 고를까요?",
    name: "Autoware Architecture 2.0, Data flow",
    href: "https://docs.autoware.org/main/design/autoware-architecture-v2/#data-flow",
    note: "두 실행 설정의 궤적 전달 경로와 선택기 설계안을 따로 그렸습니다. 궤적 검증을 통과한 경우를 보여 줍니다.",
    Draw: Planner,
  },
  signed: {
    title: "같은 칸에서 두 거리를 재면",
    name: "Zucker 외, CHOMP (2013), 1173쪽 그림 4(a·b)",
    href: "https://personalrobotics-files.cs.washington.edu/zucker2013chomp.pdf#page=10",
    note: "논문 4.1절의 거리 계산을 한 변이 세 칸인 정사각형에 적용했습니다. 수업의 원기둥 둘레에서 잰 거리는 실습에서 따로 계산합니다.",
    Draw: Distances,
  },
  circuit: {
    title: "탈출 확률을 전압으로 읽기",
    name: "Doyle과 Snell, Random walks and electric networks, 12쪽 그림 4",
    href: "https://arxiv.org/pdf/math/0001057v1#page=12",
    note: "전지와 바깥 배선은 각 단자의 전압으로 표시했습니다. 내부 다섯 점은 이웃 평균을 40회 갱신한 뒤 V 단위로 소수 셋째 자리까지 나타냈습니다.",
    Draw: Boundary,
  },
  wheel: {
    title: "띠를 둥글게 말아 다시 뽑기",
    name: "UC Berkeley CS 287 (2019), Particle Filters, 27~28쪽",
    href: "https://people.eecs.berkeley.edu/~pabbeel/cs287-fa19/slides/Lec14-particle-filters.pdf#page=27",
    note: "등간격으로 뽑는 원판에 수업의 복도에서 구한 가중치 여덟 개를 넣었습니다. 폭이 매우 좁은 1번과 8번은 번호만 생략했습니다.",
    Draw: Wheel,
  },
  closeLoop: {
    title: "한 출입구로 두 기록을 합치기",
    name: "Mur-Artal 외, ORB-SLAM, 워싱턴대 배포본 9쪽 그림 5",
    href: "https://courses.cs.washington.edu/courses/csep576/21au/resources/ORB-SLAM_A_Versatile_and_Accurate_Monocular_SLAM_System.pdf#page=9",
    note: "NewCollege의 지도와 궤적을 사각 복도 예로 바꾸었습니다. 이동 오차만 네 구간에 똑같이 나누었습니다. 논문의 최적화 결과는 아닙니다.",
    Draw: Loop,
  },
  normal: {
    title: "종 모양 곡선에서 표준편차 찾기",
    name: "Goodfellow·Bengio·Courville, Deep Learning 웹판, 62쪽 그림 3.1",
    href: "https://www.deeplearningbook.org/contents/prob.html#pfc",
    note: "정규 분포의 식으로 평균 양옆 네 눈금까지 그렸습니다. 센서 X와 Y에서는 수업 표의 평균과 분산을 가진 정규 분포를 가정합니다.",
    Draw: Bell,
  },
  capacity: {
    title: "훈련점 사이를 어떻게 이을까요?",
    name: "Goodfellow·Bengio·Courville, Deep Learning 웹판, 5.2절 그림 5.2와 그림 5.3",
    href: "https://www.deeplearningbook.org/contents/ml.html#pf10",
    note: "교재의 9차 다항식을 계산하기 쉬운 4차식으로 바꾸고 훈련점 세 개와 검증점 두 개를 정했습니다. 막대 길이는 각 집합에서 직접 구한 평균제곱오차입니다.",
    Draw: Capacity,
  },
  escape: {
    title: "지나온 곳을 기억하며 다음 방향 찾기",
    name: "Columbia, Potential Field Methods, 17쪽",
    href: "https://www.cs.columbia.edu/~allen/F17/NOTES/potentialfield.pdf#page=17",
    note: "두 장애물 앞에 멈춘 점에서 세 방향을 시험하는 상황입니다. 화살표는 움직일 후보를 나타냅니다. 길이에 힘의 크기나 확률을 담지는 않았습니다.",
    Draw: Escape,
  },
  quarterTurn: {
    title: "목표까지 위층 한 번",
    name: "OpenAI 외, Solving Rubik’s Cube with a Robot Hand, 4쪽 그림 3(b)",
    href: "https://arxiv.org/pdf/1910.07113v1#page=4",
    note: "손과 큐브를 함께 보여 주는 원문에서 큐브의 현재 상태와 목표를 골랐습니다. 두 면을 펼치고 각 색에 글자를 붙였습니다.",
    Draw: Turn,
  },
  matrix: {
    title: "B를 보지 않아도 달라지는 칸 찾기",
    name: "MIT 16.412J, Introduction to SLAM, 19쪽",
    href: "https://web.mit.edu/16.412j/www/html/lectures/L3_Introduction%20to%20SLAM.pdf#page=19",
    note: "상태와 공분산의 블록 배열에서 각 위치를 한 좌표로 줄였습니다. 이 수업의 세 위치에 대해 계산한 값이며 모든 칸의 단위는 m²입니다.",
    Draw: Matrix,
  },
  tiles: {
    title: "큰 칸 하나를 빼고 트리 둘레 걷기",
    name: "Gabriely와 Rimon, Spanning-Tree Based Coverage of Continuous Areas by a Mobile Robot, 그림 1과 그림 2",
    href: "https://www.cs.cmu.edu/~motionplanning/papers/sbp_papers/integrated4/gabriely_spanning.pdf#page=4",
    note: "논문 3~4쪽의 작업 영역을 큰 칸 네 개로 줄였습니다. 점선은 청소 폭에 맞춘 작은 칸의 경계입니다.",
    Draw: Tiles,
  },
  lowerBound: {
    title: "직선거리와 돌아가는 길",
    name: "Illinois ECE 470, 20강 슬라이드 13",
    href: "https://publish.illinois.edu/ece470-intro-robotics/files/2026/11/ECE470FA26Lec20.pdf#page=15",
    note: "직선과 우회 경로를 비교한 뒤 각도에 대한 슬라이드의 설명을 수업의 36칸 원으로 그렸습니다. 우회 경로는 가능한 경로 한 가지입니다.",
    Draw: LowerBound,
  },
}

function Parallax() {
  const [i, set] = useState(0)
  const baseline = [0.01, 0.12][i]!
  return (
    <>
      <Switch options={["1 cm 이동", "12 cm 이동"]} value={i} set={set} />
      <Picture
        height={234}
        desc="카메라가 오른쪽으로 1 cm 움직이면 두 표식의 이동량은 1픽셀만큼 다릅니다. 12 cm 움직이면 차이가 12픽셀로 커집니다."
      >
        <Tag x={160} y={20}>
          두 번째 사진에서 왼쪽으로 밀린 양
        </Tag>
        {[2, 4].map((z, k) => {
          const shift = (400 * baseline) / z
          return (
            <g key={z}>
              <Tag x={69} y={58 + 77 * k}>
                깊이 {z} m
              </Tag>
              <Tag x={226} y={58 + 77 * k}>
                {shift}픽셀
              </Tag>
              <Segment
                a={[35, 87 + 77 * k]}
                b={[284, 87 + 77 * k]}
                color={muted}
                width={1}
              />
              <Segment
                a={[284, 87 + 77 * k]}
                b={[284 - 10 * shift, 87 + 77 * k]}
                tip
                width={4}
                color={k ? green : blue}
              />
            </g>
          )
        })}
        <Segment a={[284, 70]} b={[284, 185]} dashed />
        <Tag x={160} y={209}>
          두 이동량의 차이 {100 * baseline}픽셀
        </Tag>
      </Picture>
    </>
  )
}

function GlobalAdjustment() {
  const [i, set] = useState(0)
  return (
    <>
      <Switch options={["스테레오", "RGB-D"]} value={i} set={set} />
      <Picture
        height={320}
        desc="좌우 영상이나 색과 깊이 영상을 공통 관측 형식으로 바꿉니다. 세 작업이 돌아가고 루프가 닫히면 전체 번들 조정을 별도로 시작할 수 있습니다."
      >
        <Tag x={160} y={22}>
          {i ? "색 영상과 깊이 영상" : "좌우 카메라의 영상"}
        </Tag>
        <Segment a={[160, 38]} b={[160, 59]} tip />
        <Tag x={160} y={74} w={246} color={blue}>
          {i ? "깊이로 오른쪽 좌표를 계산" : "오른쪽에서 대응점 찾기"}
        </Tag>
        <Segment a={[160, 89]} b={[160, 118]} tip />
        <Tag x={160} y={133} w={246}>
          좌표를 추적에 전달
        </Tag>
        <Segment a={[160, 148]} b={[160, 179]} tip />
        <Tag x={160} y={194} w={246}>
          지역 지도 작성
        </Tag>
        <Segment a={[160, 209]} b={[160, 237]} tip />
        <Tag x={160} y={252} w={246}>
          루프 닫기
        </Tag>
        <Segment a={[160, 267]} b={[160, 281]} tip />
        <Tag x={160} y={296} w={246} color={green}>
          별도 작업으로 전체 번들 조정
        </Tag>
      </Picture>
    </>
  )
}
