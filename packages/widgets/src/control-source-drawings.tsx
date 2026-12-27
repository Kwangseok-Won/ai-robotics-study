import { lessonPlots } from "./control-lesson-plots"
import { jointIterations } from "@workspace/kinematics/osqp"
import { planWeights, throughKnots } from "@workspace/kinematics/cart-pole-mppi"
import {
  batchAt,
  upperProbability,
} from "@workspace/kinematics/policy-gradient"

import { arrow } from "./friction-shared"
import { svgNum, svgPoints, svgCircle } from "./svg-number"

const blue = "var(--fr-normal)"
const rose = "var(--fr-force)"
const guide = "var(--fr-faint)"

function tip(x: number, y: number, endX: number, endY: number, color = blue) {
  const a = arrow([x, y], [endX, endY], 9)
  if (!a) return null
  return (
    <g fill={color}>
      <line {...a.line} stroke={color} strokeWidth={2.5} />
      <polygon points={a.head} />
    </g>
  )
}

function LocalForces() {
  return (
    <g textAnchor="middle">
      <text x="164" y="18">
        구슬의 변위
      </text>
      <path d="M13 60H315" stroke={guide} strokeDasharray="4 4" />
      {[72, 164, 256].map((x, i) => (
        <g key={x}>
          <circle
            cx={x}
            cy={i === 1 ? 38 : 60}
            r={8}
            fill={i === 1 ? rose : blue}
          />
          <text x={x} y="94">
            {["왼쪽 0", "가운데 1", "오른쪽 0"][i]}
          </text>
        </g>
      ))}
      <path d="M80 59L155 40M173 40L248 59" stroke={blue} strokeWidth="2" />
      {tip(164, 49, 164, 77, rose)}
      <text x="164" y="127">
        줄의 작은 조각에 걸리는 장력
      </text>
      <path
        d="M30 180L128 150Q164 139 200 150L298 180"
        stroke={guide}
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M128 150Q164 139 200 150"
        stroke={rose}
        strokeWidth="5"
        fill="none"
      />
      {tip(128, 150, 55, 172)}
      {tip(200, 150, 273, 172)}
      {tip(164, 152, 164, 196, rose)}
      <text x="82" y="194">
        왼쪽 당김
      </text>
      <text x="246" y="194">
        오른쪽 당김
      </text>
    </g>
  )
}

function Thermal() {
  const power = (torque: number, ratio: number) => 0.494 * (torque / ratio) ** 2
  return (
    <>
      <text x="12" y="21">
        발열량 (W) · 모터 온도 25 °C
      </text>
      {[1, 1.917].map((ratio, i) => (
        <g key={ratio} transform={`translate(0 ${i * 91})`}>
          <text x="12" y="47">
            {i === 0 ? "엉덩이·허벅지" : "종아리"}
          </text>
          {[5, 10].map((t, j) => {
            const p = power(t, ratio)
            return (
              <g key={t} transform={`translate(0 ${j * 27})`}>
                <text x="73" y="71" textAnchor="end">
                  {t} N·m
                </text>
                <rect
                  x="83"
                  y="58"
                  width={svgNum(3.7 * p)}
                  height="15"
                  fill={j ? rose : blue}
                />
                <text x={svgNum(90 + 3.7 * p)} y="71">
                  {(Math.round(10 * p) / 10).toFixed(1)}
                </text>
              </g>
            )
          })}
        </g>
      ))}
    </>
  )
}

// A shared time axis. Steps in the input do not cause jumps in the angle.
function Lane() {
  const times = [1, 2, 3]
  return (
    <g textAnchor="middle">
      {times.map((t, i) => (
        <g key={t}>
          <text x={120 + i * 78} y="17">
            {t}초{i === 1 ? " 직후" : ""}
          </text>
          <path
            d={`M${120 + i * 78} 22v176`}
            stroke={guide}
            strokeDasharray="3 4"
          />
        </g>
      ))}
      {[
        { label: "각도 (°)", v: [-0.6, -1.5, -0.5], zero: 28, gain: 17 },
        { label: "거리 (m)", v: [0.95, 0.54, 0.1], zero: 128, gain: 35 },
        { label: "명령 (°/s)", v: [-1, 1, 1], zero: 177, gain: 17 },
      ].map(({ label, v, zero, gain }, j) => (
        <g key={label}>
          <text x="41" y={48 + j * 65}>
            {label}
          </text>
          <path d={`M84 ${zero}H309`} stroke={guide} />
          {v.map((a, i) => {
            const x = 120 + i * 78
            const y = svgNum(zero - a * gain)
            return (
              <g key={i}>
                <line
                  x1={x}
                  y1={zero}
                  x2={x}
                  y2={y}
                  stroke={a < 0 ? rose : blue}
                  strokeWidth="6"
                />
                <circle cx={x} cy={y} r="5" fill={a < 0 ? rose : blue} />
                <text x={x + 11} y={y + 5} textAnchor="start">
                  {a > 0 && j === 2 ? "+" : ""}
                  {a}
                </text>
              </g>
            )
          })}
        </g>
      ))}
    </g>
  )
}

function Backward() {
  return (
    <g textAnchor="middle">
      <text x="164" y="21">
        실행 순서
      </text>
      {[4, 8 / 3, 8 / 3].map((x, i) => (
        <g key={i}>
          <circle
            cx={48 + 116 * i}
            cy={67}
            r="31"
            fill="none"
            stroke={blue}
            strokeWidth="2"
          />
          <text x={48 + 116 * i} y="72">
            {x === 4 ? "4°" : "8/3°"}
          </text>
          <text x={48 + 116 * i} y="119">
            {["시작", "한 칸 뒤", "끝"][i]}
          </text>
        </g>
      ))}
      {tip(80, 67, 131, 67)}
      {tip(196, 67, 247, 67)}
      <text x="106" y="55">
        −4/3°
      </text>
      <text x="222" y="55">
        0°
      </text>
      {tip(280, 151, 164, 151, rose)}
      {tip(164, 151, 48, 151, rose)}
      <text x="280" y="175">
        P₂ = 0
      </text>
      <text x="164" y="175">
        P₁ = 1
      </text>
      <text x="48" y="175">
        P₀ = 5/3
      </text>
      <text x="164" y="202">
        남은 비용의 계수를 구하는 순서
      </text>
    </g>
  )
}

function Projection() {
  const steps = jointIterations(1.5, false).slice(1, 3)
  const position = (v: number) => svgNum(23 + 310 * (v + 1.9))
  return (
    <>
      <text x="12" y="19">
        첫 입력 (°) · 하한 주변 확대
      </text>
      <rect
        x={position(-1.5)}
        y="30"
        width="164"
        height="143"
        fill={guide}
        opacity=".42"
      />
      <text x="203" y="49">
        허용 범위
      </text>
      <path d="M147 30V179" stroke={blue} strokeDasharray="4 3" />
      <text x="147" y="196" textAnchor="middle">
        하한 −1.5
      </text>
      {steps.map(({ step, x, z }) => {
        const from = position(x[0])
        const to = position(z[0]!)
        const y = step === 1 ? 84 : 146
        return (
          <g key={step}>
            <text x="17" y={y - 19}>
              {step}회 · {x[0].toFixed(4)}
            </text>
            <path d={`M17 ${y}H${to + 11}`} stroke={guide} />
            <circle cx={from} cy={y} r="5" fill={rose} />
            {step === 2 && tip(from + 5, y, to - 9, y)}
            <circle
              cx={to}
              cy={y}
              r="9"
              stroke={blue}
              strokeWidth="2"
              fill="none"
            />
            <text x={to + 17} y={y + 5}>
              {step === 1 ? "그대로" : "−1.5"}
            </text>
          </g>
        )
      })}
    </>
  )
}

function Credit() {
  return (
    <g textAnchor="middle">
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(0 ${106 * i})`}>
          <text x="164" y="16">
            {i === 0 ? "첫 배송 · 도착할 때" : "둘째 배송 · 출발할 때"}
          </text>
          <rect
            x="4"
            y="32"
            width="95"
            height="56"
            rx="6"
            fill="none"
            stroke={blue}
            strokeWidth="2"
          />
          <text x="51" y="55">
            {i === 0 ? "U" : "S"}
          </text>
          <text x="51" y="76">
            {i === 0 ? "0 → 2" : "0 → 0.9"}
          </text>
          <rect
            x="229"
            y="32"
            width="95"
            height="56"
            rx="6"
            fill={guide}
            opacity=".48"
          />
          <text x="276" y="55">
            {i === 0 ? "도착" : "U"}
          </text>
          <text x="276" y="76">
            {i === 0 ? "가치 0" : "가치 2"}
          </text>
          {tip(107, 49, 221, 49)}
          {tip(221, 68, 107, 68, rose)}
          <text x="164" y="41">
            보상 {i === 0 ? "4" : "0"}
          </text>
          <text x="164" y="88">
            목표 {i === 0 ? "4" : "1.8"}
          </text>
        </g>
      ))}
    </g>
  )
}

function ClipScores() {
  return (
    <>
      <text x="13" y="22">
        평균 점수 · 무작위 정책이 0
      </text>
      <path d="M163 34v153" stroke="currentColor" />
      {[-0.39, 0.76, 0.82, 0.7].map((n, i) => (
        <g key={n} transform={`translate(0 ${i * 39})`}>
          <text x="11" y="55">
            {i === 0 ? "제한 없음" : "폭 0." + i}
          </text>
          <rect
            x={svgNum(163 + 135 * Math.min(0, n))}
            y="40"
            width={svgNum(Math.abs(n) * 135)}
            height="19"
            fill={i === 2 ? rose : blue}
          />
          <text x={n < 0 ? 170 : svgNum(169 + n * 135)} y="55">
            {n.toFixed(2)}
          </text>
        </g>
      ))}
      <text x="163" y="203" textAnchor="middle">
        0
      </text>
    </>
  )
}

function Grasp() {
  const rewards = [0.125, 0.25, 1]
  return (
    <g textAnchor="middle">
      {["다가가기", "들어 올리기", "쌓기"].map((label, i) => (
        <g key={label} transform={`translate(${i * 108} 0)`}>
          <text x="56" y="21">
            {label}
          </text>
          <path d="M10 139H102" stroke="currentColor" />
          <rect x="62" y="108" width="38" height="31" rx="2" fill={blue} />
          <g transform={`translate(${i === 2 ? 49 : 0} ${[0, -55, -31][i]})`}>
            <rect x="13" y="108" width="38" height="31" rx="2" fill={rose} />
            <path
              d={i === 0 ? "M4 94V63H60V94" : "M9 126V88H55V126"}
              stroke="currentColor"
              fill="none"
              strokeWidth={4}
            />
          </g>
          <text x="56" y="175" fontWeight="bold">
            {rewards[i]}점
          </text>
        </g>
      ))}
      <text x="164" y="202">
        단계별 보상 조건
      </text>
    </g>
  )
}

export function gibbsAngle(n: number, t: number) {
  let value = 0.5
  for (let i = 0; i < n; i++) {
    const k = 2 * i + 1
    value += ((2 / Math.PI) * Math.sin(k * Math.PI * t)) / k
  }
  return value * 60
}

function Gibbs() {
  const y = (value: number) => svgNum(160 - 3.25 * (value - 30))
  return (
    <>
      <text x="14" y="20">
        명령 (°)
      </text>
      <path d="M44 33V160H307" stroke="currentColor" fill="none" />
      <path
        d={`M44 ${y(60)}H307`}
        stroke="currentColor"
        strokeDasharray="3 4"
      />
      {[30, 60].map((v) => (
        <text key={v} x="34" y={y(v) + 5} textAnchor="end">
          {v}
        </text>
      ))}
      {[10, 50].map((n, j) => (
        <g key={n}>
          <polyline
            points={svgPoints(
              Array.from(
                { length: 261 },
                (_, i) => [44 + i, y(gibbsAngle(n, i / 2000))] as const
              )
            )}
            fill="none"
            stroke={j === 0 ? blue : rose}
            strokeWidth="2.4"
          />
          <circle
            {...svgCircle([44 + 1000 / n, y(gibbsAngle(n, 0.5 / n))], 4.5)}
            fill={j === 0 ? blue : rose}
          />
          <text x="172" y={112 + 24 * j} fill={j === 0 ? blue : rose}>
            {n}개 · {500 / n} ms
          </text>
        </g>
      ))}
      {[0, 10, 50, 100].map((t) => (
        <text key={t} x={44 + 2 * t} y="180" textAnchor="middle">
          {t}
        </text>
      ))}
      <text x="306" y="203" textAnchor="end">
        시간 (ms)
      </text>
    </>
  )
}

function Samples() {
  const anchors = [0, 1, -1, 0]
  return (
    <>
      <text x="14" y="19">
        네 점을 잇는 세 방법
      </text>
      {["직전 값", "직선", "3차 곡선"].map((label, j) => (
        <g key={label} transform={`translate(0 ${55 * j})`}>
          <text x="12" y="63">
            {label}
          </text>
          <path d="M90 58H314" stroke={guide} />
          <polyline
            fill="none"
            stroke={blue}
            strokeWidth={2.5}
            points={svgPoints(
              j === 0
                ? [
                    [95, 58],
                    [165, 58],
                    [165, 37],
                    [235, 37],
                    [235, 79],
                    [305, 79],
                    [305, 58],
                  ]
                : j === 1
                  ? anchors.map((v, k) => [95 + 70 * k, 58 - 21 * v] as const)
                  : throughKnots(anchors).map(
                      (v, k) => [95 + (210 * k) / 39, 58 - 21 * v] as const
                    )
            )}
          />
          {anchors.map((v, i) => (
            <circle
              key={i}
              cx={95 + i * 70}
              cy={58 - 21 * v}
              r={4}
              fill={rose}
            />
          ))}
        </g>
      ))}
      <text x="313" y="206" textAnchor="end">
        시각 →
      </text>
    </>
  )
}

function Mix() {
  const costs = [319, 126, 1333, 3527]
  const weights = planWeights(costs, 0.1)
  const force = weights.reduce((sum, w, i) => sum + 20 * i * w, 0)
  return (
    <>
      <text x="10" y="19">
        첫 힘
      </text>
      <text x="92" y="19">
        비용
      </text>
      <text x="183" y="19">
        정규화한 가중치
      </text>
      {weights.map((weight, i) => (
        <g key={i} transform={`translate(0 ${i * 30})`}>
          <text x="10" y="45">
            {i * 20} N
          </text>
          <text x="124" y="45" textAnchor="end">
            {costs[i]}
          </text>
          <rect
            x="144"
            y="32"
            width={svgNum(175 * weight)}
            height="15"
            fill={i === 1 ? rose : blue}
          />
          <text x="314" y="45" textAnchor="end">
            {weight.toFixed(3)}
          </text>
        </g>
      ))}
      <path d="M9 151H317" stroke={guide} />
      <text x="10" y="178" fill={rose}>
        최저 비용 후보
      </text>
      <text x="10" y="200" fill={rose}>
        20 N
      </text>
      <text x="188" y="178" fill={blue}>
        식 (2)의 가중 평균
      </text>
      <text x="188" y="200" fill={blue}>
        {force.toFixed(1)} N
      </text>
    </>
  )
}

function Surrogate() {
  const scores = Array.from({ length: 101 }, (_, i) =>
    batchAt(upperProbability((i / 100) * Math.log(4)))
  )
  const y = (v: number) => svgNum(163 - v * 112)
  return (
    <>
      <text x="13" y="21">
        두 표본의 평균 점수
      </text>
      <path d="M59 33V163H308" stroke="currentColor" fill="none" />
      {[0, 0.36, 1.08].map((n) => (
        <g key={n}>
          <path d={`M59 ${y(n)}H308`} stroke={guide} strokeDasharray="4 4" />
          <text x="50" y={y(n) + 4} textAnchor="end">
            {n}
          </text>
        </g>
      ))}
      {(["raw", "mean"] as const).map((key, i) => (
        <polyline
          key={key}
          fill="none"
          stroke={i ? blue : rose}
          strokeWidth="3"
          strokeDasharray={i ? "6 4" : undefined}
          points={svgPoints(scores.map((s, k) => [59 + 2.45 * k, y(s[key])]))}
        />
      ))}
      <text x="153" y="56" fill={rose}>
        제한 없음
      </text>
      <text x="218" y="115" fill={blue}>
        폭 0.2
      </text>
      <text x="59" y="181">
        0
      </text>
      <text x="304" y="181" textAnchor="end">
        1
      </text>
      <text x="179" y="202" textAnchor="middle">
        정책 매개변수를 바꾼 비율
      </text>
    </>
  )
}

export const controlDrawings = {
  ...lessonPlots,
  mix: {
    title: "가장 싼 후보를 뽑을 때와 섞을 때",
    source: {
      name: "Alvarez-Padilla 외, arXiv:2409.10469v1, 2쪽 그림 2 및 식 (2)",
      href: "https://arxiv.org/pdf/2409.10469v1#page=2",
    },
    alt: "가장 가중치가 큰 후보의 힘은 20뉴턴입니다. 네 후보를 가중 평균한 힘은 13.3뉴턴입니다.",
    note: "원문 그림 설명에서는 최저 비용 후보를 고릅니다. 식 (2)와 3쪽 알고리즘 1에서는 가중 평균을 씁니다. 수업의 네 후보와 온도 0.1로 두 결과를 비교했습니다. 마지막 가중치는 반올림해서 0.000으로 보입니다.",
    Diagram: Mix,
  },
  surrogate: {
    title: "정책을 바꾸는 도중에 평균 점수는 어떻게 달라질까요?",
    source: {
      name: "Schulman 외, arXiv:1707.06347v2, 4쪽 그림 2와 3쪽 식 (7)",
      href: "https://arxiv.org/pdf/1707.06347v2#page=4",
    },
    alt: "위 길 확률이 50퍼센트에서 80퍼센트까지 커지는 동안 제한 없는 점수는 0에서 1.08까지 오르고, 제한한 점수는 0.36에서 멈춥니다.",
    note: "원문의 Hopper 실험과 달리 수업의 두 배송 기록을 썼습니다. 가로축을 따라 θ를 0에서 ln 4까지 일정하게 늘리면 위 길 확률은 50%에서 80%까지 커집니다. 확률이 60%를 넘으면 점선은 수평입니다.",
    Diagram: Surrogate,
  },
  localForces: {
    title: "이웃이 가운데를 끌어당기는 힘",
    source: {
      name: "Gershenfeld, MIT MAS.864, 37쪽과 38쪽 그림 5.1·5.2와 식 (5.5)",
      href: "https://fab.cba.mit.edu/classes/864.23/text/Partial_Differential_Equations.pdf#page=2",
    },
    alt: "위에서는 두 이웃보다 높은 구슬이 아래로 가속합니다. 아래에서는 짧은 줄의 양쪽 끝을 비스듬히 당기는 두 힘의 세로 성분이 모두 아래를 향합니다.",
    note: "변위 0, 1, 0은 수업에서 정했습니다. 위에서는 이웃 차이가 −2입니다. 아래에서도 양쪽 장력의 세로 성분을 더하면 봉우리가 내려갑니다. 화살표는 힘의 방향만 표시합니다.",
    Diagram: LocalForces,
  },
  thermal: {
    title: "토크를 두 배로 높이면 모터가 내는 열은 어떻게 달라질까요?",
    source: {
      name: "Ségas 외, arXiv:2611.22231v1, 8쪽 표 II 및 3쪽 식 (1)",
      href: "https://arxiv.org/pdf/2611.22231v1#page=8",
    },
    alt: "엉덩이와 허벅지의 각 모터는 5와 10 뉴턴미터에서 약 12.4와 49.4 와트, 종아리는 약 3.4와 13.4 와트입니다.",
    note: "수업에서 정한 두 토크로 줄열만 계산했습니다. 종아리 모터는 토크를 추가 감속비 1.917로 나눈 뒤 제곱합니다. 발열량은 네 배가 되지만 냉각 효과에 따라 온도 상승 폭은 달라집니다.",
    Diagram: Thermal,
  },
  lane: {
    title: "명령이 바뀐 순간에도 남아 있는 방향각",
    source: {
      name: "Gorinevsky, Stanford EE392m, 14-25쪽",
      href: "https://web.stanford.edu/class/archive/ee/ee392m/ee392m.1056/Lecture14_MPC.pdf#page=25",
    },
    alt: "2초 직후에는 명령이 양수이지만 방향각은 약 −1.5도이고 중앙까지 약 0.54미터가 남습니다. 3초에는 그 거리가 0.1미터로 줄어듭니다.",
    note: "바로 위 표의 근삿값 세 열을 각각 0에서 시작하는 막대로 그렸습니다. 가운데 열에서 아래쪽 명령이 위로 바뀌어도 맨 위 각도는 여전히 음수입니다.",
    Diagram: Lane,
  },
  backward: {
    title: "명령은 앞으로 보내고 비용은 뒤에서 구합니다",
    source: {
      name: "Mavrogiannis, UW CSE 478, Linear Quadratic Regulator, 20쪽부터 22쪽",
      href: "https://courses.cs.washington.edu/courses/cse478/20wi/site/resources/lec15_lqr.pdf#page=20",
    },
    alt: "두 칸의 계획에서 오차는 4도에서 3분의 8도로 줄고 그다음에는 그대로입니다. 비용 계수는 끝에서부터 0, 1, 3분의 5입니다.",
    note: "강의의 시간축을 두 구간으로 줄이고 수업의 초기 오차와 가중치를 썼습니다. 맨 오른쪽 끝에 비용이 없으므로 마지막 명령을 0으로 두는 편이 유리합니다.",
    Diagram: Backward,
  },
  projection: {
    title: "투영은 한도를 벗어난 성분만 옮깁니다",
    source: {
      name: "Stellato 외, OSQP, arXiv:1711.08013v4, 8쪽 알고리즘 1",
      href: "https://arxiv.org/pdf/1711.08013v4#page=8",
    },
    alt: "한도 안의 첫 번째 후보에서는 점과 고리가 겹칩니다. 두 번째 반복에서는 왼쪽으로 벗어난 점을 하한 −1.5까지 옮깁니다.",
    note: "수업의 1.5° 한도로 계산한 첫 두 단계입니다. 이때는 직전 보정값이 모두 0입니다. 작은 점은 투영 전의 첫 성분이고 빈 고리는 투영 후의 값입니다.",
    Diagram: Projection,
  },
  credit: {
    title: "지나온 길을 한 칸만 거슬러 고칩니다",
    source: {
      name: "Sutton과 Barto, Reinforcement Learning 2판, 121쪽 TD(0) 도식과 식 (6.5)",
      href: "https://web.archive.org/web/20250106205433if_/https://www.andrew.cmu.edu/course/10-703/textbook/BartoSutton.pdf#page=143",
    },
    alt: "첫 배송에서 U의 가치가 2로 바뀝니다. 둘째 배송에서 U의 가치를 할인한 목표 1.8을 써서 S의 가치를 0.9로 고칩니다.",
    note: "오른쪽 화살표는 로봇이 간 방향, 왼쪽 화살표는 목표값으로 고치는 위치를 가리킵니다. 수업의 배송 보상과 할인율 0.9, 학습률 0.5를 썼습니다.",
    Diagram: Credit,
  },
  clipScores: {
    title: "확률비 제한 폭에 따른 평균 점수",
    source: {
      name: "Schulman 외, arXiv:1707.06347v2, 6쪽 표 1",
      href: "https://arxiv.org/pdf/1707.06347v2#page=6",
    },
    alt: "클리핑과 벌점이 없으면 −0.39입니다. 폭 0.1, 0.2, 0.3에서 평균은 각각 0.76, 0.82, 0.70입니다.",
    note: "표의 첫 네 행입니다. 왼쪽으로 뻗은 막대는 무작위 정책보다 낮은 평균을 뜻합니다. 특히 한 환경에서 점수가 크게 떨어졌다고 저자들이 설명합니다.",
    Diagram: ClipScores,
  },
  grasp: {
    title: "블록을 들었다는 조건은 무엇을 재고 있을까요?",
    source: {
      name: "Popov 외, arXiv:1704.03073v1, 7쪽 표 I",
      href: "https://arxiv.org/pdf/1704.03073v1#page=7",
    },
    alt: "손이 첫 블록에 다가가면 0.125점, 블록을 탁자에서 3센티미터 이상 들어 올리면 0.25점, 쌓으면 1점입니다.",
    note: "원문 표에서 거리에 따라 달라지는 항을 빼고 세 가지 조건과 보상만 따로 표시했습니다. 가운데 조건은 높이만 확인합니다. 기준점을 잘못 잡으면 블록을 뒤집어도 점수를 받을 수 있습니다. 블록 모양과 간격은 설명용입니다.",
    Diagram: Grasp,
  },
  gibbs: {
    title: "정현파를 더하면 첫 봉우리가 왼쪽으로 옮겨갑니다",
    source: {
      name: "Strang, Computational Science and Engineering, 319쪽 그림 4.2",
      href: "https://math.mit.edu/~gs/cse/websections/cse41.pdf#page=3",
    },
    alt: "명령은 목표인 60도를 넘어 약 65도까지 오릅니다. 정현파가 10개에서 50개로 늘면 첫 봉우리가 50밀리초에서 10밀리초로 당겨집니다.",
    note: "원문의 사각파를 0°와 60° 사이로 옮기고 아래 코드의 10개, 50개 항으로 계산했습니다. 첫 봉우리의 높이보다 위치가 더 크게 달라집니다.",
    Diagram: Gibbs,
  },
  samples: {
    title: "같은 네 점을 지나도 사이의 명령은 다릅니다",
    source: {
      name: "Alvarez-Padilla 외, arXiv:2409.10469v1, 5쪽 그림 6과 IV.E.1절",
      href: "https://arxiv.org/pdf/2409.10469v1#page=5",
    },
    alt: "네 점을 따라 직전 값을 유지하면 계단이 생기고, 직선으로 이으면 꺾이며, 3차 곡선은 매끄럽게 이어집니다.",
    note: "논문은 각 칸을 따로 뽑는 방법과 이 세 보간법을 비교합니다. 뛰어가기와 상자 오르기 모두 3차 보간의 비용이 가장 낮았습니다. 여기서는 입력의 차이를 보려고 높이를 0, 1, −1, 0으로 정하고 수업의 40칸 계산으로 곡선을 그렸습니다.",
    Diagram: Samples,
  },
} as const
