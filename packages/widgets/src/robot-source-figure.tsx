"use client"

import { useState, type ReactNode } from "react"
import { MAPPINGS, radius } from "@workspace/kinematics/fisheye"
import { svgNum } from "./svg-number"
import { RebuiltFigure } from "./rebuilt-figure"

const blue = "var(--study-blue)"
const ink = "var(--study-ink)"
const rust = "var(--study-orange)"
const teal = "var(--study-green)"
const grid = "var(--study-line)"
const camera = "https://visionbook.mit.edu/imaging_geometry.html#fig-"
const stereo =
  "https://visionbook.mit.edu/3d_scene_understanding_stereo.html#fig-"
const wiki = "https://en.wikipedia.org/w/index.php?title="
const lenses = "https://arxiv.org/pdf/2205.13281v2#page="
const yolo = "https://arxiv.org/pdf/2606.03748v1#page="

// A common 320-unit canvas keeps labels legible even inside a phone's lesson column.
function line(d: string, color = grid, dash = false) {
  return (
    <path
      d={d}
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
      strokeDasharray={dash ? "5 4" : undefined}
    />
  )
}
function dot(x: number, y: number, color = rust) {
  return <circle cx={x} cy={y} r={4} fill={color} />
}
function label(x: number, y: number, text: string, color = ink) {
  return (
    <text x={x} y={y} fill={color} textAnchor="middle">
      {text}
    </text>
  )
}
function panel(x: number, y: number, w: number, h: number, color = blue) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx="5"
      fill={color}
      fillOpacity=".07"
      stroke={color}
      strokeWidth="1.6"
    />
  )
}
function diagram(
  name: string,
  href: string,
  title: string,
  note: string,
  draw: () => ReactNode
) {
  return { source: { name, href }, title, note, draw }
}

function HalfAngle() {
  const [degrees, set] = useState(60)
  const angle = (degrees * Math.PI) / 180
  const x = svgNum(110 + 65 * Math.cos(angle)),
    y = svgNum(124 - 65 * Math.sin(angle))
  const height = Math.tan(angle / 2)
  const cut = svgNum(124 - 65 * height)
  return (
    <>
      <svg
        role="img"
        aria-label="원의 왼쪽 끝에서 원 위의 점을 이은 직선과 세로축의 교점"
        viewBox="0 0 320 204"
      >
        <circle
          cx={110}
          cy={124}
          r={65}
          fill="var(--study-panel)"
          stroke={grid}
        />
        {line("M20 124H202 M110 10V194")}
        {line("M110 124L" + x + " " + y, blue)}
        {line(
          "M45 124L" +
            (degrees > 90 ? 110 : x) +
            " " +
            (degrees > 90 ? cut : y),
          teal
        )}
        {line("M110 124V" + cut, rust)}
        {dot(x, y, blue)}
        {dot(45, 124, teal)}
        {dot(110, cut)}
        {label(29, 155, "(−1, 0)")}
        {label(248, 56, "중심각 θ", blue)}
        {label(248, 76, degrees + "°", blue)}
        {label(248, 105, "직선의 각", teal)}
        {label(248, 125, degrees / 2 + "°", teal)}
        {label(248, 154, "교점의 높이", rust)}
        {label(248, 174, height.toFixed(3), rust)}
      </svg>
      <label style={{ display: "block", padding: "0.65rem" }}>
        중심각 θ
        <input
          style={{ width: "100%", display: "block" }}
          type="range"
          min="0"
          max="120"
          step="2"
          value={degrees}
          onChange={(event) => set(Number(event.currentTarget.value))}
        />
      </label>
    </>
  )
}

const diagrams = {
  lever: diagram(
    "영문 위키백과, Mechanical advantage의 Levers 절",
    wiki + "Mechanical_advantage&oldid=1380910401#Levers",
    "거리가 두 배인 쪽은 절반의 힘으로 버팁니다",
    "왼쪽과 오른쪽의 거리를 20 cm와 10 cm로 정했습니다. 막대의 무게는 무시했습니다. 화살표는 막대가 받는 힘입니다. 받침점에서는 위로 30 N을 받지만 지레팔이 0이므로 그 점에 대한 토크도 0입니다.",
    () => (
      <>
        {line("M22 102H298", ink)}
        {line("M40 102V130H280V102 M200 118V137", grid, true)}
        {line("M40 61V102L34 92M40 102L46 92", blue)}
        {line("M280 20V102L274 92M280 102L286 92", rust)}
        {line("M200 102L177 160H223Z", teal)}
        {dot(200, 102, teal)}
        {label(41, 48, "10 N", blue)}
        {label(240, 28, "20 N", rust)}
        {label(119, 123, "20 cm", blue)}
        {label(240, 123, "10 cm", rust)}
        {label(118, 78, "2 N·m ↶", blue)}
        {label(232, 78, "↷ 2 N·m", rust)}
        {label(200, 182, "받침점", teal)}
      </>
    )
  ),
  balance: diagram(
    "Lynch와 Park, Modern Robotics 273쪽 식 (8.4)",
    "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=291",
    "수직 운동의 힘을 수평 제동과 비교하기",
    "교재의 수직 운동 식에 질량 2 kg과 g = 9.81 m/s²를 넣어 두 힘이 같은 순간을 그렸습니다. 카트의 수직항력도 중력과 같습니다. 짧은 주황색 화살표만 수평으로 남습니다. 방향을 강조하려고 제동력의 길이는 확대했습니다.",
    () => (
      <>
        {label(78, 19, "위로 드는 물체")}
        {label(238, 19, "오른쪽 주행 중")}
        {[78, 238].map((x) => (
          <g key={x}>
            {line("M" + x + " 104v-51l-5 9m5 -9l5 9", blue)}
            {line("M" + x + " 104v51l-5 -9m5 9l5 -9", rust)}
            {label(x, 176, "중력 19.62 N", rust)}
          </g>
        ))}
        {dot(78, 104, ink)}
        {panel(212, 90, 52, 27)}
        {line("M180 118H290")}
        {line("M212 104H166L175 99M166 104L175 109", rust)}
        {label(185, 93, "2 N", rust)}
        {label(78, 40, "장력 19.62 N", blue)}
        {label(238, 40, "수직항력 19.62 N", blue)}
        {label(78, 196, "합력 0 N")}
        {label(238, 196, "합력 ← 2 N")}
      </>
    )
  ),
  components: diagram(
    "University of Vermont, Kinematics 5쪽 그림 2, 3",
    "https://www.uvm.edu/~ldonfort/P21S20/2_Kinematics.pdf#page=5",
    "가로 성분의 부호만 바꾼 두 벡터",
    "두 그림의 성분을 같은 원점에 맞췄습니다. 원문에는 51.3°와 143.1°라는 표기도 있습니다. 그림에 적힌 좌표 (3, 4)와 (−3, 4)로 atan2를 계산하면 각각 53.1°와 126.9°입니다. 모두 오른쪽 축부터 반시계 방향으로 잽니다.",
    () => (
      <>
        {line(
          "M25 162H298L289 157M298 162L289 167 M160 177V11L155 20M160 11L165 20"
        )}
        {line("M64 162V34H256V162", grid, true)}
        {line("M160 162L256 34L246 39M256 34L254 46", blue)}
        {line("M160 162L64 34L66 46M64 34L74 39", rust)}
        {label(63, 23, "(−3, 4)", rust)}
        {label(257, 23, "(3, 4)", blue)}
        {label(173, 50, "4")}
        {label(64, 181, "−3")}
        {label(256, 181, "3")}
        {label(160, 195, "단위 m")}
        {label(103, 112, "5", rust)}
        {label(217, 112, "5", blue)}
        {label(213, 152, "53.1°", blue)}
        {label(36, 87, "126.9°", rust)}
      </>
    )
  ),
  translation: diagram(
    "WPI RBE 550, L06 슬라이드 21부터 23",
    "https://users.wpi.edu/~zli11/teaching/rbe550_2018/LectureSlide_PDF/L06-Cspace.pdf#page=21",
    "로봇의 어느 점을 기준으로 장애물을 넓힐까요?",
    "장애물 A는 4칸 × 3칸, 로봇은 2칸 × 1칸인 직사각형으로 정했습니다. 주황 점이 로봇의 왼쪽 아래 모서리라서 오른쪽으로 2칸, 위로 1칸을 차지합니다. 이 모양을 뒤집으면 A가 왼쪽과 아래로 커집니다. 경계에 닿아도 충돌로 셉니다.",
    () => (
      <>
        {panel(36, 39, 144, 96, rust)}
        {panel(84, 39, 96, 72, blue)}
        {panel(36, 111, 48, 24, teal)}
        {dot(36, 135)}
        {dot(84, 111, teal)}
        {label(132, 79, "A", blue)}
        {label(136, 26, "4칸", blue)}
        {label(231, 68, "장애물 A", blue)}
        {label(240, 94, "기준점 금지 구역", rust)}
        {label(60, 129, "로봇", teal)}
        {line("M36 136V157H84V136 M180 111H195V135H180")}
        {label(61, 177, "2칸")}
        {label(219, 129, "1칸")}
        {label(194, 176, "모서리끼리 닿는 순간", teal)}
      </>
    )
  ),
  limited: diagram(
    "Stanford CS 237B, 16쪽판 5쪽 그림 5.5",
    "https://web.stanford.edu/class/cs237b/pdfs/lecture/cs237b_lecture_7.pdf#page=5",
    "원뿔을 법선력 1에서 자른 단면",
    "평면 접촉에서 마찰 계수를 0.5로 정했습니다. 점 P는 왼쪽 힘의 0.2배와 오른쪽 힘의 0.4배를 더한 결과입니다. 접선 성분은 −0.1 + 0.2 = 0.1이고 법선 성분은 0.6입니다. 원점의 가중치 0.4를 더하면 가중치의 합이 1입니다.",
    () => (
      <>
        {line("M20 162H300 M150 178V29")}
        <path
          d="M150 162L100 62H200Z"
          fill={teal}
          fillOpacity=".17"
          stroke={teal}
          strokeWidth="2"
        />
        {line("M100 62L76 14M200 62L224 14", teal, true)}
        {line("M150 162L160 102 M160 102H111", rust)}
        {dot(160, 102)}
        {dot(100, 62, blue)}
        {dot(200, 62, blue)}
        {label(152, 21, "법선력")}
        {label(53, 66, "(−0.5, 1)", blue)}
        {label(245, 66, "(0.5, 1)", blue)}
        {label(85, 107, "0.6", rust)}
        {label(235, 106, "P (0.1, 0.6)", rust)}
        {label(135, 184, "0")}
        {label(263, 184, "접선력")}
      </>
    )
  ),
  handedness: diagram(
    "Babylon.js 공식 문서, Why Handedness Matters",
    "https://doc.babylonjs.com/features/featuresDeepDive/mesh/transforms/coordinateSystems/#why-handedness-matters",
    "동쪽을 오른쪽에, 위쪽을 화면 위에 둡니다",
    "작업장을 남쪽에서 북쪽으로 봅니다. 원 안의 ×는 화면 안쪽으로 멀어지는 방향입니다. ENU의 둘째 축인 북쪽은 Babylon.js 기본 좌표계에서 셋째 축이 됩니다. 화면 안 같은 점의 이름만 바꿔 읽어 보세요.",
    () => (
      <>
        {label(76, 21, "오른손 ENU")}
        {label(233, 21, "왼손 Babylon.js")}
        {[55, 210].map((x, i) => (
          <g key={x}>
            {line("M" + x + " 140v-77l-5 8m5 -8l5 8", teal)}
            {line("M" + x + " 140h69l-8 -5m8 5l-8 5", blue)}
            <circle
              cx={x}
              cy={140}
              r={10}
              stroke={rust}
              fill="var(--study-bg)"
              strokeWidth={2}
            />
            {label(x, 145, "×", rust)}
            {label(x, 50, i ? "+y" : "U 위", teal)}
            {label(x + 66, 126, i ? "+x" : "E 동", blue)}
            {label(x, 176, i ? "+z" : "N 북", rust)}
          </g>
        ))}
      </>
    )
  ),
  drift: diagram(
    "Stanford EE 267, IMU 노트 4쪽 그림 3 오른쪽과 5쪽 식 (9)",
    "https://stanford.edu/class/ee267/notes/ee267_notes_imu.pdf#page=4",
    "멈춰 있는데도 각도가 커질까요?",
    "실측 곡선의 모양을 비교하도록 만든 예입니다. 실제 각도는 0°입니다. 자이로에 매초 0.5°의 오차를 주고 가속도계 각도는 +2°, −2°를 반복했습니다. 초록색은 직전 추정값에 0.5°를 더한 값과 새 가속도계 각도를 3 대 1로 섞은 결과입니다.",
    () => {
      let filtered = 0
      const data = Array.from({ length: 13 }, (_, t) => {
        const noisy = t === 0 ? 0 : t % 2 ? 2 : -2
        if (t) filtered = 0.75 * (filtered + 0.5) + 0.25 * noisy
        return [0.5 * t, noisy, filtered] as const
      })
      return (
        <>
          {line("M35 22V166 M35 122H297")}
          {label(17, 43, "6°")}
          {label(16, 127, "0°")}
          {label(17, 157, "−2°")}
          {[0, 6, 12].map((t) => (
            <g key={t}>{label(35 + 21 * t, 181, t + "초")}</g>
          ))}
          {([blue, rust, teal] as const).map((c, i) => (
            <g key={c}>
              {line(
                data
                  .map(
                    (row, t) =>
                      (t ? "L" : "M") +
                      (35 + 21 * t) +
                      " " +
                      svgNum(122 - 14 * row[i]!)
                  )
                  .join(" "),
                c
              )}
              {label(60 + 96 * i, 17, ["자이로", "가속도계", "혼합"][i]!, c)}
            </g>
          ))}
        </>
      )
    }
  ),
  sector: diagram(
    "영문 위키백과, Proofs of trigonometric identities의 Inequalities 절",
    wiki + "Proofs_of_trigonometric_identities&oldid=1377757985#Inequalities",
    "삼각형 두 개 사이에 낀 부채꼴",
    "각을 45°로 정했습니다. 원점 O에서 A까지의 길이는 1입니다. 안쪽 삼각형 OAB, 부채꼴 OAB, 바깥 삼각형 OAC 순으로 넓이가 커집니다. 세 넓이에 2를 곱하면 사인, 라디안으로 잰 각, 탄젠트가 됩니다.",
    () => (
      <>
        <path
          d="M23 171H163V31Z"
          stroke={rust}
          strokeWidth={2}
          fill="var(--study-orange-soft)"
        />
        <path
          d="M23 171H163A140 140 0 0 0 122 72Z"
          stroke={teal}
          strokeWidth={2}
          fill="var(--study-green-soft)"
        />
        <path
          d="M23 171H163L122 72Z"
          stroke={blue}
          strokeWidth={2}
          fill="var(--study-blue-soft)"
        />
        {line("M122 72V171", blue, true)}
        {label(22, 191, "O")}
        {label(162, 191, "A")}
        {label(108, 67, "B")}
        {label(164, 22, "C")}
        {label(75, 161, "45°")}
        {label(242, 36, "넓이 × 2")}
        {label(243, 72, "sin θ ≈ 0.707", blue)}
        {label(242, 108, "θ ≈ 0.785", teal)}
        {label(242, 144, "tan θ = 1", rust)}
      </>
    )
  ),
  errors: diagram(
    "영문 위키백과, Small-angle approximation 그림 3",
    wiki +
      "Small-angle_approximation&oldid=1354692382#Error_of_the_approximations",
    "몇 도까지 상대 오차가 1 %보다 작을까요?",
    "오차의 절댓값을 정확한 값의 절댓값으로 나눴습니다. 각 곡선은 1 %에 도달하면 멈춥니다. 0°에서 사인과 탄젠트의 상대 오차는 0으로 가까워지는 극한을 표시했습니다. 주황색은 탄젠트, 파란색은 사인입니다.",
    () => (
      <>
        {line("M35 44V155H299 M35 55H299", grid, true)}
        {label(17, 58, "1 %")}
        {label(17, 157, "0")}
        {[0, 10, 20, 30, 40].map((x) => (
          <g key={x}>{label(35 + x * 6.5, 177, x + "°")}</g>
        ))}
        {([ink, rust, blue, teal] as const).map((color, i) => {
          const end = [8.07, 9.91, 13.99, 37.93][i]!
          const samples = Array.from({ length: 101 }, (_, j) => {
            const deg = (end * j) / 100
            const x = (deg * Math.PI) / 180
            const relative =
              x === 0
                ? 0
                : Math.abs(
                    [
                      1 / Math.cos(x),
                      x / Math.tan(x),
                      x / Math.sin(x),
                      (1 - (x * x) / 2) / Math.cos(x),
                    ][i]! - 1
                  )
            return (
              (j ? "L" : "M") +
              svgNum(35 + deg * 6.5) +
              " " +
              svgNum(155 - 1e4 * relative)
            )
          })
          return (
            <g key={color}>
              {line(samples.join(" "), color)}
              {label(
                [45, 115, 180, 261][i]!,
                23,
                ["cos ≈ 1", "tan ≈ x", "sin ≈ x", "cos ≈ 1−x²/2"][i]!,
                color
              )}
              {dot(svgNum(35 + 6.5 * end), 55, color)}
            </g>
          )
        })}
      </>
    )
  ),
  stack: diagram(
    "영문 위키백과, Proofs of trigonometric identities의 Sine 절",
    wiki + "Proofs_of_trigonometric_identities&oldid=1377757985#Sine",
    "직각삼각형을 쌓아 세로 성분 더하기",
    "a = b = 30°로 정했습니다. 빗변이 1인 큰 삼각형의 높이는 sin 60°입니다. 점 P에서 가로선을 그으면 높이가 두 부분으로 나뉩니다. 아래와 위가 각각 약 0.433이므로 합은 약 0.866입니다.",
    () => (
      <>
        {line("M26 174H146 M26 174L106 35.436V174", ink)}
        {line("M26 174L146 104.718V174", teal)}
        {line("M106 35.436L146 104.718H106", rust)}
        {line("M135.608 110.718l-6 -10.392l10.392 -6", grid)}
        {label(157, 109, "P")}
        {label(80, 115, "b")}
        {label(78, 165, "a")}
        {label(55, 98, "1")}
        {label(235, 75, "sin b cos a", rust)}
        {label(235, 148, "cos b sin a", teal)}
        {line("M170 37H180V103H170", rust)}
        {line("M170 106H180V174H170", teal)}
      </>
    )
  ),
  bearings: diagram(
    "MIT 6.141 강의 12, 13부터 15쪽",
    "https://courses.csail.mit.edu/6.141/spring2014/pub/lectures/Lec12-Localization.pdf#page=13",
    "거리 오차의 폭이 같아도 겹치는 길이는 다릅니다",
    "강의의 거리 띠를 교점 부근에서 곧은 띠로 근사했습니다. 띠의 폭은 10 cm로 고정했습니다. 다른 띠의 중심선을 따라 가능한 길이는 10 cm를 교차각의 사인으로 나눈 값입니다. 각도가 30°로 줄면 길이가 두 배가 됩니다.",
    () => (
      <>
        {[0, 1].map((i) => (
          <g key={i} transform={"translate(" + (80 + 160 * i) + ",98)"}>
            {label(0, -73, i ? "30°" : "90°")}
            {panel(-69, -12, 138, 24, blue)}
            <g transform={i ? "rotate(-30)" : "rotate(-90)"}>
              {panel(-64, -12, 128, 24, teal)}
              {line(i ? "M-24 0H24" : "M-12 0H12", rust)}
              {dot(i ? -24 : -12, 0)}
              {dot(i ? 24 : 12, 0)}
            </g>
            {label(0, 89, i ? "20 cm" : "10 cm", rust)}
          </g>
        ))}
      </>
    )
  ),
  parallel: diagram(
    "영문 위키백과, Rodrigues’ rotation formula의 Derivation 절",
    "https://en.wikipedia.org/wiki/Rodrigues%27_rotation_formula#Derivation",
    "회전축에 평행한 성분은 그대로입니다",
    "회전축을 z축으로 정하고 (2, 0, 1)을 양의 방향으로 90° 돌렸습니다. 왼쪽은 돌리기 전의 옆모습입니다. 높이 1은 그대로 두고 오른쪽처럼 위에서 보면 반지름 2인 원을 따라갑니다. 도착점은 (0, 2, 1)입니다.",
    () => (
      <>
        {label(80, 23, "옆에서, 회전 전")}
        {label(236, 23, "위에서, 90° 회전")}
        {line("M31 50V152H139 M189 48V152H300")}
        {line("M31 152V107", teal)}
        {line("M31 107H121", blue)}
        {line("M31 152L121 107L114 117 M121 107L110 106", rust)}
        {label(16, 58, "z")}
        {label(139, 172, "x")}
        {label(17, 134, "1", teal)}
        {label(76, 99, "2", blue)}
        {line("M189 152H279 M189 152V62", blue)}
        {line("M279 152A90 90 0 0 0 189 62L198 57 M189 62L198 68", rust)}
        {dot(279, 152)}
        {dot(189, 62)}
        {label(299, 171, "x")}
        {label(177, 51, "y")}
        {label(225, 106, "90°", rust)}
      </>
    )
  ),
  slip: diagram(
    "영문 위키백과, Stick–slip phenomenon의 Details 절",
    wiki + "Stick%E2%80%93slip_phenomenon&oldid=1355833669#Details",
    "붙을 때 마찰력이 커지고 미끄러질 때 줄어듭니다",
    "손가락 대신 용수철에 매단 블록으로 원리를 봅니다. 블록이 바닥에 붙어 있을 때 손잡이만 오른쪽으로 움직이면 용수철이 늘어납니다. 정지 한계가 3 N이고 운동 마찰력이 2 N인 예입니다. 아래는 힘의 크기 변화를 단순화한 그림입니다.",
    () => (
      <>
        {panel(49, 14, 68, 39)}
        {label(83, 39, "블록", blue)}
        {line("M117 34H130l8 -10l16 20l16 -20l16 20l16 -20l8 10H232", ink)}
        {line("M226 21V47 M234 34H292L282 28M292 34L282 40", teal)}
        {line("M20 54H300")}
        {label(261, 19, "당김", teal)}
        {label(144, 78, "마찰력의 크기")}
        {line("M46 85V170H300 M46 110H291 M46 150H291", grid, true)}
        {line("M46 150L111 110M127 150L192 110M208 150L273 110", blue)}
        {line("M111 110V150H127M192 110V150H208M273 110V150H289", rust)}
        {label(23, 115, "3 N")}
        {label(23, 155, "2 N")}
        {label(90, 191, "붙음", blue)}
        {label(177, 191, "미끄러짐", rust)}
        {label(271, 191, "시간 →")}
      </>
    )
  ),
  kb: diagram(
    "Usenko 외, The Double Sphere Camera Model 그림 3과 식 (26), (27)",
    "https://arxiv.org/pdf/1807.08957v2#page=3",
    "광축의 뒤쪽까지 각도로 구분하기",
    "광축을 오른쪽으로 두고 가로 단면을 그렸습니다. 두 점의 옆 방향 거리는 모두 1입니다. 광축 방향 성분 z의 부호가 바뀌면 atan2는 60°와 120°를 구별합니다. 각도로 다항식을 계산한 값에 초점거리를 곱하면 사진의 반지름이 됩니다.",
    () => (
      <>
        {line("M27 140H301L292 135M301 140L292 145 M159 28V153")}
        {line("M159 140L219 36.077", blue)}
        {line("M159 140L99 36.077", rust)}
        {line("M99 140V36.077H219V140", grid, true)}
        {line("M207 140A48 48 0 0 0 183 98.431", blue)}
        {line("M191 140A32 32 0 0 0 143 112.287", rust)}
        {dot(99, 36.077)}
        {dot(219, 36.077, blue)}
        {label(245, 108, "60°", blue)}
        {label(70, 108, "120°", rust)}
        {label(98, 23, "뒤쪽", rust)}
        {label(217, 23, "앞쪽", blue)}
        {label(282, 132, "+z")}
        {label(99, 162, "z < 0", rust)}
        {label(219, 162, "z > 0", blue)}
        {label(160, 190, "θ = atan2(1, z)")}
      </>
    )
  ),
  corners: diagram(
    "Usenko 외, The Double Sphere Camera Model 7쪽 그림 6",
    "https://arxiv.org/pdf/1807.08957v2#page=7",
    "예측한 모서리가 실제 모서리에 겹칠까요?",
    "논문에서 왼쪽 아래 모서리의 차이가 보이는 두 모델을 골랐습니다. 네 계수를 쓴 KB 8의 예측은 실제 모서리에 가깝습니다. FOV는 더 크게 빗나갑니다. 원문 사진을 바둑판 네 칸으로 바꾸고 차이를 확대했습니다. 점의 거리는 측정값이 아닙니다.",
    () => (
      <>
        {["KB 8", "FOV"].map((name, i) => (
          <g key={name} transform={"translate(" + (31 + 157 * i) + ",48)"}>
            {label(50, -23, name)}
            {panel(0, 0, 100, 100)}
            <path
              d="M0 0H50V50H0Z M50 50H100V100H50Z"
              fill="var(--study-border)"
            />
            {[0, 50, 100].flatMap((x) =>
              [0, 50, 100].map((y) => {
                const corner = x === 0 && y === 100
                return (
                  <g key={x + "-" + y}>
                    <circle
                      cx={x}
                      cy={y}
                      r="6"
                      fill="var(--study-bg)"
                      stroke={ink}
                      strokeWidth={2}
                    />
                    {dot(
                      x + (corner ? (i ? 17 : 2) : 0),
                      y - (corner ? (i ? 12 : 1) : 0)
                    )}
                  </g>
                )
              })
            )}
          </g>
        ))}
        {label(78, 184, "○ 실제 모서리")}
        {label(235, 184, "● 예측 위치", rust)}
      </>
    )
  ),
  extrinsic: diagram(
    "MIT Foundations of Computer Vision, 그림 39.8, 39.9",
    camera + "summary_camera_projection",
    "카메라를 옮긴 위치와 물체에서 뺄 값",
    "두 좌표계의 방향은 같게 두고 가로와 깊이만 그렸습니다. 카메라 C가 월드 원점보다 오른쪽으로 2 m 이동하면 물체의 가로 좌표 3 m에서 2 m를 뺍니다. 초점거리 100 px를 곱하고 깊이 4 m로 나누면 주점 오른쪽 25 px에 찍힙니다.",
    () => (
      <>
        {line("M25 166V20M25 166H169", grid)}
        {line("M85 166V20M85 166H169", teal)}
        {line("M25 166L115 46", blue)}
        {line("M85 166L115 46", rust)}
        {line("M25 46H115V166", grid, true)}
        {line("M57 106H139", ink)}
        {dot(25, 166, blue)}
        {dot(85, 166, teal)}
        {dot(115, 46, ink)}
        {dot(100, 106)}
        {label(25, 188, "O", blue)}
        {label(85, 188, "C", teal)}
        {label(137, 32, "물체")}
        {label(239, 59, "월드 (3, 4) m", blue)}
        {label(239, 96, "카메라 (1, 4) m", rust)}
        {label(239, 140, "100 × 1/4")}
        {label(239, 164, "= 25 px", rust)}
        {label(128, 126, "상", rust)}
      </>
    )
  ),
  matches: diagram(
    "MIT Foundations of Computer Vision, 그림 40.6, 40.8",
    stereo + "stereomatch",
    "같은 모서리를 찾으면 깊이 차이가 보입니다",
    "카메라 둘을 수평으로 맞췄습니다. 사각형의 왼쪽 위와 삼각형 꼭대기를 짝지었습니다. 점선은 왼쪽 좌표를 오른쪽에 그대로 옮긴 위치입니다. 시차가 세 배인 사각형 꼭짓점은 삼각형 꼭짓점까지 거리의 3분의 1 깊이에 있습니다.",
    () => (
      <>
        {[0, 1].map((i) => (
          <g key={i} transform={"translate(" + (11 + 154 * i) + ",40)"}>
            {label(72, -17, i ? "오른쪽 영상" : "왼쪽 영상")}
            {panel(0, 0, 144, 118)}
            {panel(47 - 30 * i, 72, 32, 32, blue)}
            {line("M" + (101 - 10 * i) + " 16l-18 33h36Z", teal)}
            {dot(47 - 30 * i, 72)}
            {dot(101 - 10 * i, 16)}
            {i === 1 && (
              <>
                {line("M47 57V86M101 6V38", grid, true)}
                {line("M47 72H17L23 67M101 16H91", rust)}
              </>
            )}
          </g>
        ))}
        {label(80, 185, "사각형 30 px", blue)}
        {label(238, 185, "삼각형 10 px", teal)}
      </>
    )
  ),
  responses: diagram(
    "MIT Foundations of Computer Vision, 그림 24.27",
    "https://visionbook.mit.edu/convolutional_neural_nets.html#fig-convolutional_neural_networks-image_to_image_arch",
    "사진의 한 줄에서 위치마다 점수 읽기",
    "사진을 다섯 칸으로 줄이고 클래스도 컵과 배경 둘만 남겼습니다. 각 열의 두 확률을 더하면 1입니다. 숫자는 설명용으로 정했습니다. 이 예는 위치마다 분류하는 방식입니다. YOLO는 여기에 상자 위치까지 예측합니다.",
    () => (
      <>
        {label(43, 40, "입력")}
        {label(43, 109, "컵", blue)}
        {label(43, 156, "배경", teal)}
        {[1, 2, 8, 9, 1].map((n, i) => {
          const x = 92 + i * 49
          return (
            <g key={i}>
              <rect
                x={x - 20}
                y="18"
                width="40"
                height="37"
                rx="3"
                fill={
                  i === 2 || i === 3
                    ? "var(--study-orange)"
                    : "var(--study-blue-soft)"
                }
              />
              {line("M" + x + " 60v16l-4 -6m4 6l4 -6", grid)}
              {panel(x - 20, 86, 40, 36, blue)}
              {panel(x - 20, 133, 40, 36, teal)}
              {label(x, 109, (n / 10).toFixed(1), blue)}
              {label(x, 156, ((10 - n) / 10).toFixed(1), teal)}
              {label(x, 190, i + 1 + "칸")}
            </g>
          )
        })}
      </>
    )
  ),
  detection: diagram(
    "Illinois CS 444, 2026년 봄 12강 슬라이드 23부터 30",
    "https://slazebni.cs.illinois.edu/spring26/lec12_detection_intro.pdf#page=29",
    "정답 세 개를 모두 찾았는데 왜 AP가 1보다 작을까요?",
    "슬라이드의 다섯 점수와 정답 순서로 다시 계산한 그림입니다. 처음 두 개는 맞고 다음 두 개는 틀립니다. 다섯째가 마지막 정답입니다. 계단 아래 넓이는 2/3 × 1 + 1/3 × 0.6 = 13/15입니다.",
    () => (
      <>
        {label(66, 18, "정밀도")}
        {line("M40 23V154H293", ink)}
        {panel(40, 34, 156, 120, teal)}
        {panel(196, 82, 78, 72, teal)}
        {line("M40 34H196V82H274", teal)}
        {line("M196 34V94L274 82", grid, true)}
        {label(16, 39, "1.0")}
        {label(16, 87, "0.6")}
        {label(118, 172, "1/3")}
        {label(196, 172, "2/3")}
        {label(274, 172, "1")}
        {label(160, 196, "재현율")}
        {[
          [118, 34],
          [196, 34],
          [196, 74],
          [196, 94],
          [274, 82],
        ].map(([x, y], i) => (
          <g key={i}>
            {dot(x!, y!, [2, 3].includes(i) ? rust : blue)}
            {label(
              x! + (i === 2 || i === 3 ? -13 : 13),
              y! + (i === 0 ? -8 : 5),
              String(i + 1),
              [2, 3].includes(i) ? rust : blue
            )}
          </g>
        ))}
      </>
    )
  ),
  anchors: diagram(
    "Illinois CS 444, 2026년 봄 13강 슬라이드 7부터 11",
    "https://slazebni.cs.illinois.edu/spring26/lec13_detection.pdf#page=11",
    "처음부터 어떤 모양의 상자를 시험할까요?",
    "영역 제안 네트워크의 예시를 격자 한 점으로 줄였습니다. 중앙 점에서 모양이 다른 후보 세 개를 시험합니다. 오른쪽은 컵을 담기 좋은 세로로 긴 후보를 골라 물체에 맞게 옮긴 예입니다. 크기와 위치는 수업에서 정했습니다.",
    () => (
      <>
        {label(77, 23, "세 가지 후보")}
        {label(242, 23, "상자 조정")}
        {panel(13, 81, 128, 50, teal)}
        {panel(36, 65, 82, 82, blue)}
        {panel(52, 42, 50, 128, rust)}
        {dot(77, 106, ink)}
        {line("M149 106H177L169 100M177 106L169 112")}
        {line("M218 70H261L255 145H224Z M259 85Q289 94 257 113", ink)}
        {line("M207 42H257V170H207Z", grid, true)}
        {panel(213, 64, 65, 87, rust)}
        {dot(232, 106, grid)}
        {dot(245.5, 107.5)}
        {label(77, 193, "같은 중심")}
        {label(242, 193, "점선은 처음 후보")}
      </>
    )
  ),
  workers: diagram(
    "DeepWiki, WebAssembly Build의 Threading Models",
    "https://deepwiki.com/google-deepmind/mujoco/8.2-webassembly-build#threading-models",
    "두 빌드가 계산을 나누는 방법",
    "단일 스레드에서는 한 흐름으로 계산합니다. 멀티 스레드에서는 여러 작업자(Web Worker)가 메모리를 공유할 수 있습니다. 예로 두 작업자를 그렸습니다. 실제 작업자 수는 실행 환경과 설정에 따라 달라집니다.",
    () => (
      <>
        {label(80, 23, "단일 스레드")}
        {label(235, 23, "멀티 스레드")}
        {panel(14, 43, 132, 36)}
        {panel(169, 43, 132, 36)}
        {label(80, 66, "MuJoCo", blue)}
        {label(235, 66, "MuJoCo", blue)}
        {line(
          "M80 79V147 M235 79V89H195V99 M235 89H275V99 M195 129V147 M275 129V147"
        )}
        {panel(161, 99, 69, 30, teal)}
        {panel(240, 99, 69, 30, teal)}
        {label(195, 119, "작업자 1", teal)}
        {label(275, 119, "작업자 2", teal)}
        {panel(14, 147, 132, 37, rust)}
        {panel(169, 147, 132, 37, rust)}
        {label(80, 171, "메모리", rust)}
        {label(235, 171, "공유 메모리", rust)}
      </>
    )
  ),

  altitude: diagram(
    "D. Joyce, Clark University, Laws of cosines and sines",
    "https://mathcs.clarku.edu/~djoyce/trig/laws.html",
    "둔각에서 내린 높이와 부호가 있는 길이",
    "팔꿈치 B를 원점으로 두고 어깨 A 방향을 양으로 잡았습니다. 예시에서 C의 발 H는 B의 반대편이라 BH의 좌표가 음수입니다. AH의 길이는 AB에서 음수를 뺀 값입니다.",
    () => (
      <>
        {line("M28 144L197 144L263 33Z", blue)}
        {line("M197 144H263V33", rust, true)}
        {line("M252 144V133H263", rust)}
        {line("M164 144A33 33 0 0 1 214 116", teal)}
        {label(28, 163, "A")}
        {label(197, 163, "B")}
        {label(264, 24, "C")}
        {label(263, 163, "H")}
        {label(177, 103, "β", teal)}
        {label(286, 99, "높이", rust)}
        {label(112, 135, "위팔", blue)}
        {label(106, 72, "목표 거리", blue)}
        {label(159, 191, "AH = AB − BC cos β")}
      </>
    )
  ),
  incircle: diagram(
    "영문 위키백과, Law of cotangents",
    wiki + "Law_of_cotangents&oldid=1364817618",
    "접점에서 자르면 반각이 보입니다",
    "직각삼각형의 변을 3, 4, 5로 정했습니다. 반둘레 s는 6입니다. 밑변 오른쪽의 길이는 s − 3 = 3이고 반지름은 1입니다. 오른쪽 꼭짓점에서 각을 반으로 나누면 탄젠트는 1/3입니다.",
    () => (
      <>
        {line("M52 29V161H228Z", blue)}
        <circle
          cx="96"
          cy="117"
          r="44"
          stroke={teal}
          fill="var(--study-cyan-soft)"
          strokeWidth={2}
        />
        {line("M228 161L96 117V161", rust)}
        {line("M96 150H107V161", rust)}
        {dot(96, 117)}
        {dot(96, 161)}
        {label(32, 100, "3")}
        {label(155, 87, "5")}
        {label(74, 181, "1")}
        {label(159, 181, "3", rust)}
        {label(85, 142, "1", rust)}
        {label(154, 126, "β/2")}
        {label(237, 59, "s = 6")}
        {label(237, 80, "밑변 = 4")}
      </>
    )
  ),
  half: diagram(
    "영문 위키백과, Tangent half-angle formula",
    wiki + "Tangent_half-angle_formula&oldid=1384014004",
    "반지름이 1인 원에서 반각의 탄젠트 읽기",
    "왼쪽 끝에서 세로축까지의 거리는 1입니다. 중심각의 절반이 원주각이므로 초록 직선의 기울기와 주황색 선분의 길이는 모두 tan(θ/2)입니다. 90°를 넘기면 직선을 연장해 보세요.",
    () => <HalfAngle />
  ),
  wrap: diagram(
    "Illinois ECE 470, 20강 슬라이드 6",
    "https://publish.illinois.edu/ece470-intro-robotics/files/2026/11/ECE470FA26Lec20.pdf#page=6",
    "같은 형상으로 가는 두 경로",
    "둘째 joint를 고정한 예입니다. 파란 실선은 0에서 2.6 rad까지 곧장 갑니다. 주황 점선은 반대로 돌아 −π에서 +π 쪽으로 이어집니다. 두 경로의 길이를 더하면 한 바퀴입니다.",
    () => (
      <>
        {panel(32, 24, 150, 150, grid)}
        {line("M107 24V174", grid, true)}
        {line("M107 99H169L162 94M169 99L162 104", blue)}
        {line("M107 99H32M182 99H169", rust, true)}
        {line("M40 93L32 99L40 105M177 93L169 99L177 105", rust)}
        {dot(107, 99, ink)}
        {dot(169, 99, blue)}
        {label(94, 120, "0")}
        {label(154, 85, "2.6", blue)}
        {label(32, 192, "−π")}
        {label(182, 192, "π")}
        {label(210, 192, "θ₁")}
        {label(17, 26, "θ₂")}
        {label(248, 55, "직접 이동", blue)}
        {label(248, 75, "+2.6 rad", blue)}
        {label(248, 122, "경계 통과", rust)}
        {label(248, 142, "−3.68 rad", rust)}
      </>
    )
  ),
  sensor: diagram(
    "Stanford EE 267, IMU 노트 4쪽 그림 3 및 3.2절",
    "https://web.stanford.edu/class/ee267/notes/ee267_notes_imu.pdf#page=4",
    "가속도계의 두 축으로 나눈 1 g",
    "앞이 30° 들린 정지 상태를 가정했습니다. 위쪽 벡터를 몸체의 x축에 내리면 0.500 g, z축에 내리면 약 0.866 g입니다. 점선을 따라 두 성분을 더해 보세요.",
    () => (
      <>
        {line("M24 160H288", grid, true)}
        {line("M48 40L117 160L278 67", grid)}
        {line("M117 160L168.96 130", blue)}
        {line("M117 160L65.04 70", rust)}
        {line("M65.04 70L117 40L168.96 130", grid, true)}
        {line("M117 160V40L111 50M117 40L123 50", teal)}
        {dot(168.96, 130, blue)}
        {dot(65.04, 70)}
        {label(42, 29, "z축", rust)}
        {label(285, 61, "x축", blue)}
        {label(117, 28, "1 g", teal)}
        {label(51, 113, "0.866 g", rust)}
        {label(209, 134, "0.5 g", blue)}
        {label(186, 153, "30°")}
        {label(163, 187, "몸체의 앞쪽이 오른쪽입니다.")}
      </>
    )
  ),
  ranges: diagram(
    "MIT 6.141, 12강 8쪽",
    "https://courses.csail.mit.edu/6.141/spring2014/pub/lectures/Lec12-Localization.pdf#page=8",
    "거리 두 개를 만족하는 점은 어디일까요",
    "수업의 두 기준점 (0, 0), (4, 0)과 거리 √5, √13을 썼습니다. 가로로 1만큼 간 곳에서 위아래로 2씩 가면 어느 쪽에서도 두 거리 조건이 맞습니다.",
    () => (
      <>
        {line("M18 100H294M100 31V169", grid, true)}
        <circle
          cx={75}
          cy={100}
          r={svgNum(25 * Math.sqrt(5))}
          fill="none"
          stroke={blue}
          strokeWidth={2}
        />
        <circle
          cx={175}
          cy={100}
          r={svgNum(25 * Math.sqrt(13))}
          fill="none"
          stroke={teal}
          strokeWidth={2}
        />
        {line("M75 100L100 50L175 100", ink)}
        {line("M75 100L100 150L175 100", ink, true)}
        {dot(75, 100, blue)}
        {dot(175, 100, teal)}
        {dot(100, 50)}
        {dot(100, 150)}
        {label(66, 118, "L₁", blue)}
        {label(187, 118, "L₂", teal)}
        {label(100, 27, "(1, 2)", rust)}
        {label(74, 182, "(1, −2)", rust)}
        {label(68, 74, "√5", blue)}
        {label(156, 73, "√13", teal)}
      </>
    )
  ),

  lens: diagram(
    "Kumar 외, 4쪽 그림 4",
    lenses + "4",
    "Scene의 방향을 영상의 반지름으로 바꾸기",
    "광축에서 60° 벗어난 광선을 골랐습니다. 핀홀은 f tan 60° ≈ 1.73 f, 등거리는 각을 라디안으로 바꿔 약 1.05 f에 찍습니다. 같은 방향이라도 영상 중심과의 거리가 달라집니다.",
    () => (
      <>
        {line("M24 160H294M114 12V180")}
        {line("M39 160L114 30.1", blue)}
        {line("M79 160A40 40 0 0 0 59 125.36", teal)}
        {line("M114 160V81.46", rust)}
        {dot(114, 81.46)}
        {dot(114, 30.1, blue)}
        {dot(39, 160, ink)}
        {label(92, 136, "60°")}
        {label(77, 178, "f")}
        {label(273, 151, "광축")}
        {label(190, 35, "핀홀  1.73 f", blue)}
        {label(190, 86, "등거리  1.05 f", rust)}
        {label(164, 179, "영상 중심")}
      </>
    )
  ),
  curves: diagram(
    "Kumar 외, 5쪽 그림 5",
    lenses + "5",
    "같은 각도를 다섯 렌즈에 넣어 보기",
    "가로는 광축에서 잰 각도이고 세로는 반지름을 초점거리로 나눈 값입니다. 0°에서 출발해 60°까지 1° 간격으로 계산했습니다. 오른쪽은 60°의 값입니다.",
    () => (
      <>
        {line("M30 20V167H182")}
        {[0, 1, 2].map((t) => (
          <g key={t}>
            {line("M30 " + (167 - 72 * t) + "h146", grid, true)}
            {label(15, 172 - 72 * t, String(t))}
          </g>
        ))}
        {label(52, 20, "r/f")}
        {label(35, 187, "0°")}
        {label(103, 187, "30°")}
        {label(176, 187, "60°")}
        {MAPPINGS.map((model, i) => {
          const color = [blue, rust, teal, "var(--study-violet)", ink][i]!
          const values = Array.from({ length: 61 }, (_, a) =>
            radius(model, (a * Math.PI) / 180)!
          )
          const d = values
            .map(
              (r, a) =>
                (a === 0 ? "M" : "L") +
                svgNum(30 + (a * 146) / 60) +
                " " +
                svgNum(167 - 72 * r)
            )
            .join(" ")
          return (
            <g key={model}>
              {line(d, color, i === 3)}
              {line("M194 " + (30 + i * 34) + "h14", color, i === 3)}
              {label(
                260,
                35 + i * 34,
                ["핀홀", "입체사영", "등거리", "등입체각", "직교"][i] +
                  " " +
                  values[60]!.toFixed(3),
                color
              )}
            </g>
          )
        })}
      </>
    )
  ),
  cup: diagram(
    "Chi 외, UMI 3쪽 그림 3 및 7쪽 컵 실험",
    "https://arxiv.org/pdf/2402.10329v3#page=7",
    "어안 사진을 펴는 동안 화면에서 사라지는 것",
    "시야각과 성공 횟수는 논문 값입니다. 중앙에서 55° 옆에 컵을 두는 수업 예시에서는 어안에 보이던 컵이 좁은 화면 밖에 놓입니다. 실패 전부가 이 때문이라는 뜻은 아닙니다.",
    () => (
      <>
        {[155, 69].map((field, i) => {
          const a = (field * Math.PI) / 360
          const x = svgNum(138 * Math.sin(a)),
            y = svgNum(138 * Math.cos(a))
          return (
            <path
              key={field}
              d={
                "M160 156l" +
                -x +
                " " +
                -y +
                "a138 138 0 0 1 " +
                svgNum(2 * x) +
                " 0Z"
              }
              stroke={i ? blue : teal}
              strokeWidth={2}
              fill={i ? "var(--study-blue-soft)" : "var(--study-cyan-soft)"}
            />
          )
        })}
        {line("M160 156L250 93", rust, true)}
        {dot(160, 156, ink)}
        {line("M236 81H264L261 105H239ZM264 86C282 82 280 100 263 99", rust)}
        {label(251, 71, "컵", rust)}
        {label(160, 56, "69°", blue)}
        {label(160, 76, "11/20", blue)}
        {label(81, 100, "155°", teal)}
        {label(81, 118, "20/20", teal)}
        {label(160, 181, "손 카메라")}
      </>
    )
  ),
  window: diagram(
    "영문 위키백과, Snell’s window",
    wiki + "Snell%27s_window&oldid=1354659429",
    "물 밖의 하늘이 둥근 창 안에 모입니다",
    "공기와 물의 굴절률을 각각 1과 1.33으로 두었습니다. 수면을 스치듯 오는 두 광선의 물속 각도는 수직선 양쪽으로 약 48.75°씩입니다. 주황 선 밖에서는 물속이 반사되어 보입니다. 초록 점선은 그 방향의 예입니다.",
    () => (
      <>
        <rect
          x="0"
          y="52"
          width="320"
          height="152"
          fill="var(--study-blue-soft)"
        />
        <path d="M160 164L32.28 52H287.72Z" fill="var(--study-yellow-soft)" />
        {line("M0 52H320", blue)}
        {line("M160 164V30", grid, true)}
        {line("M5 51H32.28L160 164L287.72 51H315", rust)}
        {line("M160 164L5 81M160 164L315 81", teal, true)}
        {dot(160, 164, ink)}
        {label(160, 21, "공기")}
        {label(30, 132, "물", blue)}
        {label(122, 88, "48.75°", rust)}
        {label(202, 88, "48.75°", rust)}
        {label(160, 189, "물속의 눈")}
      </>
    )
  ),
  tray: diagram(
    "Heins와 Schoellig, 3쪽 그림 2 및 6쪽 그림 8",
    "https://arxiv.org/pdf/2305.17484v2#page=3",
    "물병이 미끄러지지 않게 받치는 방향",
    "수평 가속도 7.9 m/s²와 중력 가속도 9.81 m/s²를 넣은 이상적인 순간입니다. 쟁반을 약 39° 기울이면 수직항력만으로 위쪽 지지와 오른쪽 가속이 가능합니다. 실제 로봇의 각도를 측정한 결과는 아닙니다.",
    () => (
      <>
        {line("M16 113H288", grid, true)}
        <g transform="translate(112 113) rotate(38.84)">
          {line("M-98 0H110", blue)}
          <path
            d="M-17 -1V-52L-8 -62V-77H8V-62L17 -52V-1Z"
            fill="var(--study-blue-soft)"
            stroke={ink}
            strokeWidth={2}
          />
        </g>
        {line("M112 113V24H183.67", grid, true)}
        {line("M112 113L183.67 24L174 28M183.67 24V34", rust)}
        {label(69, 55, "중력 보상")}
        {label(153, 17, "가속")}
        {label(240, 55, "필요한 힘", rust)}
        {label(174, 134, "39°", blue)}
        {label(116, 186, "오른쪽으로 가속 →")}
      </>
    )
  ),
  ray: diagram(
    "MIT Foundations of Computer Vision, 그림 39.6",
    camera + "coordinate_systems_ray",
    "한 화소에서 뒤로 뻗는 광선",
    "수업에서 깊이와 높이의 비를 2 대 1로 잡았습니다. A에서 B로 가며 둘 다 두 배가 되면 높이를 깊이로 나눈 값은 그대로입니다. 카메라는 두 점을 같은 화소 p에 기록합니다.",
    () => (
      <>
        {line("M28 154H300M93 40V177")}
        {line("M28 154L280 28", teal)}
        {line("M154 91V154M280 28V154", blue, true)}
        {dot(28, 154, ink)}
        {dot(93, 121.5)}
        {dot(154, 91, blue)}
        {dot(280, 28, blue)}
        {label(41, 177, "핀홀")}
        {label(93, 29, "영상면")}
        {label(80, 115, "p", rust)}
        {label(142, 83, "A", blue)}
        {label(296, 28, "B", blue)}
        {label(155, 175, "깊이 2")}
        {label(275, 175, "깊이 4")}
      </>
    )
  ),
  calibration: diagram(
    "MIT Foundations of Computer Vision, 그림 39.14",
    camera + "reprojection_error",
    "재투영 오차를 화소로 읽기",
    "측정점에서 예측점까지 가로 3 px, 세로 4 px 어긋난 예입니다. 직선거리는 5 px입니다. 여러 점에서 이 거리를 작게 만드는 카메라 설정을 찾습니다.",
    () => (
      <>
        {panel(22, 20, 276, 147, grid)}
        {line("M94 50H160V138", grid, true)}
        {line("M94 50L160 138", rust)}
        {dot(94, 50, teal)}
        {dot(160, 138, blue)}
        {label(63, 55, "관측", teal)}
        {label(127, 41, "3 px")}
        {label(186, 94, "4 px")}
        {label(98, 103, "5 px", rust)}
        {label(196, 143, "예측", blue)}
        {label(160, 189, "화면 아래로 갈수록 세로 좌표가 커집니다.")}
      </>
    )
  ),
  stereo: diagram(
    "MIT Foundations of Computer Vision, 그림 40.5",
    stereo + "stereo",
    "평행한 두 카메라가 보는 가로 위치",
    "두 광축 사이 거리를 1 m, 초점거리를 120 px로 둔 위에서 본 예시입니다. 가운데 점이 4 m 앞에 있으면 주점 기준으로 왼쪽 영상은 +15 px, 오른쪽은 −15 px입니다. 두 좌표의 차이가 시차 30 px입니다.",
    () => (
      <>
        {line("M140.5 25V171H179.5V25", grid, true)}
        {line("M140.5 171L160 15L179.5 171", teal)}
        {line("M72 113H150M170 113H248", blue)}
        {dot(140.5, 171, ink)}
        {dot(179.5, 171, ink)}
        {dot(160, 15, teal)}
        {dot(147.75, 113)}
        {dot(172.25, 113)}
        {label(193, 19, "물체")}
        {label(88, 101, "+15 px", rust)}
        {label(230, 101, "−15 px", rust)}
        {label(89, 175, "왼쪽")}
        {label(230, 175, "오른쪽")}
        {label(160, 193, "1 m")}
      </>
    )
  ),
  epipolar: diagram(
    "MIT Foundations of Computer Vision, 그림 40.10~40.12",
    stereo + "epipolar_geometry_terminology",
    "한 점의 짝을 선 위에서 찾는 이유",
    "평행하게 정렬한 예시입니다. 왼쪽 점에서 뻗은 광선 위에 깊이가 다른 세 점을 놓으면 오른쪽 영상에서 모두 같은 줄에 찍힙니다. 일반적인 카메라 쌍에서는 이 선이 기울어질 수도 있습니다.",
    () => (
      <>
        {[12, 170].map((x, i) => (
          <g key={x}>
            {panel(x, 36, 138, 108, grid)}
            {label(x + 69, 24, i ? "오른쪽 영상" : "왼쪽 영상")}
            {line("M" + x + " 82h138", teal, true)}
            {i
              ? [36, 72, 96].map((q, k) => (
                  <g key={q}>
                    {dot(x + q, 82)}
                    {label(x + q, 71, ["A", "B", "C"][k]!)}
                  </g>
                ))
              : dot(x + 112, 82, blue)}
          </g>
        ))}
        {label(81, 168, "한 화소", blue)}
        {label(239, 168, "에피폴라 선", teal)}
        {label(160, 191, "깊이를 바꾸면 짝이 A → B → C로 이동합니다.")}
      </>
    )
  ),

  heads: diagram(
    "Ultralytics YOLO26, 그림 2와 그림 3",
    yolo + "6",
    "한 입력에서 갈라지는 두 검출 경로",
    "640 × 640 입력에서 세 격자의 칸 수를 더했습니다. 학습할 때는 두 헤드가 같은 특징을 씁니다. 추론 때는 아래 두 경로 중 하나를 씁니다.",
    () => (
      <>
        {panel(44, 8, 232, 44)}
        {label(160, 26, "공유 특징 · 세 해상도", blue)}
        {label(160, 44, "80² + 40² + 20² = 8,400")}
        {line("M160 52V63H80V77M160 63H240V77M80 115V139M240 115V139")}
        {panel(10, 77, 140, 38, rust)}
        {panel(170, 77, 140, 38, teal)}
        {label(80, 100, "one-to-many", rust)}
        {label(240, 100, "one-to-one", teal)}
        {panel(10, 139, 140, 51, rust)}
        {panel(170, 139, 140, 51, teal)}
        {label(80, 159, "여러 후보")}
        {label(80, 178, "NMS로 정리", rust)}
        {label(240, 159, "물체당 하나로 학습")}
        {label(240, 178, "NMS 생략", teal)}
      </>
    )
  ),
  nms: diagram(
    "MIT Foundations of Computer Vision, 그림 50.17 및 50.4.1.2절",
    "https://visionbook.mit.edu/object_recognition_v3.html#fig-detections",
    "점수가 높은 후보부터 남기기",
    "같은 클래스의 가로세로 60인 상자 둘을 가로로 10만큼 옮긴 예입니다. 겹친 넓이는 3,000이고 합친 넓이는 4,200입니다. IoU가 약 0.71로 기준 0.5를 넘어서 점수 0.72인 후보를 지웁니다.",
    () => (
      <>
        {[17, 185].map((x, i) => (
          <g key={x}>
            {label(x + 57, 22, i ? "NMS 뒤" : "NMS 앞")}
            {panel(x, 55, 60, 60, blue)}
            {label(x + 30, 46, "0.93", blue)}
            {!i && (
              <>
                {panel(x + 10, 55, 60, 60, rust)}
                {label(x + 40, 132, "0.72", rust)}
              </>
            )}
            {panel(x + 78, 116, 36, 35, teal)}
            {label(x + 96, 169, "0.81", teal)}
          </g>
        ))}
        {line("M139 94H175L166 87M175 94L166 101")}
        {label(160, 193, "떨어져 있는 0.81 후보는 남습니다.", teal)}
      </>
    )
  ),
  increment: diagram(
    "S. H. Żak, Purdue ECE 680, 9쪽 그림 5와 식 (22)",
    "https://engineering.purdue.edu/~zak/Second_ed/MPC_handout.pdf#page=9",
    "명령의 변화량이 실제 입력이 되기까지",
    "원문에서 제약을 넣기 전의 제어기는 목표 궤적과 현재 출력, 상태의 변화로 Δu를 구합니다. 입력을 누적하는 부분만 숫자로 펼쳤습니다. 직전 명령이 −1°이고 이번 변화량도 −1°이면 새 명령은 −2°입니다.",
    () => (
      <>
        {panel(14, 14, 290, 31, teal)}
        {label(159, 35, "목표 궤적 · 현재 출력 · 상태 변화", teal)}
        {line("M81 45V65L76 59M81 65L86 59")}
        {panel(12, 66, 136, 42, rust)}
        {panel(171, 66, 136, 42, blue)}
        {label(80, 83, "이번 변화량", rust)}
        {label(80, 100, "Δu = −1°", rust)}
        {label(239, 83, "직전 명령", blue)}
        {label(239, 100, "−1°", blue)}
        {line("M81 108V128H239V108M160 128V151L155 145M160 151L165 145")}
        {panel(61, 153, 198, 36, ink)}
        {label(160, 176, "새 명령 u = −2°")}
      </>
    )
  ),
  rectify: diagram(
    "Kumar 외, 11쪽 그림 13",
    lenses + "11",
    "넓은 시야를 어디에 투영할까요?",
    "원문은 세 방법의 보정 사진을 비교합니다. 여기서는 카메라를 위에서 봅니다. 정면의 평면은 옆을 향한 광선과 만나지 않습니다. 여러 평면을 이어 붙이거나 원통의 옆면을 쓰면 옆에서도 광선을 받을 수 있습니다.",
    () => (
      <>
        {["한 평면", "여러 평면", "원통"].map((s, i) => (
          <g key={s} transform={"translate(" + (55 + i * 105) + " 108)"}>
            {label(0, -82, s, ink)}
            {line(
              [
                "M-42 -42H42",
                "M-42 12V-25L-25 -42H25L42 -25V12",
                "M-42 0A42 42 0 0 1 42 0",
              ][i]!,
              blue
            )}
            {line("M0 0V-42", teal)}
            {line("M0 0H46", rust, true)}
            {dot(0, 0, ink)}
            {dot(0, -42, teal)}
            {i !== 0 && dot(42, 0)}
            {label(0, 45, i === 0 ? "90°는 빠짐" : "90°도 포함", rust)}
          </g>
        ))}
        {label(160, 185, "초록은 정면, 주황은 오른쪽을 향합니다.")}
      </>
    )
  ),
  pitch: diagram(
    "MIT VNAV, 11강 그림 11.1 및 11-2쪽 식 (11.5)~(11.9)",
    "https://vnav.mit.edu/material/11-ImageFormation-notes.pdf#page=1",
    "같은 길이를 세는 두 가지 화소 눈금",
    "초점거리 4 mm를 예로 들었습니다. 화소 하나가 0.01 mm이면 1 mm에 100개가 들어갑니다. 4에 100을 곱해도, 4를 0.01로 나누어도 400 px입니다. 아래 눈금은 센서의 작은 부분을 확대한 것입니다.",
    () => (
      <>
        {line("M40 30H280M40 24V36M280 24V36")}
        {label(160, 21, "0.08 mm")}
        {[4, 8].map((count, i) => (
          <g key={count} transform={"translate(40 " + (52 + 76 * i) + ")"}>
            {Array.from({ length: count }, (_, j) => (
              <g key={j}>
                {panel((240 * j) / count, 0, 240 / count, 27, i ? blue : teal)}
              </g>
            ))}
            {label(
              120,
              48,
              i ? "한 칸 0.01 mm · 8 px" : "한 칸 0.02 mm · 4 px",
              i ? blue : teal
            )}
          </g>
        ))}
      </>
    )
  ),
  corner: diagram(
    "R. C. Coulter, CMU-RI-TR-92-01, 8쪽 4.1절",
    "https://www.ri.cmu.edu/pub_files/pub3/coulter_r_craig_1992_1/coulter_r_craig_1992_1.pdf#page=14",
    "곧은 구간에서도 미리 돌기 시작합니다",
    "차에서 짧게 보면 목표점이 직선 위에 있습니다. 멀리 보면 곡선 위에 놓입니다. 수업 예시의 주황 원호는 현재 진행 방향에 접하면서 먼 목표점을 지나므로 도로 안쪽을 가로지릅니다.",
    () => (
      <>
        {line("M36 155H184A80 80 0 0 0 264 75V22", ink)}
        {line("M36 155L264 75", grid, true)}
        {line("M36 155A364.9 364.9 0 0 0 264 75", rust)}
        {line("M36 155H128", teal)}
        {dot(36, 155, ink)}
        {dot(128, 155, teal)}
        {dot(264, 75)}
        {label(36, 177, "차")}
        {label(128, 177, "가까운 목표", teal)}
        {label(219, 65, "먼 목표", rust)}
        {label(121, 105, "미리 꺾는 경로", rust)}
        {label(242, 167, "도로 중심선")}
      </>
    )
  ),
  lifetime: diagram(
    "MuJoCo 4.2.0, WebAssembly의 Memory management",
    "https://github.com/google-deepmind/mujoco/blob/4.2.0/wasm/README.md#memory-management",
    "엔진의 메모리와 복사한 숫자 구별하기",
    "수업의 한 실행 순서입니다. qpos를 가리키던 뷰는 엔진 상태를 따라갑니다. 해제 뒤에도 숫자를 읽으려면 사용 중에 배열로 복사합니다.",
    () => (
      <>
        {label(50, 21, "생성")}
        {label(162, 21, "계산")}
        {label(272, 21, "해제")}
        {panel(12, 32, 296, 36)}
        {label(158, 55, "MjModel", blue)}
        {panel(42, 77, 236, 36, teal)}
        {label(159, 100, "MjData · qpos", teal)}
        {line("M160 113V144L153 137M160 144L167 137", rust)}
        {label(225, 133, "Array.from", rust)}
        {panel(120, 147, 189, 36, rust)}
        {label(215, 169, "별도 배열에 보관", rust)}
      </>
    )
  ),
}

type Id = keyof typeof diagrams
export const robotFigureIds = Object.keys(diagrams) as Id[]
export function RobotSourceFigure({ id }: { id: Id }) {
  const { title, source, note, draw } = diagrams[id]
  return (
    <RebuiltFigure label={title} title={title} source={source} note={note}>
      <div
        data-robot-figure={id}
        style={{
          background: "var(--study-panel)",
          color: ink,
          margin: "auto",
          maxWidth: "31rem",
          fontSize: "14px",
          lineHeight: 1.4,
          borderRadius: "0.4rem",
        }}
      >
        {id === "half" ? (
          draw()
        ) : (
          <svg viewBox="0 0 320 204" role="img" aria-label={title}>
            {draw()}
          </svg>
        )}
        <style jsx>{`
          div :global(svg) {
            display: block;
            width: 100%;
            font: 14px sans-serif;
          }
        `}</style>
      </div>
    </RebuiltFigure>
  )
}
