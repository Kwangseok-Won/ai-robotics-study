"use client"

/**
 * Lesson 17, section on what runs inside the phone. Two diagrams of the DeepWiki page on
 * MuJoCo's WebAssembly build show which files the build makes and which ones the browser
 * uses. This figure draws the same flow from the facts in the lesson, checked against
 * wasm/README.md and wasm/CMakeLists.txt of MuJoCo 4.2.0. It has no controls because
 * nothing in it depends on a value.
 */

import type { ReactNode } from "react"

import { RebuiltFigure } from "./rebuilt-figure"

const SOURCE = {
  name: "DeepWiki MuJoCo WebAssembly Build의 구조도",
  href: "https://deepwiki.com/google-deepmind/mujoco/8.2-webassembly-build#architecture-overview",
}

const LABEL =
  "빌드할 때는 Python 도구가 C 함수 정보로 C++ 연결 코드를 만들고, Emscripten이 이 코드와 엔진 소스 코드를 컴파일합니다. 결과는 mujoco.js, mujoco.wasm, mujoco.d.ts입니다. 실행할 때 브라우저는 mujoco.js와 mujoco.wasm만 받습니다. JavaScript가 mj_step을 부르면 WebAssembly가 운동을 계산해 각도와 위치를 돌려줍니다."

const WIDTH = 346

/** A file or a part of the program, with a second line that says what it is for. */
function Box({
  x,
  y,
  width,
  name,
  use,
  code = false,
}: {
  x: number
  y: number
  width: number
  name: string
  use?: string
  code?: boolean
}) {
  const middle = x + width / 2
  return (
    <g>
      <rect className="box" x={x} y={y} width={width} height={40} rx={4} />
      <text
        className={code ? "name code" : "name"}
        x={middle}
        y={y + (use ? 17 : 25)}
        textAnchor="middle"
      >
        {name}
      </text>
      {use && (
        <text className="muted" x={middle} y={y + 33} textAnchor="middle">
          {use}
        </text>
      )}
    </g>
  )
}

/** A program that turns the files above it into the ones below. */
function Tool({
  x,
  y,
  width,
  children,
}: {
  x: number
  y: number
  width: number
  children: ReactNode
}) {
  return (
    <g>
      <rect className="tool" x={x} y={y} width={width} height={26} rx={13} />
      <text x={x + width / 2} y={y + 17.5} textAnchor="middle">
        {children}
      </text>
    </g>
  )
}

function Down({ x, from, to }: { x: number; from: number; to: number }) {
  return (
    <g>
      <line className="shaft" x1={x} y1={from} x2={x} y2={to - 7} />
      <polygon
        className="head"
        points={`${x},${to} ${x - 4},${to - 8} ${x + 4},${to - 8}`}
      />
    </g>
  )
}

function Across({ y, from, to }: { y: number; from: number; to: number }) {
  const back = from < to ? -1 : 1
  return (
    <g>
      <line className="shaft" x1={from} y1={y} x2={to + 7 * back} y2={y} />
      <polygon
        className="head"
        points={`${to},${y} ${to + 8 * back},${y - 4} ${to + 8 * back},${y + 4}`}
      />
    </g>
  )
}

function Stage({
  y,
  height,
  title,
  where,
}: {
  y: number
  height: number
  title: string
  where: string
}) {
  return (
    <g>
      <rect
        className="stage"
        x={1}
        y={y}
        width={WIDTH - 2}
        height={height}
        rx={8}
      />
      <text className="name" x={12} y={y + 21}>
        {title}
      </text>
      <text className="muted" x={WIDTH - 12} y={y + 21} textAnchor="end">
        {where}
      </text>
    </g>
  )
}

export function WasmBuildFiles() {
  return (
    <RebuiltFigure
      label="MuJoCo를 브라우저에서 실행하기까지 쓰는 파일"
      title="빌드할 때 만드는 파일과 실행할 때 받는 파일"
      source={SOURCE}
      note="파일과 순서는 MuJoCo 4.2.0의 공식 안내와 빌드 설정에서 확인했습니다."
    >
      <svg
        viewBox={`0 0 ${WIDTH} 448`}
        role="img"
        aria-label={LABEL}
        fontSize={13}
      >
        <Stage
          y={1}
          height={292}
          title="빌드할 때"
          where="배포하는 쪽에서 한 번"
        />
        <Box x={12} y={34} width={148} name="C 함수 정보" />
        <Box x={186} y={34} width={148} name="엔진 소스 코드" />
        <Down x={86} from={74} to={87} />
        <Tool x={24} y={88} width={124}>
          ① Python 도구
        </Tool>
        <Down x={86} from={114} to={127} />
        <Box x={12} y={128} width={148} name="C++ 연결 코드" />
        <Down x={86} from={168} to={189} />
        <Down x={260} from={74} to={189} />
        <Tool x={12} y={190} width={322}>
          ② Emscripten으로 컴파일
        </Tool>
        <Down x={62} from={216} to={239} />
        <Down x={173} from={216} to={239} />
        <Down x={284} from={216} to={239} />
        <Box
          x={12}
          y={240}
          width={100}
          name="mujoco.js"
          use="불러오기와 호출"
          code
        />
        <Box
          x={123}
          y={240}
          width={100}
          name="mujoco.wasm"
          use="운동 계산"
          code
        />
        <Box
          x={234}
          y={240}
          width={100}
          name="mujoco.d.ts"
          use="타입 검사"
          code
        />
        <Down x={62} from={280} to={333} />
        <Down x={173} from={280} to={333} />
        <text x={184} y={317}>
          ③ 두 파일만 내려받기
        </text>
        <Stage
          y={334}
          height={113}
          title="실행할 때"
          where="스마트폰 브라우저에서"
        />
        <Box x={12} y={370} width={112} name="JavaScript" use="함수를 부름" />
        <Box x={222} y={370} width={112} name="WebAssembly" use="운동을 계산" />
        <Across y={382} from={128} to={218} />
        <text className="code" x={173} y={376} textAnchor="middle">
          mj_step
        </text>
        <Across y={400} from={218} to={128} />
        <text className="muted" x={173} y={415} textAnchor="middle">
          각도와 위치
        </text>
        <text x={173} y={437} textAnchor="middle">
          ④ 실습하는 동안 되풀이
        </text>
      </svg>
      <style jsx>{`
        svg {
          display: block;
          width: 100%;
          height: auto;
          max-width: 28rem;
          margin: 0 auto;
        }
        svg :global(text) {
          fill: currentColor;
        }
        svg :global(.name) {
          font-weight: 600;
        }
        svg :global(.code) {
          font-family: ui-monospace, monospace;
          font-size: 12px;
        }
        svg :global(.muted) {
          fill: var(--fr-muted);
          font-size: 12px;
        }
        svg :global(.stage) {
          fill: var(--fr-surface);
          stroke: var(--fr-border);
        }
        svg :global(.box) {
          fill: var(--fr-gap);
          stroke: var(--fr-faint);
          stroke-width: 1.5px;
        }
        svg :global(.shaft) {
          stroke: var(--fr-muted);
          stroke-width: 1.5px;
        }
        svg :global(.head) {
          fill: var(--fr-muted);
        }
        svg :global(.tool) {
          fill: color-mix(in srgb, var(--fr-accent) 16%, transparent);
          stroke: var(--fr-accent);
        }
      `}</style>
    </RebuiltFigure>
  )
}
