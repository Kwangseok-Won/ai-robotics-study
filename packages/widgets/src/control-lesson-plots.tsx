import { GRAVITY, rungeKutta4 } from "@workspace/kinematics/hamiltonian"
import { springState } from "@workspace/kinematics/ode-systems"
import { svgCircle, svgNum, svgPoints } from "./svg-number"
import { arrow } from "./friction-shared"

const blue = "var(--fr-normal)"
const red = "var(--fr-force)"
const grey = "var(--fr-faint)"
const tau = 2 * Math.PI

type XY = [number, number]
function curve(n: number, at: (s: number) => XY) {
  return svgPoints(Array.from({ length: n + 1 }, (_, i) => at(i / n)))
}
function vector(
  x: number,
  y: number,
  endX: number,
  endY: number,
  stroke = blue
) {
  const tip = arrow([x, y], [endX, endY], 7)
  if (!tip) return null
  return (
    <g>
      <line {...tip.line} stroke={stroke} strokeWidth={2.2} />
      <polygon points={tip.head} fill={stroke} />
    </g>
  )
}

function PhaseLine() {
  // MIT 18.03, lecture 8. Left axis is population, right axis is the same
  // population as a function of time. Include y < 0 only on the phase line.
  return (
    <g textAnchor="middle">
      <text x={59} y={17}>
        위상선
      </text>
      <text x={221} y={17}>
        시간에 따른 변화
      </text>
      <path
        d="M59 26V198 M111 28V154H310 M60 154H111"
        stroke={grey}
        fill="none"
      />
      <path d="M59 68H310" stroke={grey} strokeDasharray="4 4" />
      <text x={30} y={73}>
        p
      </text>
      <text x={30} y={159}>
        0
      </text>
      {vector(59, 27, 59, 56)}
      {vector(59, 141, 59, 80)}
      {vector(59, 165, 59, 195, red)}
      <circle cx={59} cy={68} r={5} fill={blue} />
      <circle cx={59} cy={154} r={5} fill={red} />
      {[0.25, 0.65, 1.42].map((start) => (
        <polyline
          key={start}
          fill="none"
          stroke={blue}
          strokeWidth={2.5}
          points={curve(80, (s) => [
            111 + 196 * s,
            154 - 86 / (1 + (1 / start - 1) * Math.exp(-5 * s)),
          ])}
        />
      ))}
      <path d="M111 154H307" stroke={red} strokeWidth={2.5} />
      <text x={210} y={177}>
        시간 →
      </text>
      <text x={211} y={200}>
        파란 곡선은 p에 접근
      </text>
    </g>
  )
}

export const waterTemperature = (t: number) =>
  21 + 74 * Math.pow(59 / 74, t / 3)
function Cooling() {
  const x = (t: number) => 121 + 3.8 * t
  const y = (temp: number) => 173 - (temp - 21) * 1.6
  const at = (t: number): XY => [x(t), y(waterTemperature(t))]
  const finish = (3 * Math.log(37)) / Math.log(74 / 59)
  return (
    <g textAnchor="middle">
      <text x="52" y="18">
        실내 21 °C
      </text>
      <path
        d="M43 36V74L15 140Q9 153 22 153H81Q94 153 88 140L60 74V36M36 36H67"
        stroke="currentColor"
        fill="none"
        strokeWidth="2"
      />
      <path
        d="M36 100H67L86 143Q89 150 81 150H22Q14 150 17 143Z"
        fill={blue}
        opacity={0.22}
      />
      <path d="M52 46V127M40 127H64" stroke={red} strokeWidth="3" />
      {vector(24, 114, 5, 100)}
      {vector(80, 114, 99, 100)}
      <text x="52" y="178">
        저은 물
      </text>
      <text x="209" y="18">
        물의 온도 (°C)
      </text>
      <path d="M121 30V173H314" fill="none" stroke={grey} />
      <polyline
        points={curve(100, (s) => at(50 * s))}
        fill="none"
        stroke={blue}
        strokeWidth="2.5"
      />
      {[0, 3, finish].map((t, i) => (
        <g key={t}>
          <circle {...svgCircle(at(t), 4)} fill={red} />
          <text x={[162, 180, 268][i]} y={[48, 78, 150][i]}>
            {waterTemperature(t).toFixed(0)} °C
          </text>
        </g>
      ))}
      <text x="123" y="197">
        0
      </text>
      <text x="222" y="197">
        시간 (분)
      </text>
      <text x="304" y="197">
        50
      </text>
    </g>
  )
}

function Bar() {
  return (
    <g textAnchor="middle">
      <text x="164" y="18">
        옆면은 단열재로 감쌉니다
      </text>
      <rect
        x="40"
        y="44"
        width="248"
        height="52"
        fill={grey}
        fillOpacity=".4"
        rx="6"
      />
      <rect
        x="40"
        y="57"
        width="248"
        height="26"
        fill={red}
        fillOpacity=".25"
      />
      {[40, 288].map((x, i) => (
        <g key={x}>
          <rect x={x - 6} y="39" width="12" height="62" fill={blue} rx="2" />
          <text x={x} y={123}>
            {i ? "x = π" : "x = 0"}
          </text>
          <text x={x} y={145}>
            0 °C 차
          </text>
        </g>
      ))}
      {vector(114, 70, 62, 70, red)}
      {vector(214, 70, 266, 70, red)}
      <text x="164" y="75">
        고온
      </text>
      <path d="M164 103V132" stroke="currentColor" />
      <text x="164" y="153">
        가운데 x = π/2
      </text>
      <text x="164" y="191">
        열은 양 끝의 냉각 장치로 빠져나갑니다
      </text>
    </g>
  )
}

// k = 1 on the unit interval. The steady part x has zero curvature.
export function barProfile(x: number, t: number) {
  return x + 0.3 * Math.exp(-tau * tau * t) * Math.sin(tau * x)
}
function Curvature() {
  const point = (x: number, t: number): XY => [
    38 + 252 * x,
    160 - 124 * barProfile(x, t),
  ]
  return (
    <g textAnchor="middle">
      <text x="164" y="18">
        양 끝의 온도가 서로 다를 때
      </text>
      <path d="M38 32V160H290" fill="none" stroke={grey} />
      <path
        d="M38 160L290 36"
        stroke="currentColor"
        strokeDasharray="4 5"
        opacity=".65"
      />
      {[0, 0.025].map((t, i) => (
        <polyline
          key={t}
          points={curve(100, (s) => point(s, t))}
          stroke={i ? blue : red}
          strokeWidth={2.5}
          fill="none"
        />
      ))}
      {vector(101, 99, 101, 122, blue)}
      {vector(227, 97, 227, 74, blue)}
      <text x="85" y="74">
        식음
      </text>
      <text x="240" y="131">
        데워짐
      </text>
      <text x="24" y="165">
        0
      </text>
      <text x="305" y="41">
        1
      </text>
      <text x="72" y="193" fill={red}>
        처음
      </text>
      <text x="164" y="193" fill={blue}>
        잠시 뒤
      </text>
      <text x="262" y="193">
        점선은 평형
      </text>
    </g>
  )
}

function Spring() {
  const at = (t: number): XY => [41 + 26 * t, 101 - 82 * springState(t, 1, 0).x]
  return (
    <g textAnchor="middle">
      <text x="74" y="18">
        위치 (m)
      </text>
      <path d="M41 29V168 M41 101H306" stroke={grey} />
      <text x="17" y="65">
        0.5
      </text>
      <text x="17" y="106">
        0
      </text>
      <text x="17" y="147">
        −0.5
      </text>
      <polyline
        points={curve(180, (s) => at(10 * s))}
        fill="none"
        stroke={blue}
        strokeWidth={2.5}
      />
      {[0, Math.PI / 8, Math.PI / 8 + Math.PI].map((t) => (
        <circle key={t} {...svgCircle(at(t), 4)} fill={red} />
      ))}
      <path d="M51 39V28H133V39" stroke={red} fill="none" />
      <text x="112" y="18" textAnchor="start" fill={red}>
        한 주기 π초
      </text>
      {[0, 2, 4, 6, 8, 10].map((t) => (
        <text key={t} x={41 + t * 26} y={183}>
          {t}
        </text>
      ))}
      <text x="170" y="204">
        시간 (s)
      </text>
    </g>
  )
}

function WaveStep() {
  return (
    <g textAnchor="middle">
      <text x="82" y="21">
        처음
      </text>
      <text x="245" y="21">
        t초 뒤
      </text>
      {[82, 245].map((x, i) => (
        <g key={x} transform={`translate(` + x + ` 0)`}>
          <path
            d="M-72 140H72 M0 38V148 M-72 90H72"
            stroke={grey}
            fill="none"
            strokeDasharray="4 4"
          />
          <path
            d={i ? "M-72 140H-32V90H32V40H72" : "M-72 140H0V40H72"}
            stroke={blue}
            strokeWidth="3"
            fill="none"
          />
          <text x="39" y="62">
            1
          </text>
          <text x="-49" y="127">
            0
          </text>
        </g>
      ))}
      <text x="82" y="165">
        x = 0
      </text>
      <text x="245" y="80" fill={blue}>
        ½
      </text>
      <text x="213" y="165">
        −ct
      </text>
      <text x="277" y="165">
        ct
      </text>
      <text x="164" y="198">
        두 경계 사이에서만 값이 바뀝니다
      </text>
    </g>
  )
}

function Domains() {
  return (
    <g textAnchor="middle">
      <text x="164" y="17">
        세 걸음 전의 어느 칸까지 필요할까요?
      </text>
      {[0.75, 1.25].map((c, i) => (
        <g key={c} transform={`translate(` + (i ? 244 : 84) + ` 0)`}>
          <path
            d="M-54 140L0 60L54 140Z"
            fill={blue}
            fillOpacity=".12"
            stroke={blue}
            strokeWidth={2.5}
          />
          <path
            d={`M` + -54 * c + ` 140L0 60L` + 54 * c + ` 140`}
            stroke={red}
            strokeWidth={2.5}
            fill="none"
            strokeDasharray="5 3"
          />
          {[-3, -2, -1, 0, 1, 2, 3].map((j) => (
            <circle key={j} cx={j * 18} cy="140" r="3" fill={blue} />
          ))}
          <circle cx="0" cy="60" r="4" />
          <text y="43">C = {c}</text>
          <text y="164">{i ? "정보 부족" : "범위 안"}</text>
        </g>
      ))}
      <text x="164" y="197">
        실선은 격자 계산, 점선은 실제 파동
      </text>
    </g>
  )
}

function Drifter() {
  return (
    <g textAnchor="middle">
      <text x="81" y="20">
        물과 함께 이동
      </text>
      <text x="246" y="20">
        제자리에서 측정
      </text>
      <path d="M5 65H323V176H5Z" fill={blue} fillOpacity=".09" />
      <path d="M6 65H322M164 31V184" stroke={grey} strokeDasharray="4 3" />
      <circle cx="67" cy="61" r="12" fill={red} />
      {vector(83, 50, 127, 50)}
      <path d="M67 73V118" stroke="currentColor" />
      <rect x="55" y="118" width="24" height="45" rx="4" fill={blue} />
      {[125, 135, 145, 155].map((y) => (
        <path
          key={y}
          d={`M56 ` + y + `h22`}
          stroke="var(--fr-gap)"
          strokeWidth="2"
        />
      ))}
      <path d="M243 50V166M217 166H270" stroke="currentColor" strokeWidth="4" />
      <circle cx="243" cy="114" r="7" fill={red} />
      {[92, 114, 136].map((y) => (
        <g key={y}>
          {vector(181, y, 222, y)}
          {vector(264, y, 305, y)}
        </g>
      ))}
      <text x="115" y="133">
        깊이
      </text>
      <text x="115" y="152">
        15 m
      </text>
      <text x="81" y="198">
        위치 변화
      </text>
      <text x="246" y="198">
        통과하는 유속
      </text>
    </g>
  )
}

function Winding() {
  return (
    <g textAnchor="middle">
      <text x="164" y="22">
        전류가 흐르는 도선에서 열이 납니다
      </text>
      <rect
        x="33"
        y="67"
        width="184"
        height="88"
        rx="8"
        fill={grey}
        fillOpacity=".35"
        stroke={grey}
      />
      <path d="M73 111H288" stroke={blue} strokeWidth="11" />
      <path
        d="M13 46H64V87H188V136H64V174H13"
        stroke={red}
        strokeWidth="4"
        fill="none"
      />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path
          key={i}
          d={`M` + (67 + i * 16) + ` 86l10 50h6l-10 -50`}
          stroke={red}
          strokeWidth="2.2"
          fill="none"
        />
      ))}
      {vector(11, 46, 45, 46, red)}
      {vector(45, 174, 11, 174, red)}
      {[91, 125, 159].map((x) => (
        <g key={x}>{vector(x, 75, x, 43, red)}</g>
      ))}
      <text x="123" y="182" fill={red}>
        코일
      </text>
      <text x="261" y="87" fill={blue}>
        회전축
      </text>
      <text x="252" y="158">
        발열 I²R
      </text>
    </g>
  )
}

function BodyAxes() {
  return (
    <g textAnchor="middle">
      <text x="164" y="20">
        위에서 본 두 기준 방향
      </text>
      <g transform="translate(185 108) rotate(-30)">
        <rect x="-55" y="-23" width="110" height="46" rx="12" fill={grey} />
        {[-38, 38].flatMap((x) =>
          [-31, 31].map((y) => <circle key={x + ":" + y} cx={x} cy={y} r="7" />)
        )}
        {vector(0, 0, 96, 0, red)}
        {vector(0, 0, 0, -72, red)}
      </g>
      {vector(36, 160, 108, 160)}
      {vector(36, 160, 36, 92)}
      <path
        d="M185 108H294M229 108A44 44 0 0 0 223 86"
        stroke="currentColor"
        fill="none"
        strokeDasharray="4 2"
      />
      <text x="258" y="93">
        30°
      </text>
      <text x="284" y="56" fill={red}>
        앞
      </text>
      <text x="149" y="38" fill={red}>
        왼쪽
      </text>
      <text x="36" y="80">
        y
      </text>
      <text x="121" y="165">
        x
      </text>
      <text x="76" y="193" fill={blue}>
        월드 좌표계
      </text>
      <text x="246" y="193" fill={red}>
        몸체 좌표계
      </text>
    </g>
  )
}

function StepUp() {
  return (
    <g textAnchor="middle">
      <text x="164" y="18">
        앞발이 먼저 올라가고 뒷발이 따라갑니다
      </text>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(` + (10 + 105 * i) + ` 0)`}>
          <path d="M0 154H95" stroke={grey} strokeWidth="2" />
          <rect
            x={i === 0 ? 75 : i === 1 ? 48 : 8}
            y="111"
            width={i === 0 ? 20 : i === 1 ? 47 : 87}
            height="43"
            fill={grey}
          />
          <g
            transform={
              [
                "translate(33 111)",
                "translate(49 78) rotate(-24)",
                "translate(49 68)",
              ][i]
            }
          >
            <rect x="-26" y="-7" width="52" height="14" rx="4" fill={blue} />
            <circle cx={19} cy={-1} r="3" fill="var(--fr-gap)" />
          </g>
          <path
            d={
              [
                "M16 111L32 130L17 152 M51 111L66 130L52 152",
                "M33 86L46 115L28 152 M65 71L81 88L70 109",
                "M32 68L48 87L33 109 M66 68L81 87L67 109",
              ][i]
            }
            stroke={blue}
            strokeWidth="4.2"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx={[83, 88, 88][i]} cy={[78, 59, 41][i]} r={5} fill={red} />
          <text x="47" y="184">
            {["접근", "앞발 지지", "네 발 지지"][i]}
          </text>
        </g>
      ))}
      <text x="56" y="51">
        0.24 m
      </text>
    </g>
  )
}

function Policy() {
  return (
    <g textAnchor="middle">
      <text x="164" y="21">
        갱신 속도를 더 높여도 개선이 작아지는 지점
      </text>
      {[100, 150].map((n, i) => (
        <g key={n} transform={`translate(0 ` + 59 * i + `)`}>
          <text x="68" y="59">
            {i ? "MuJoCo" : "Gazebo"}
          </text>
          <path d="M122 54H294" stroke={grey} strokeWidth="5" />
          <circle cx={122 + n} cy="54" r="6" fill={i ? blue : red} />
          <text x={122 + n} y="81">
            약 {n} Hz
          </text>
        </g>
      ))}
      <path d="M122 42V132" stroke={grey} />
      <path d="M222 42V124" stroke={grey} strokeDasharray="3 4" />
      <text x="164" y="166">
        실물의 설정은 약 100 Hz입니다
      </text>
      <text x="164" y="194">
        한 번 계산할 시간은 10 ms입니다
      </text>
    </g>
  )
}

function Predict() {
  return (
    <g textAnchor="middle">
      <text x="164" y="18">
        목표와 측정값으로 변화량을 구합니다
      </text>
      <rect
        x="7"
        y="45"
        width="82"
        height="56"
        stroke={blue}
        fill={blue}
        fillOpacity=".09"
        rx="8"
      />
      <text x="48" y="68">
        첫 변화량
      </text>
      <text x="48" y="89">
        계산
      </text>
      {vector(89, 73, 123, 73, red)}
      <text x="106" y="61">
        Δu
      </text>
      <rect
        x="124"
        y="45"
        width="82"
        height="56"
        stroke={red}
        fill={red}
        fillOpacity=".08"
        rx="8"
      />
      <text x="165" y="68">
        직전 값에
      </text>
      <text x="165" y="89">
        더하기
      </text>
      {vector(206, 73, 240, 73, red)}
      <text x="223" y="61">
        u
      </text>
      <rect
        x="241"
        y="45"
        width="80"
        height="56"
        stroke={blue}
        fill={blue}
        fillOpacity=".09"
        rx="8"
      />
      <text x="281" y="68">
        제어 대상
      </text>
      <text x="281" y="89">
        한 걸음
      </text>
      <path d="M281 101V142H48" stroke={blue} strokeWidth="2.2" fill="none" />
      {vector(48, 143, 48, 101)}
      <text x="164" y="133" fill={blue}>
        상태 변화량과 출력
      </text>
      <text x="164" y="169">
        직전 명령이 −2°이고 변화량이 0°이면
      </text>
      <text x="164" y="193">
        이번에도 −2°를 보냅니다
      </text>
    </g>
  )
}

// Quillen eq. 56 uses dimensionless time sqrt(g) t for our unit pendulum.
// Keep the first full rotation only, interpolating at the section θ = 2π.
export function pendulumTrace(initialSpeed?: number) {
  const driven = initialSpeed !== undefined
  const scale = Math.sqrt(GRAVITY)
  const alpha = driven ? 1 : 0.5
  const drive = driven ? 2 : 0
  let state = { theta: driven ? 0 : 1.5, p: (initialSpeed ?? 0) * scale }
  const points: XY[] = [[state.theta, state.p / scale]]
  for (let i = 0; i < 500; i++) {
    const next = rungeKutta4(
      state,
      0.04 / scale,
      alpha * scale,
      drive * GRAVITY
    )
    if (driven && next.theta >= tau) {
      const t = (tau - state.theta) / (next.theta - state.theta)
      points.push([tau, (state.p + t * (next.p - state.p)) / scale])
      break
    }
    points.push([next.theta, next.p / scale])
    state = next
  }
  return points
}

function Decelerate() {
  const path = pendulumTrace()
  return (
    <g textAnchor="middle">
      <path d="M16 94H315M160 23V169" stroke={grey} />
      <text x="160" y="16">
        속도
      </text>
      <text x="297" y="117">
        각도
      </text>
      <polyline
        points={svgPoints(path.map(([a, v]) => [160 + a * 84, 94 - v * 68]))}
        stroke={blue}
        strokeWidth="2.5"
        fill="none"
      />
      <circle cx="286" cy="94" r="5" fill={red} />
      <text x="283" y="77">
        출발
      </text>
      <circle cx="160" cy="94" r="4" />
      <text x="69" y="153">
        마찰로 감속
      </text>
      <text x="164" y="199">
        회전할 힘을 더 주지 않으면 멈춥니다
      </text>
    </g>
  )
}

function Orbit() {
  const point = ([angle, speed]: XY): XY => [
    39 + (246 * angle) / tau,
    170 - speed * 38,
  ]
  return (
    <g textAnchor="middle">
      <path d="M39 22V170H290" stroke={grey} fill="none" />
      <text x="38" y="17">
        속도
      </text>
      <text x="40" y="192">
        0
      </text>
      <text x="285" y="192">
        2π
      </text>
      <text x="164" y="192">
        각도
      </text>
      <polyline
        points={curve(80, (s) => point([tau * s, 2 - Math.sin(tau * s)]))}
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="4 4"
        fill="none"
      />
      {[0.5, 3.5].map((start, i) => {
        const path = pendulumTrace(start)
        const color = i ? red : blue
        return (
          <g key={start} fill={color}>
            <polyline
              points={svgPoints(path.map(point))}
              stroke={color}
              strokeWidth="2.5"
              fill="none"
            />
            <circle {...svgCircle(point(path[0]!), 4)} />
            <circle {...svgCircle(point(path[path.length - 1]!), 4)} />
            <text x="17" y={i ? 43 : 155}>
              {start}
            </text>
          </g>
        )
      })}
      <text x="205" y="29">
        점선 위에서는 가속도 0
      </text>
    </g>
  )
}
export function lapSpeed(start: number) {
  const path = pendulumTrace(start)
  return path[path.length - 1]![1]
}
function ReturnMap() {
  const point = (x: number, y: number): XY => [51 + 64 * x, 174 - 40 * y]
  return (
    <g textAnchor="middle">
      <path
        d="M51 23V174H301 M51 174L275 34"
        stroke={grey}
        fill="none"
        strokeWidth="2"
      />
      <text x="101" y="18">
        한 바퀴 뒤 속도
      </text>
      <text x="173" y="202">
        처음 속도
      </text>
      <text x="258" y="24">
        두 속도가 같음
      </text>
      <polyline
        stroke={blue}
        strokeWidth="2.5"
        fill="none"
        points={curve(44, (s) => {
          const x = 0.5 + 3 * s
          return point(x, lapSpeed(x))
        })}
      />
      {[0.5, 3.5].map((x) => {
        const v = lapSpeed(x)
        const [px, py] = point(x, v)
        return (
          <g key={x}>
            {vector(px, point(x, x)[1], px, py, red)}
            <text x={px} y={svgNum(x < 1 ? py - 12 : py + 22)}>
              {v.toFixed(2)}
            </text>
            <text x={px} y="190">
              {x}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function Rates() {
  return (
    <g textAnchor="middle">
      <text x="164" y="17">
        센서 → 상태 추정 → 계획 → 모터
      </text>
      {[
        "카메라로 위치와 자세 측정",
        "센서 결합으로 상태 추정",
        "MPPI로 목표 각도 갱신",
        "PD로 모터 토크 조절",
      ].map((label, i) => (
        <g key={label} transform={"translate(0 " + i * 42 + ")"}>
          <rect
            x="8"
            y="29"
            width="312"
            height="32"
            rx="6"
            fill={i === 2 ? red : blue}
            fillOpacity=".12"
          />
          <text x="18" y="50" textAnchor="start">
            {label}
          </text>
          <text x="310" y="50" textAnchor="end" fill={i === 2 ? red : blue}>
            {["100 Hz", "500 Hz", "100 Hz", "20 kHz"][i]}
          </text>
          {i < 3 && vector(164, 61, 164, 71)}
        </g>
      ))}
      <text x="164" y="205">
        계획 한 번에 토크를 약 200번 조절합니다
      </text>
    </g>
  )
}

// Approximate mean heights in millions, read against the ticks of Fig. 6.
// Use each task's own baseline so the trotting differences remain visible.
const costs = [
  { method: "칸마다", trot: 6.35, climb: 44.06 },
  { method: "직전 값", trot: 1.43, climb: 20.21 },
  { method: "직선", trot: 1.32, climb: 16.28 },
  { method: "3차", trot: 1.03, climb: 11.75 },
] as const

function SamplingCosts() {
  return (
    <g textAnchor="middle">
      <text x="164" y="18">
        각 과제에서 처음 비용을 100으로 두면
      </text>
      {costs.map(({ method, trot, climb }, i) => (
        <g key={method} transform={"translate(0 " + (i * 38 + 30) + ")"}>
          <text x="37" y="20">
            {method}
          </text>
          {[trot / costs[0].trot, climb / costs[0].climb].map((fraction, j) => {
            const length = svgNum(fraction * 199)
            return (
              <g key={j} fill={j ? red : blue}>
                <rect x="72" y={j * 16} width={length} height="11" rx="2" />
                <text
                  x={svgNum(length + 79)}
                  y={j * 16 + 11}
                  textAnchor="start"
                >
                  {Math.round(fraction * 100)}
                </text>
              </g>
            )
          })}
        </g>
      ))}
      <text x="90" y="199" fill={blue}>
        위 · 뛰어가기
      </text>
      <text x="236" y="199" fill={red}>
        아래 · 상자 오르기
      </text>
    </g>
  )
}

export const lessonPlots = {
  samplingCosts: {
    title: "같은 수의 후보로 어느 쪽이 비용을 더 줄였을까요?",
    source: {
      name: "Alvarez-Padilla 외, 5쪽 그림 6",
      href: "https://arxiv.org/pdf/2409.10469v1#page=5",
    },
    alt: "칸마다 목표를 뽑은 경우에 비해 3차 보간의 비용은 뛰어가기 약 16%, 상자 오르기 약 27%입니다.",
    note: "논문에서 각 막대의 높이를 눈금으로 읽고 같은 과제의 첫 막대로 나눈 근삿값입니다. 짧을수록 비용이 작습니다. 원문에는 오차 막대도 있어 근소한 차이만으로 우열을 확정하기 어렵습니다.",
    Diagram: SamplingCosts,
  },
  phaseLine: {
    title: "화살표를 따라가면 어떤 곡선이 될까요?",
    source: {
      name: "MIT 18.03, 8강 2쪽 로지스틱 위상선",
      href: "https://ocw.mit.edu/courses/18-03-differential-equations-spring-2010/8bb1f3122af8170cb6e480a7b4bdc889_MIT18_03S10_c08.pdf#page=2",
    },
    alt: "0과 p 사이에서 시작하면 증가하고 p 위에서 시작하면 감소합니다. 0에서 시작하면 계속 0입니다.",
    note: "증가율과 수용량을 각각 1로 두고 0.25, 0.65, 1.42에서 출발했습니다. 0 아래 화살표는 식의 부호만 표시합니다. 실제 개체 수에는 이 구간을 쓰지 않습니다.",
    Diagram: PhaseLine,
  },
  cooling: {
    title: "온도 차이가 줄어들면 식는 속도도 느려집니다",
    source: {
      name: "Gustafson, 5쪽 그림 2와 9~10쪽 예제 1.6",
      href: "https://www.math.utah.edu/~gustafso/debook/deBookGG.pdf#page=14",
    },
    alt: "저어서 온도를 고르게 한 물이 95도에서 3분 뒤 80도, 약 48분 뒤 23도로 식습니다.",
    note: "플라스크의 물을 한 온도로 보는 가정을 왼쪽에 그렸습니다. 오른쪽은 예제의 두 측정값을 사용한 계산입니다. 마지막 점이 23 °C에 도달할 것으로 예상한 시각입니다.",
    Diagram: Cooling,
  },
  bar: {
    title: "열이 빠져나갈 수 있는 곳은 어디일까요?",
    source: {
      name: "Nagy, 275쪽 그림 45",
      href: "https://users.math.msu.edu/users/zwang/ode.pdf#page=280",
    },
    alt: "옆면을 단열한 막대의 가운데가 뜨겁고 양쪽 끝은 냉각 장치에 닿아 있습니다.",
    note: "원문의 두 끝 온도를 이번 실습에서는 서로 같게 두었습니다. 그림의 0 °C 차는 냉각 장치와 같은 온도라는 뜻입니다. 화살표는 처음의 열 흐름입니다.",
    Diagram: Bar,
  },
  curvature: {
    title: "시간이 지나면 왜 직선에 가까워질까요?",
    source: {
      name: "Nagy, 276쪽 그림 47",
      href: "https://users.math.msu.edu/users/zwang/ode.pdf#page=281",
    },
    alt: "왼쪽의 볼록한 봉우리는 낮아지고 오른쪽의 오목한 골은 높아져 양 끝을 잇는 직선에 접근합니다.",
    note: "원문의 정성적 변화를 계산하기 위해 길이와 열확산계수를 1로 두었습니다. 처음에는 직선에 진폭 0.3인 사인파 한 주기를 더했습니다. 파란 선은 시간 0.025의 분포입니다.",
    Diagram: Curvature,
  },
  springPeriod: {
    title: "첫 봉우리가 출발점보다 높은 이유",
    source: {
      name: "Charnley, 예제 2.4.1 그림 2.4",
      href: "https://sites.math.rutgers.edu/~mpc163/Files/EngODE_Book_current.pdf#page=142",
    },
    alt: "0.5 m에서 출발해 오른쪽으로 더 움직입니다. 첫 두 봉우리의 시간 차는 π초입니다.",
    note: "처음 속도가 초당 1 m이므로 변위가 증가하는 도중에 시계를 켠 셈입니다. 원문과 같이 10초까지 계산하고 출발점과 두 봉우리를 표시했습니다.",
    Diagram: Spring,
  },
  waveStep: {
    title: "상자의 왼쪽 모서리만 확대해 봅시다",
    source: {
      name: "Strang, 5.3절 그림 5.8",
      href: "https://math.mit.edu/classes/18.086/2006/am53.pdf#page=2",
    },
    alt: "높이가 0에서 1로 바뀌는 경계가 왼쪽과 오른쪽으로 움직입니다. 그 사이의 높이는 절반입니다.",
    note: "처음 속도는 0입니다. 파동 속력 c에 시간 t를 곱한 만큼 양쪽으로 옮기면 가운데에서 0과 1을 평균하게 됩니다. 실습의 상자는 오른쪽에 반대 방향의 계단이 하나 더 있습니다.",
    Diagram: WaveStep,
  },
  domains: {
    title: "계산이 따라갈 수 있는 속도",
    source: {
      name: "Strang, 5.3절 그림 5.9",
      href: "https://math.mit.edu/classes/18.086/2006/am53.pdf#page=4",
    },
    alt: "세 걸음 뒤의 값을 계산할 때 양쪽 세 칸을 참조합니다. C가 1.25이면 실제 파동의 영향 범위가 세 칸을 넘어갑니다.",
    note: "삼각형 위 꼭짓점이 구하려는 값입니다. 아래쪽에서 파동이 올 수 있는 거리는 왼쪽 2.25칸, 오른쪽 3.75칸입니다. 격자 계산이 볼 수 있는 거리는 두 경우 모두 세 칸입니다.",
    Diagram: Domains,
  },
  winding: {
    title: "모터에서 전기 에너지가 열로 바뀌는 곳",
    source: {
      name: "Lynch와 Park, Modern Robotics 307쪽 그림 8.9",
      href: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=325",
    },
    alt: "회전축을 둘러싼 코일에 전류가 흐르며 저항 때문에 열이 납니다.",
    note: "모터 사진에서 도선과 축의 위치를 골라 단순화했습니다. 위로 향한 세 화살표는 발열을 나타냅니다. 저항 R이 같을 때 전류 I를 두 배로 하면 발열률은 네 배입니다.",
    Diagram: Winding,
  },
  drifter: {
    title: "부표가 바람보다 물의 흐름을 따르는 까닭",
    source: {
      name: "Price, 28쪽 그림 9와 주 18",
      href: "https://ocw.mit.edu/courses/res-12-001-topics-in-fluid-dynamics-fall-2024/mitres_12_001_f24_essay1_pt1.pdf#page=28",
    },
    alt: "떠다니는 부표 아래에는 수심 15 m에서 물의 힘을 받는 장치가 달립니다. 고정 센서에서는 물이 센서를 지나갑니다.",
    note: "부표 사진과 설명에서 물속 끌개를 강조했습니다. 끌개가 떨어지면 바람의 영향을 더 받습니다. 오른쪽은 비교를 위해 고정 유속계를 추가했습니다.",
    Diagram: Drifter,
  },
  predict: {
    title: "변화량이 실제 명령으로 바뀌는 곳",
    source: {
      name: "Żak, Purdue ECE 680, 9쪽 그림 5와 식 (22)",
      href: "https://engineering.purdue.edu/~zak/Second_ed/MPC_handout.pdf#page=9",
    },
    alt: "제어기가 구한 첫 변화량을 이전 입력에 더한 뒤 제어 대상에 보냅니다. 출력과 상태 변화량이 제어기로 돌아옵니다.",
    note: "원문의 지연기와 이득 행렬을 역할별로 묶었습니다. 제약을 넣기 전의 이산시간 선형 제어기입니다. 가운데 누산기가 이전 명령을 기억하므로 변화량이 0이어도 입력은 남습니다.",
    Diagram: Predict,
  },
  bodyAxes: {
    title: "몸체가 돌아가면 발에 보낼 명령도 달라집니다",
    source: {
      name: "Di Carlo 외, MIT Cheetah 3 논문 2쪽 그림 3",
      href: "https://www.researchgate.net/profile/Patrick-Wensing/publication/330591547_Dynamic_Locomotion_in_the_MIT_Cheetah_3_Through_Convex_Model-Predictive_Control/links/5e422789458515072d91a9c8/Dynamic-Locomotion-in-the-MIT-Cheetah-3-Through-Convex-Model-Predictive-Control.pdf#page=2",
    },
    alt: "위에서 봤을 때 로봇의 앞 방향이 월드 좌표계의 x축에서 반시계 방향으로 30도 돌아가 있습니다.",
    note: "그림 2에서 회전행렬의 전치가 필요한 이유입니다. 그림 3의 두 좌표계를 위에서 본 예를 그렸습니다. 같은 힘을 월드 축에서 몸체 축으로 옮겨 적을 때는 좌표 성분을 반대로 30° 돌립니다.",
    Diagram: BodyAxes,
  },
  policy: {
    title: "계획을 더 자주 바꾸면 계속 좋아질까요?",
    source: {
      name: "Alvarez-Padilla 외, 6쪽 그림 7 및 5쪽 실험 해설",
      href: "https://arxiv.org/pdf/2409.10469v1#page=6",
    },
    alt: "비용 개선이 둔해지는 주파수는 Gazebo에서 약 100 Hz, MuJoCo에서 약 150 Hz입니다.",
    note: "저자가 보고한 두 지점을 같은 주파수 축에 표시했습니다. 점의 가로 위치는 갱신 빈도입니다. 비용의 크기나 모든 로봇에 맞는 한계를 뜻하지 않습니다.",
    Diagram: Policy,
  },
  rates: {
    title: "같은 로봇 안에서 시계 네 개가 돌아갑니다",
    source: {
      name: "Alvarez-Padilla 외, 2쪽 그림 2와 3~4쪽 구현 설명",
      href: "https://arxiv.org/pdf/2409.10469v1#page=2",
    },
    alt: "카메라와 계획 갱신은 초당 100번, 상태 추정은 500번, 토크 조절은 2만 번 진행됩니다.",
    note: "실물 Go1의 센서에서 모터까지 신호를 따라갔습니다. 상태 추정기는 카메라가 다음 영상을 보내기 전에도 관성 센서와 joint 인코더 측정값으로 상태를 갱신합니다.",
    Diagram: Rates,
  },
  stepUp: {
    title: "로봇 키만 한 상자에 오르기",
    source: {
      name: "Alvarez-Padilla 외, 3쪽 그림 3",
      href: "https://arxiv.org/pdf/2409.10469v1#page=3",
    },
    alt: "상자 앞에서 출발해 앞발을 올리고 뒷발까지 올려 지지하는 세 순간을 옆에서 봅니다.",
    note: "실물과 시뮬레이션을 나란히 보여 주는 원문의 등반 구간을 세 자세로 단순화했습니다. 빨간 점은 목표 방향을 표시합니다. 발의 좌표와 접촉 시각은 측정값이 아닙니다.",
    Diagram: StepUp,
  },
  decelerate: {
    title: "속도가 0일 때마다 멈춘 걸까요?",
    source: {
      name: "Quillen, 47쪽 그림 16",
      href: "https://astro.pas.rochester.edu/~aquillen/ast233/lectures/ham1.pdf#page=47",
    },
    alt: "오른쪽에서 출발한 궤적이 여러 번 가로축을 지나며 중심에 감겨 들어갑니다.",
    note: "출발 각도는 1.5 라디안, 처음 속도와 구동 토크는 0, 마찰 비율은 0.5로 두었습니다. 가로축에서 잠깐 속도가 0이 되어도 중력이 다시 가속합니다. 중심에서는 속도와 가속도가 모두 0입니다.",
    Diagram: Decelerate,
  },
  orbit: {
    title: "한 바퀴를 도는 동안 빠른 진자와 느린 진자의 속도가 가까워집니다",
    source: {
      name: "Quillen, 48쪽 그림 17과 식 (58)",
      href: "https://astro.pas.rochester.edu/~aquillen/ast233/lectures/ham1.pdf#page=48",
    },
    alt: "처음 속도가 0.5이면 가속하면서 출발하고, 3.5이면 감속하면서 출발합니다. 두 경로는 가속도가 0인 점선을 가로지릅니다.",
    note: "마찰 비율을 1, 구동 비율을 2로 정해 두 궤적을 계산했습니다. 점선에서는 구동력과 저항 및 중력의 효과가 맞섭니다. 점선 아래에서는 빨라지고 위에서는 느려집니다.",
    Diagram: Orbit,
  },
  returnMap: {
    title: "매 바퀴 같은 운동을 되풀이할 조건",
    source: {
      name: "Quillen, 49쪽 그림 18",
      href: "https://astro.pas.rochester.edu/~aquillen/ast233/lectures/ham1.pdf#page=49",
    },
    alt: "처음 속도에 따라 한 바퀴 뒤의 속도를 그리면 대각선과 한 점에서 만납니다. 그 점에서는 두 속도가 같습니다.",
    note: "앞 그림의 시작점과 끝점에서 속도만 읽었습니다. 빨간 화살표가 위를 향하면 한 바퀴 뒤에 더 빠릅니다. 아래를 향하면 더 느립니다. 두 경우 사이의 교점에서는 매번 같은 속도로 출발합니다.",
    Diagram: ReturnMap,
  },
}
