"use client"

import { useState } from "react"
import { Choices, fmt } from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgCircle, svgLine, svgPoints } from "./svg-number"

const source =
  "https://math.libretexts.org/Bookshelves/Linear_Algebra/Interactive_Linear_Algebra_(Margalit_and_Rabinoff)/03%3A_Linear_Transformations_and_Matrix_Algebra/3.04%3A_Matrix_Multiplication"
const blue = "var(--fr-accent)"
const pink = "var(--fr-force)"
const muted = "var(--fr-faint)"
type Point = readonly [number, number]
type Matrix = readonly [Point, Point]
const T: Matrix = [
  [1, 1],
  [0, 1],
]
const U: Matrix = [
  [1, 0],
  [1, 1],
]
const k = Math.SQRT1_2
const turn45: Matrix = [
  [k, -k],
  [k, k],
]
const turn90: Matrix = [
  [0, -1],
  [1, 0],
]
const inputs = { right: [1, 0], up: [0, 1], diagonal: [1, 1] } as const
type Pair = "shear" | "turn"
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1]
const column = (m: Matrix, j: 0 | 1): Point => [m[0][j], m[1][j]]
const apply = (m: Matrix, q: Point): Point => [dot(m[0], q), dot(m[1], q)]

function multiply(left: Matrix, right: Matrix): Matrix {
  const row = (i: 0 | 1): Point => [
    dot(left[i], column(right, 0)),
    dot(left[i], column(right, 1)),
  ]
  return [row(0), row(1)]
}

export function matrixPath(pair: Pair, reverse: boolean) {
  const [left, right] = pair === "shear" ? [T, U] : [turn45, turn90]
  const first = reverse ? left : right
  const second = reverse ? right : left
  return { first, second, product: multiply(second, first) }
}

function tuple([x, y]: Point) {
  const show = (n: number) => (Number.isInteger(n) ? String(n) : fmt(n, 3))
  return "(" + show(x) + ", " + show(y) + ")"
}

// The dashed square always stays put. The shaded square is the image of
// the same unit cell after applying one matrix or the entire product.
const cell: readonly Point[] = [
  [0, 0],
  inputs.right,
  inputs.diagonal,
  inputs.up,
]
function Stage({
  label,
  matrix,
  input,
  turn,
  color,
}: {
  label: string
  matrix: Matrix
  input: Point
  turn: boolean
  color: string
}) {
  const screen = ([x, y]: Point): Point => [
    (turn ? 73 : 21) + 33 * x,
    (turn ? 91 : 139) - 33 * y,
  ]
  const transformed = (v: Point) => screen(apply(matrix, v))
  const bounds = turn ? [-1, 0, 1] : [0, 1, 2, 3]
  const lo = turn ? -1.66 : -0.28
  const hi = turn ? 1.66 : 3.25
  return (
    <>
      <text x="75" y="17" fontWeight={600} fill={color}>
        {label}
      </text>
      {bounds.map((i) => (
        <g key={i} stroke={muted} strokeWidth={i === 0 ? 1.8 : 0.7}>
          <line {...svgLine(screen([i, lo]), screen([i, hi]))} />
          <line {...svgLine(screen([lo, i]), screen([hi, i]))} />
        </g>
      ))}
      <text x={turn ? 140 : 141} y={turn ? 96 : 144}>
        x
      </text>
      <text x={turn ? 61 : 9} y={turn ? 36 : 33}>
        y
      </text>
      <polygon
        points={svgPoints(cell.map(screen))}
        stroke="currentColor"
        fill="none"
        strokeDasharray="4 3"
        strokeWidth={1.5}
      />
      <polygon
        points={svgPoints(cell.map(transformed))}
        stroke={color}
        fill={color}
        fillOpacity=".13"
        strokeWidth={2}
      />
      <line
        {...svgLine(screen([0, 0]), transformed(input))}
        stroke={color}
        strokeWidth={4}
      />
      <circle {...svgCircle(screen([0, 0]), 3.4)} />
      <circle
        {...svgCircle(transformed(input), 5.5)}
        fill={color}
        stroke="var(--fr-gap)"
        strokeWidth={1.5}
      />
      <text x="75" y="168" fontSize={16} fontWeight={600}>
        {tuple(apply(matrix, input))}
      </text>
    </>
  )
}

const chartStyle = {
  display: "block",
  margin: "0.75rem auto",
  maxWidth: 420,
  width: "100%",
}
function Composition() {
  const [pair, changePair] = useState<Pair>("shear")
  const [input, changeInput] = useState<keyof typeof inputs>("right")
  const q = inputs[input]
  const turn = pair === "turn"
  const names = turn ? (["45°", "90°"] as const) : (["T", "U"] as const)
  return (
    <RebuiltFigure
      label="같은 입력에서 두 변환의 순서를 바꾼 결과"
      title="어느 변환을 먼저 적용할까요?"
      source={{
        name: "Margalit과 Rabinoff, 3.4절 그림 6과 7, 두 회전의 합성",
        href: source + "#Composition_of_Linear_Transformations",
      }}
      note="교재의 두 전단변환과 두 회전을 각각 비교했습니다. (1, 0)은 전단 예제의 입력입니다. 다른 두 점과 점선 정사각형은 수업에서 덧붙였습니다."
    >
      <Choices
        label="변환"
        value={pair}
        onChange={changePair}
        options={[
          { value: "shear", label: "전단" },
          { value: "turn", label: "회전" },
        ]}
      />
      <Choices
        label="입력 q"
        value={input}
        onChange={changeInput}
        options={Object.entries(inputs).map(([key, point]) => ({
          value: key as keyof typeof inputs,
          label: tuple(point),
        }))}
      />
      <div aria-live="polite">
        {[false, true].map((reverse) => {
          const { first, product } = matrixPath(pair, reverse)
          const start = reverse ? names[0] : names[1]
          const end = reverse ? names[1] : names[0]
          const color = reverse ? pink : blue
          const title = turn ? end + " 더 회전" : end + start + "q"
          const description =
            start +
            " 적용 후 " +
            tuple(apply(first, q)) +
            ", 이어서 " +
            end +
            " 적용 후 " +
            tuple(apply(product, q))
          return (
            <svg
              key={start}
              role="img"
              aria-label={description}
              viewBox="0 0 328 176"
              style={chartStyle}
              fill="currentColor"
              fontSize={15}
              textAnchor="middle"
            >
              <Stage
                label={turn ? start + " 회전" : start + "q"}
                matrix={first}
                input={q}
                color={color}
                turn={turn}
              />
              <path
                d="M150 92H178M171 85L178 92L171 99"
                stroke="currentColor"
                strokeWidth={2}
                fill="none"
              />
              <g transform="translate(178 0)">
                <Stage
                  label={title}
                  matrix={product}
                  input={q}
                  color={color}
                  turn={turn}
                />
              </g>
            </svg>
          )
        })}
        <strong>
          {turn
            ? "두 순서 모두 원점을 중심으로 135° 돕니다."
            : "입력은 같은데 두 끝점이 다릅니다."}
        </strong>
      </div>
    </RebuiltFigure>
  )
}

function Entries({
  matrix,
  title,
  highlight,
  color,
}: {
  matrix: Matrix
  title: string
  highlight: (i: number, j: number) => boolean
  color: string
}) {
  return (
    <>
      <text x="36" y="17" fontSize={16}>
        {title}
      </text>
      <path
        d="M9 26H1V88H9M63 26H71V88H63"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      {matrix.map((row, i) =>
        row.map((value, j) => {
          const active = highlight(i, j)
          return (
            <g
              key={2 * i + j}
              transform={
                "translate(" + (21 + j * 30) + " " + (42 + i * 30) + ")"
              }
            >
              {active && (
                <rect
                  x="-14"
                  y="-14"
                  width="28"
                  height="28"
                  rx="4"
                  stroke={color}
                  fill={color}
                  fillOpacity=".15"
                />
              )}
              <text
                y="6"
                fill={active ? color : "currentColor"}
                fontWeight={active ? 700 : 400}
              >
                {value}
              </text>
            </g>
          )
        })
      )}
    </>
  )
}

const entries = { a: [0, 0], b: [0, 1], c: [1, 0], d: [1, 1] } as const
function Product() {
  const [order, setOrder] = useState<"TU" | "UT">("TU")
  const [entry, setEntry] = useState<keyof typeof entries>("a")
  const {
    first: right,
    second: left,
    product,
  } = matrixPath("shear", order === "UT")
  const [i, j] = entries[entry]
  const row = left[i]
  const col = column(right, j)
  const formula =
    row[0] +
    " × " +
    col[0] +
    " + " +
    row[1] +
    " × " +
    col[1] +
    " = " +
    product[i][j]
  return (
    <RebuiltFigure
      label="두 행렬의 행과 열에서 곱의 한 칸 찾기"
      title="한 칸을 고르면 어느 수를 곱할까요?"
      source={{
        name: "Margalit과 Rabinoff, 3.4절 그림 9",
        href: source + "#The_row-column_rule_for_matrix_multiplication",
      }}
      note="행과 열을 짝짓는 도해에 위의 두 전단변환을 넣었습니다."
    >
      <Choices
        label="행렬곱"
        value={order}
        onChange={setOrder}
        options={[
          { label: "TU", value: "TU" },
          { label: "UT", value: "UT" },
        ]}
      />
      <Choices
        label="결과 위치"
        value={entry}
        onChange={setEntry}
        options={Object.entries(entries).map(([key, [r, c]]) => ({
          value: key as keyof typeof entries,
          label: r + 1 + "행 " + (c + 1) + "열",
        }))}
      />
      <div aria-live="polite">
        <svg
          viewBox="0 0 306 103"
          role="img"
          aria-label={
            order + "의 " + (i + 1) + "행 " + (j + 1) + "열. " + formula
          }
          fill="currentColor"
          fontSize={19}
          textAnchor="middle"
          style={chartStyle}
        >
          <g transform="translate(4 0)">
            <Entries
              matrix={left}
              title={order.charAt(0)}
              color={blue}
              highlight={(r) => r === i}
            />
          </g>
          <text x="96" y="63">
            ×
          </text>
          <g transform="translate(117 0)">
            <Entries
              matrix={right}
              title={order.charAt(1)}
              color={pink}
              highlight={(_, c) => c === j}
            />
          </g>
          <text x="210" y="63">
            =
          </text>
          <g transform="translate(230 0)">
            <Entries
              matrix={product}
              title={order}
              color="var(--fr-stick)"
              highlight={(r, c) => r === i && c === j}
            />
          </g>
        </svg>
        <p style={{ textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
          <strong>{formula}</strong>
        </p>
      </div>
    </RebuiltFigure>
  )
}

export function MatrixOrderLab({
  mode = "composition",
}: {
  mode?: "composition" | "product"
}) {
  return mode === "product" ? <Product /> : <Composition />
}
