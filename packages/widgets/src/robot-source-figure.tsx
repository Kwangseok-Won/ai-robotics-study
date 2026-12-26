"use client"

import { useState, type ReactNode } from "react"
import { MAPPINGS, radius } from "@workspace/kinematics/fisheye"
import { svgNum } from "./svg-number"
import { RebuiltFigure } from "./rebuilt-figure"

const blue = "#1556a3"
const ink = "#152943"
const rust = "#ad390b"
const teal = "#007261"
const grid = "#697991"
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
        <circle cx={110} cy={124} r={65} fill="#eaf5ff" stroke={grid} />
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
          fill="#dcf7ee"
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
    "장면의 방향을 영상의 반지름으로 바꾸기",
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
          const color = [blue, rust, teal, "#83419c", ink][i]!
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
              fill={i ? "#cee2ff" : "#cdf5e9"}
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
        <rect x="0" y="52" width="320" height="152" fill="#dfeeff" />
        <path d="M160 164L32.28 52H287.72Z" fill="#fff9de" />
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
            fill="#cce8fc"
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
          background: "#f8fafc",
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
