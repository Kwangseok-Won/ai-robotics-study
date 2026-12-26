"use client"

import { useId, useState } from "react"
import {
  type DistanceModel,
  backpropStep,
  bestSlope,
  regressionSample,
  regressionLoss,
  distanceFeatures,
  fitDistance,
  predictDistance,
  training,
  validation,
} from "@workspace/kinematics/ml-basics"
import {
  Choices,
  FrictionFigure,
  Playback,
  RangeField,
  Verdict,
} from "./friction-shared"
import { svgNum, svgPoints } from "./svg-number"

const chart = {
  display: "block",
  width: "100%",
  maxWidth: "31rem",
  margin: "0.6rem auto",
  fontVariantNumeric: "tabular-nums",
} as const

// Reconstruct the input and feature planes of the XOR example. Numbers in
// the markers denote the desired output, not an axis coordinate.
function XorPlanes() {
  const inputs = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ] as const
  return (
    <svg
      viewBox="0 0 320 156"
      role="img"
      aria-label="XOR에서 대각선으로 마주 보던 정답 1인 두 입력이 은닉층의 좌표 (1, 0)에 겹칩니다."
      fontSize={13}
      style={chart}
      fill="currentColor"
      textAnchor="middle"
    >
      <text x={76} y={15}>
        입력 (x₁, x₂)
      </text>
      <text x={236} y={15}>
        은닉층 (h₁, h₂)
      </text>
      <path
        d="M28 30V114H138 M181 30V114H304 M28 48H120V114M181 48H285V114"
        fill="none"
        stroke="var(--fr-faint)"
      />
      <path
        d="M142 76H162 M155 69L162 76L155 83"
        fill="none"
        stroke="currentColor"
      />
      {[28, 181].map((x) => (
        <g key={x}>
          <text x={x - 17} y={52}>
            1
          </text>
          <text x={x - 17} y={118}>
            0
          </text>
          <text x={x} y={142}>
            0
          </text>
        </g>
      ))}
      <text x={120} y={142}>
        1
      </text>
      <text x={233} y={142}>
        1
      </text>
      <text x={285} y={142}>
        2
      </text>
      <text x={233} y={83} fill="var(--fr-accent)">
        두 점
      </text>
      {inputs.map(([a, b]) => {
        const sum = a + b
        const output = sum - 2 * Math.max(0, sum - 1)
        return (
          <g key={2 * a + b}>
            {([0, 1] as const).map((hidden) => {
              if (hidden && a === 1 && b === 0) return null
              const x = hidden ? 181 + 52 * sum : 28 + 92 * a
              const y = 114 - 66 * (hidden ? Math.max(0, sum - 1) : b)
              return (
                <g
                  key={hidden}
                  transform={`translate(${svgNum(x)} ${svgNum(y)})`}
                >
                  <circle
                    r={12}
                    fill="var(--fr-gap)"
                    stroke={output ? "var(--fr-accent)" : "currentColor"}
                    strokeWidth={2}
                  />
                  <text
                    y={5}
                    fontWeight="bold"
                    fill={output ? "var(--fr-accent)" : "currentColor"}
                  >
                    {output}
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}

const px = (x: number) => svgNum(44 + 60 * (x + 2))
const py = (d: number) => svgNum(160 - 60 * d)

function CorridorLab() {
  const id = useId()
  const [model, setModel] = useState<DistanceModel>("line")
  const [steps, setSteps] = useState(1)
  const [half, setHalf] = useState<"full" | "half">("full")
  const [x, setX] = useState(-0.5)
  const { weights, trainLoss, validationLoss } = fitDistance(
    model,
    steps,
    half === "half" ? 3 / 16 : 3 / 8
  )
  const [a, b] = distanceFeatures(model, x)
  const prediction = predictDistance(model, weights, x)
  const distance = Math.abs(x)
  const line = model === "line"
  return (
    <FrictionFigure label="복귀 거리 예측 실험">
      <Choices
        label="모델"
        options={[
          { value: "line", label: "직선" },
          { value: "relu", label: "ReLU 신경망" },
        ]}
        value={model}
        onChange={setModel}
      />
      <Choices
        label="학습률"
        options={[
          { value: "full", label: "3/8" },
          { value: "half", label: "3/16" },
        ]}
        value={half}
        onChange={setHalf}
      />
      <RangeField
        id={id + "-steps"}
        label="학습 횟수"
        min={0}
        max={8}
        step={1}
        value={steps}
        display={steps + "회"}
        onChange={setSteps}
      />
      <RangeField
        id={id + "-position"}
        label="추론 위치 x"
        min={-2}
        max={2}
        step={0.25}
        value={x}
        display={x.toFixed(2) + " m"}
        onChange={setX}
      />
      <svg
        viewBox="0 0 320 219"
        style={chart}
        role="img"
        aria-label={`복귀 거리 그래프. 위치 ${x} m에서 예측 ${prediction.toFixed(3)} m, 실제 ${distance} m.`}
        fontSize={13}
        textAnchor="middle"
        fill="currentColor"
      >
        <text x={17} y={17} textAnchor="start">
          복귀 거리 (m)
        </text>
        <text x={288} y={17} textAnchor="end">
          위치 x (m) →
        </text>
        {[0, 1, 2].map((t) => (
          <g key={t}>
            <line
              x1={30}
              x2={300}
              y1={py(t)}
              y2={py(t)}
              stroke="var(--fr-faint)"
            />
            <text x={17} y={py(t) + 4}>
              {t}
            </text>
          </g>
        ))}
        {[-2, -1, 0, 1, 2].map((t) => (
          <g key={t}>
            <line
              x1={px(t)}
              x2={px(t)}
              y1={30}
              y2={166}
              stroke="var(--fr-border)"
            />
            <text x={px(t)} y={183}>
              {t}
            </text>
          </g>
        ))}
        <polyline
          points={svgPoints(
            training.map(([p]) => [
              px(p),
              py(predictDistance(model, weights, p)),
            ])
          )}
          fill="none"
          stroke="var(--fr-accent)"
          strokeWidth={3}
        />
        {training.map(([p, y]) => (
          <circle key={p} cx={px(p)} cy={py(y)} r={5} fill="currentColor" />
        ))}
        {validation.map(([p, y]) => (
          <path
            key={p}
            transform={`translate(${px(p)} ${py(y)})`}
            d="M0 -7L7 0L0 7L-7 0Z"
            fill="var(--fr-cone)"
          />
        ))}
        <line
          x1={px(x)}
          x2={px(x)}
          y1={py(prediction)}
          y2={py(distance)}
          stroke="var(--fr-force)"
          strokeWidth={2.5}
          strokeDasharray="4 2"
        />
        <circle
          cx={px(x)}
          cy={py(distance)}
          r={8}
          fill="none"
          stroke="var(--fr-force)"
          strokeWidth={2}
        />
        <rect
          x={px(x) - 4}
          y={py(prediction) - 4}
          width={8}
          height={8}
          fill="var(--fr-gap)"
          stroke="var(--fr-accent)"
          strokeWidth={2}
        />
        <text y={210} x={42}>
          ● 훈련
        </text>
        <text y={210} x={116} fill="var(--fr-cone)">
          ◆ 검증
        </text>
        <text y={210} x={192} fill="var(--fr-accent)">
          □ 예측
        </text>
        <text y={210} x={269} fill="var(--fr-force)">
          ○ 실제
        </text>
      </svg>
      <div aria-live="polite">
        <Verdict tone={prediction === distance ? "stick" : "neutral"}>
          예측 {prediction.toFixed(3)} m · 실제 {distance.toFixed(2)} m
          <br />
          훈련 손실 {trainLoss.toFixed(4)} · 검증 손실{" "}
          {validationLoss.toFixed(4)}
        </Verdict>
        <div>
          {line ? "기울기 a와 절편 b" : "왼쪽과 오른쪽의 가중치"}는 각각{" "}
          {weights[0].toFixed(3)}, {weights[1].toFixed(3)}입니다.
        </div>
        <div>
          {line ? "입력과 상수" : "두 ReLU의 출력"} ({a}, {b})에 각각 곱한 뒤
          더합니다.
        </div>
      </div>
      <Playback>
        <div className="mj-row">
          <button
            type="button"
            disabled={steps === 0}
            onClick={() => setSteps(0)}
          >
            학습 전으로
          </button>
          <button
            type="button"
            className="mj-key"
            disabled={steps === 8}
            onClick={() => setSteps((s) => s + 1)}
          >
            한 번 더 학습
          </button>
        </div>
      </Playback>
      <figcaption>
        모델이나 학습률을 바꾸면 가중치를 0에서 시작해 선택한 횟수만큼 다시
        학습합니다.
      </figcaption>
    </FrictionFigure>
  )
}

function RegressionFigure() {
  const id = useId()
  const [slope, setSlope] = useState(1.5)
  const loss = regressionLoss(slope)
  const lineY = (v: number) => svgNum(86 - 26 * v)
  const mseX = (a: number) => svgNum(193 + 55 * a)
  const mseY = (v: number) => svgNum(138 - 288 * (v - 0.2))
  return (
    <FrictionFigure label="같은 기울기에서 직선과 손실 비교">
      <RangeField
        id={id}
        label="기울기"
        min={0}
        max={2}
        step={0.05}
        value={slope}
        display={slope.toFixed(2)}
        onChange={setSlope}
      />
      <svg
        viewBox="0 0 320 169"
        role="img"
        style={chart}
        fontSize={13}
        textAnchor="middle"
        fill="currentColor"
        aria-label={`직선의 기울기가 ${slope.toFixed(2)}일 때 점 열 개의 평균제곱오차는 ${loss.toFixed(4)}입니다.`}
      >
        <text x={80} y={17}>
          입력과 예측
        </text>
        <text x={247} y={17}>
          기울기와 손실
        </text>
        <path
          d="M26 34V138H134M26 86H134M80 34V138M193 34V138H303"
          fill="none"
          stroke="var(--fr-faint)"
        />
        <text x={12} y={39}>
          2
        </text>
        <text x={12} y={91}>
          0
        </text>
        <text x={12} y={143}>
          −2
        </text>
        <text x={26} y={158}>
          −1
        </text>
        <text x={80} y={158}>
          0
        </text>
        <text x={134} y={158}>
          1
        </text>
        <text x={173} y={57}>
          0.5
        </text>
        <text x={173} y={142}>
          0.2
        </text>
        {[0, 1, 2].map((t) => (
          <text key={t} x={mseX(t)} y={158}>
            {t}
          </text>
        ))}
        <line
          x1={26}
          x2={134}
          y1={lineY(-slope)}
          y2={lineY(slope)}
          stroke="var(--fr-accent)"
          strokeWidth={2}
        />
        {regressionSample.map(([x, y], i) => (
          <g key={i}>
            <line
              x1={svgNum(80 + 54 * x)}
              x2={svgNum(80 + 54 * x)}
              y1={lineY(y)}
              y2={lineY(x * slope)}
              stroke="var(--fr-force)"
              strokeDasharray="2 2"
            />
            <circle
              cx={svgNum(80 + 54 * x)}
              cy={lineY(y)}
              r={2.8}
              stroke="var(--fr-gap)"
              strokeWidth={0.6}
            />
          </g>
        ))}
        <polyline
          points={svgPoints(
            Array.from({ length: 41 }, (_, i) => [
              mseX(i / 20),
              mseY(regressionLoss(i / 20)),
            ])
          )}
          stroke="var(--fr-cone)"
          strokeWidth={2}
          fill="none"
        />
        <circle
          cx={mseX(slope)}
          cy={mseY(loss)}
          r={4.5}
          fill="var(--fr-accent)"
        />
      </svg>
      <Verdict tone="neutral">
        손실 {loss.toFixed(4)} · 최소 손실 약{" "}
        {regressionLoss(bestSlope).toFixed(4)}
      </Verdict>
      <figcaption>
        왼쪽 점과 직선 사이의 세로 간격이 오차의 크기입니다. 오른쪽 파란 점은
        선택한 기울기에서의 손실입니다.
      </figcaption>
    </FrictionFigure>
  )
}

function ReluFigure() {
  const id = useId()
  const [z, setZ] = useState(-1)
  const output = Math.max(0, z)
  return (
    <FrictionFigure label="ReLU 그래프">
      <RangeField
        id={id}
        label="입력 z"
        value={z}
        min={-2}
        max={2}
        step={0.25}
        onChange={setZ}
        display={z.toFixed(2)}
      />
      <svg
        viewBox="0 0 320 150"
        role="img"
        aria-label={`ReLU에 ${z}을 넣으면 ${output}이 됩니다.`}
        style={chart}
        textAnchor="middle"
        fill="currentColor"
        fontSize={13}
      >
        <path d="M36 120H292M160 120V14" fill="none" stroke="var(--fr-faint)" />
        <text x={46} y={19}>
          출력 {output}
        </text>
        <text x={144} y={25}>
          2
        </text>
        <path
          d="M40 120H160L280 20"
          stroke="var(--fr-accent)"
          strokeWidth={3}
          fill="none"
        />
        {[-2, -1, 0, 1, 2].map((t) => (
          <text x={px(t) - 4} y={143} key={t}>
            {t}
          </text>
        ))}
        <line
          x1={px(z) - 4}
          x2={px(z) - 4}
          y1={120}
          y2={svgNum(120 - 50 * output)}
          stroke="var(--fr-force)"
          strokeDasharray="3 2"
        />
        <circle
          cx={px(z) - 4}
          cy={svgNum(120 - 50 * output)}
          r={5}
          fill="var(--fr-force)"
        />
      </svg>
      <figcaption>
        입력 {z}와 0 중 더 큰 쪽을 택한 결과는 {output}입니다.
      </figcaption>
    </FrictionFigure>
  )
}

function XorNetwork() {
  return (
    <FrictionFigure label="XOR에서 두 은닉 값을 만드는 방법">
      <svg
        viewBox="0 0 320 119"
        style={chart}
        role="img"
        aria-label="왼쪽 두 입력이 모두 가운데 두 ReLU에 연결되고 그 결과를 한 출력으로 합칩니다."
        fontSize={13}
        fill="currentColor"
        textAnchor="middle"
      >
        <text x={30} y={16}>
          입력
        </text>
        <text x={159} y={16}>
          은닉층
        </text>
        <text x={292} y={16}>
          출력
        </text>
        <path
          d="M42 45H96M42 45L96 94M42 94H96M42 94L96 45M222 45L280 69L222 94"
          fill="none"
          stroke="var(--fr-faint)"
          strokeWidth={2}
        />
        <rect
          x={96}
          y={29}
          width={126}
          height={32}
          rx={7}
          fill="var(--fr-body)"
        />
        <rect
          x={96}
          y={78}
          width={126}
          height={32}
          rx={7}
          fill="var(--fr-body)"
        />
        <text x={30} y={49}>
          x₁
        </text>
        <text x={30} y={98}>
          x₂
        </text>
        <text x={159} y={49}>
          h₁ = ReLU(s)
        </text>
        <text x={159} y={98}>
          h₂ = ReLU(s − 1)
        </text>
        <text x={291} y={74}>
          ŷ
        </text>
        <text x={252} y={45}>
          ×1
        </text>
        <text x={252} y={104}>
          ×(−2)
        </text>
      </svg>
      <XorPlanes />
      <figcaption>
        원 안의 숫자는 정답입니다. 두 입력 (1, 0)과 (0, 1)은 은닉층에서 같은 점
        (1, 0)에 놓입니다.
      </figcaption>
    </FrictionFigure>
  )
}

function BackpropLab() {
  const [stage, select] = useState<"forward" | "backward" | "update" | "test">(
    "forward"
  )
  const { initial, gradients, updated, before, after, opposite } =
    backpropStep()
  const test = stage === "test"
  const backward = stage === "backward"
  const learned = stage === "update" || test
  const weights = learned ? updated : initial
  const frame = test ? opposite : learned ? after : before
  const values = [frame.first, frame.second, frame.prediction]
  return (
    <FrictionFigure label="은닉층 두 개의 순전파와 역전파">
      <Choices
        label="계산 단계"
        options={[
          { value: "forward", label: "1. 순전파" },
          { value: "backward", label: "2. 역전파" },
          { value: "update", label: "3. 갱신" },
          { value: "test", label: "4. 반대편" },
        ]}
        value={stage}
        onChange={select}
      />
      <svg
        viewBox="0 0 320 235"
        style={chart}
        role="img"
        aria-label={`입력 ${test ? -2 : 2}, 첫 은닉층 ${frame.first}, 둘째 은닉층 ${frame.second}, 예측 ${frame.prediction}. ${backward ? "출력층부터 구한 가중치의 기울기는 -2, -2, -4입니다." : ""}`}
      >
        <g fontSize="14" textAnchor="middle" fill="currentColor">
          <text x="154" y="18">
            입력 {test ? -2 : 2} m
          </text>
          {["첫 은닉층", "둘째 은닉층", "출력층"].map((name, i) => {
            const y = 57 + i * 68
            return (
              <g key={name}>
                <path
                  d={`M154 ${y - 33}v14m-5 -5l5 5 5 -5`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <text x="45" y={y + 4}>
                  {name}
                </text>
                <rect
                  x="98"
                  y={y - 15}
                  width="112"
                  height="30"
                  rx="7"
                  fill="var(--fr-accent)"
                  fillOpacity=".09"
                  stroke="var(--fr-accent)"
                />
                <text x="154" y={y + 5}>
                  {values[i]}
                </text>
                <text x="259" y={y - 4}>
                  {["u", "v", "w"][i]} = {weights[i]}
                </text>
                {backward && (
                  <text x="259" y={y + 14} fill="var(--fr-force)">
                    기울기 {gradients[i]}
                  </text>
                )}
              </g>
            )
          })}
          {backward && (
            <path
              d="M306 208V40m-5 6 5 -6 5 6"
              stroke="var(--fr-force)"
              fill="none"
              strokeWidth="2"
            />
          )}
        </g>
      </svg>
      <div aria-live="polite">
        <Verdict tone="neutral">
          정답 2 m · 예측 {frame.prediction.toFixed(4)} m · 손실{" "}
          {frame.loss.toFixed(4)}
        </Verdict>
        {test
          ? "왼쪽에서는 첫 ReLU가 0을 내보냅니다. 오른쪽에서만 배운 이 경로로는 반대편 거리를 맞히지 못합니다."
          : learned
            ? "가중치 세 개를 함께 바꾼 뒤 같은 입력을 위에서 아래로 다시 계산했습니다."
            : backward
              ? "오른쪽 화살표를 따라 아래에서 위로 기울기를 구합니다. 아직 가중치는 그대로입니다."
              : "위에서 아래로 따라가세요. 은닉층에서는 가중치를 곱한 뒤 음수만 0으로 바꿉니다."}
      </div>
    </FrictionFigure>
  )
}

export function MlBasicsLab({
  source,
}: {
  source?: "backprop" | "regression" | "relu" | "xor"
}) {
  if (source === "backprop") return <BackpropLab />
  if (source === "regression") return <RegressionFigure />
  if (source === "relu") return <ReluFigure />
  if (source === "xor") return <XorNetwork />
  return <CorridorLab />
}
