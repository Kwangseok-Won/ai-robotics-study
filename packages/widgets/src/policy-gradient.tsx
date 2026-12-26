"use client"

import { useId, useState } from "react"
import { scaleLinear } from "d3-scale"
import { line } from "d3-shape"
import {
  batchAt,
  batchSweep,
  clipSample,
  epochs,
  policyStep,
  replay,
  upperProbability,
  RETURN,
  type Route,
} from "@workspace/kinematics/policy-gradient"
import {
  Choices,
  FrictionFigure,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { LessonData } from "./lesson-data"
import { RebuiltFigure } from "./rebuilt-figure"
import { svgNum } from "./svg-number"
import styles from "./policy-gradient.module.css"

const accent = "var(--fr-accent)"
const force = "var(--fr-force)"
const muted = "var(--fr-muted)"
const grid = "var(--fr-border)"
const axis = "var(--fr-faint)"
const gap = "var(--fr-gap)"
const path = line<[number, number]>()
const pct = (v: number) => fmt(v * 100, 2) + "%"
const settings = {
  className: styles.graph,
  role: "img",
  fontSize: 13,
  fill: "currentColor",
} as const

function Steps({
  index,
  limit,
  onChange,
}: {
  index: number
  limit: number
  onChange: (index: number) => void
}) {
  return (
    <div className={styles.buttons}>
      <button type="button" onClick={() => onChange(0)} disabled={!index}>
        처음으로
      </button>
      <button
        type="button"
        onClick={() => onChange(index - 1)}
        disabled={!index}
      >
        이전
      </button>
      <button
        type="button"
        className={styles.primary}
        onClick={() => onChange(index + 1)}
        disabled={index === limit}
      >
        한 단계 진행
      </button>
      <button
        type="button"
        onClick={() => onChange(limit)}
        disabled={index === limit}
      >
        끝으로
      </button>
    </div>
  )
}

const deliveries: Record<string, Route[]> = {
  same: ["upper", "upper", "upper", "upper"],
  mixed: ["upper", "lower", "upper", "lower"],
}
export function TdDelivery() {
  const [record, setRecord] = useState("same")
  const [discount, setDiscount] = useState("0.9")
  const [index, seek] = useState(0)
  const trace = replay(deliveries[record]!, Number(discount))
  const update = trace[index - 1]
  const { s, u, d } = update?.after ?? { s: 0, u: 0, d: 0 }
  const route =
    update?.event.from === "d" || update?.event.to === "d" ? "d" : "u"
  const stop = update?.event.to ?? (update ? "end" : "s")
  const progress = scaleLinear([0, 4], [0, 182])
  const stage = update ? (update.event.from === "s" ? "출발" : "도착") : "준비"
  return (
    <FrictionFigure label="운반 기록 한 단계씩 학습하기">
      <div className={styles.caption}>
        어느 지점의 예상 점수가 먼저 바뀔까요?
      </div>
      <RadioChoices
        name={useId()}
        label="기록"
        value={record}
        onChange={setRecord}
        options={[
          { value: "same", label: "계속 위 길" },
          { value: "mixed", label: "위아래 교대" },
        ]}
      />
      <Choices
        label="할인율 γ"
        value={discount}
        onChange={setDiscount}
        options={[
          { value: "0.9", label: "0.9" },
          { value: "0", label: "0" },
        ]}
      />
      <svg
        {...settings}
        viewBox="0 0 320 238"
        aria-label={
          stage +
          " · 출발점 S " +
          fmt(s, 3) +
          ", 위 U " +
          fmt(u, 3) +
          ", 아래 D " +
          fmt(d, 3)
        }
      >
        <text x="4" y="15">
          {index}/8 단계
        </text>
        <text x="316" textAnchor="end" y="15">
          {index ? Math.ceil(index / 2) + "회차 · " + stage : "첫 관측 전"}
        </text>
        {(["u", "d"] as const).map((code, i) => {
          const y = i ? 124 : 48
          const used = !!update && code === route
          const active = used && stop === "end"
          return (
            <g key={code}>
              <path
                d={path([
                  [28, 86],
                  [158, y],
                  [284, y],
                ])!}
                fill="none"
                stroke={axis}
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              {used && (
                <path
                  d={path(
                    stop === "end"
                      ? [
                          [158, y],
                          [284, y],
                        ]
                      : [
                          [28, 86],
                          [158, y],
                        ]
                  )!}
                  strokeWidth="4"
                  stroke={accent}
                />
              )}
              <circle
                cx="158"
                cy={y}
                r="16"
                fill={stop === code ? accent : gap}
                stroke={accent}
                strokeWidth="2"
              />
              <text
                x="158"
                y={y + 5}
                textAnchor="middle"
                fill={stop === code ? gap : "currentColor"}
              >
                {code.toUpperCase()}
              </text>
              <rect
                x="249"
                y={y - 16}
                width="68"
                height="32"
                rx="6"
                fill={active ? accent : gap}
                stroke={accent}
              />
              <text
                x="283"
                y={y + 5}
                textAnchor="middle"
                fill={active ? gap : "currentColor"}
              >
                {i ? "빈칸 0" : "하역 4"}
              </text>
            </g>
          )
        })}
        <circle
          cx="28"
          cy="86"
          r="16"
          fill={stop === "s" ? accent : gap}
          stroke={accent}
          strokeWidth="2"
        />
        <text
          x="28"
          y="91"
          textAnchor="middle"
          fill={stop === "s" ? gap : "currentColor"}
        >
          S
        </text>
        {(
          [
            ["s", s],
            ["u", u],
            ["d", d],
          ] as const
        ).map(([name, v], i) => (
          <g key={name} transform={`translate(4 ${158 + 29 * i})`}>
            <text y="12">V({name.toUpperCase()})</text>
            <rect x="47" width="182" height="14" rx="3" fill={grid} />
            <rect
              x="47"
              width={svgNum(progress(v))}
              height="14"
              rx="3"
              fill={update?.event.from === name ? accent : muted}
            />
            <text x="309" y="12" fontWeight="bold" textAnchor="end">
              {fmt(v, 3)}
            </text>
          </g>
        ))}
      </svg>
      <Steps index={index} limit={trace.length} onChange={seek} />
      <div aria-live="polite" className={styles.reading}>
        {update ? (
          <>
            <div>
              목표값 = {update.event.reward} + {discount} ×{" "}
              {fmt(update.next, 3)} = {fmt(update.target, 3)}
            </div>
            <div>
              δ = {fmt(update.target, 3)} −{" "}
              {fmt(update.before[update.event.from], 3)} ={" "}
              {fmt(update.delta, 3)}
            </div>
            <Verdict tone="neutral">
              V({update.event.from.toUpperCase()}) ={" "}
              {fmt(update.before[update.event.from], 3)} + 0.5 × (
              {fmt(update.delta, 3)}) ={" "}
              {fmt(update.after[update.event.from], 3)}
            </Verdict>
          </>
        ) : (
          <Verdict tone="neutral">
            세 지점의 가치를 모두 0에서 시작합니다.
          </Verdict>
        )}
      </div>
      기록이나 할인율을 바꾸면 같은 단계까지 처음부터 다시 계산합니다.
    </FrictionFigure>
  )
}

// A sampled update from θ = 2 can reach 3.40, past the slider range.
const xTheta = scaleLinear([-3, 4], [42, 302])
const yReturn = scaleLinear([0, RETURN], [165, 25])
const expectedCurve = path(
  Array.from({ length: 141 }, (_, i): [number, number] => {
    const t = (i - 60) / 20
    return [xTheta(t), yReturn(RETURN * upperProbability(t))]
  })
)!

export function PolicySlope() {
  const [theta, setTheta] = useState(0)
  const [action, setAction] = useState<Route>("upper")
  const [base, setBase] = useState("value")
  const step = policyStep(theta, action, base === "value")
  const {
    p,
    pNew,
    thetaNew,
    advantage,
    score,
    gradient,
    expected,
    baseline,
    exactGradient,
  } = step
  const x = svgNum(xTheta(theta)),
    y = svgNum(yReturn(expected))
  const x1 = svgNum(xTheta(thetaNew)),
    y1 = svgNum(yReturn(RETURN * pNew))
  const tangent = path(
    [-0.8, 0.8].map((dx): [number, number] => [
      xTheta(theta + dx),
      yReturn(expected + dx * exactGradient),
    ])
  )!
  return (
    <FrictionFigure label="정책 경사로 바뀌는 위 길 확률">
      <div className={styles.caption}>한 번의 배송으로 정책을 바꿔 봅니다</div>
      <Choices<Route>
        label="관측한 행동"
        value={action}
        options={[
          { value: "upper", label: "위 길 U" },
          { value: "lower", label: "아래 길 D" },
        ]}
        onChange={setAction}
      />
      <RadioChoices
        name={useId()}
        label="기준선"
        value={base}
        options={[
          { value: "value", label: "정확한 V(S)" },
          { value: "zero", label: "0점" },
        ]}
        onChange={setBase}
      />
      <RangeField
        id={useId()}
        label="갱신 전 θ"
        min={-2}
        max={2}
        step={0.1}
        value={theta}
        display={fmt(theta, 1)}
        onChange={setTheta}
      />
      <svg
        {...settings}
        viewBox="0 0 320 252"
        aria-label={
          "θ를 " +
          fmt(theta) +
          "에서 " +
          fmt(thetaNew, 3) +
          "로 바꾸면 위 길 확률은 " +
          pct(p) +
          "에서 " +
          pct(pNew) +
          "가 됩니다."
        }
      >
        <text x="5" y="15">
          평균 할인 보상 J
        </text>
        {[0, 1.8, 3.6].map((v) => (
          <g key={v}>
            <text x="32" textAnchor="end" y={yReturn(v) + 5}>
              {v}
            </text>
            <path
              stroke={grid}
              d={path([
                [42, yReturn(v)],
                [302, yReturn(v)],
              ])!}
            />
          </g>
        ))}
        {[-3, -2, -1, 0, 1, 2, 3, 4].map((t) => (
          <g key={t}>
            <text x={svgNum(xTheta(t))} y="183" textAnchor="middle">
              {t}
            </text>
            <path
              stroke={grid}
              d={path([
                [xTheta(t), 25],
                [xTheta(t), 165],
              ])!}
            />
          </g>
        ))}
        <text x="320" y="183" textAnchor="end">
          θ
        </text>
        <path d={expectedCurve} fill="none" stroke={accent} strokeWidth="3" />
        <path
          d={tangent}
          stroke={force}
          strokeDasharray="4 3"
          strokeWidth="2.5"
        />
        <path
          d={path([
            [x, 165],
            [x, y],
            [x1, y1],
            [x1, 165],
          ])!}
          stroke={muted}
          strokeDasharray="3 3"
          fill="none"
        />
        <circle
          cx={x}
          cy={y}
          r="7"
          fill={gap}
          stroke={accent}
          strokeWidth="2.5"
        />
        <rect
          x={svgNum(x1 - 4)}
          y={svgNum(y1 - 4)}
          width="8"
          height="8"
          fill={force}
        />
        {[p, pNew].map((prob, i) => (
          <g key={i} transform={i ? "translate(0 241)" : "translate(0 211)"}>
            <text x="4" y="4">
              {i ? "■ 갱신 후" : "○ 갱신 전"}
            </text>
            <rect x="84" y="-8" width="156" height="15" rx="3" fill={grid} />
            <rect
              x="84"
              y="-8"
              width={svgNum(156 * prob)}
              height="15"
              rx="3"
              fill={i ? force : accent}
            />
            <text x="317" y="4" textAnchor="end">
              {pct(prob)}
            </text>
          </g>
        ))}
      </svg>
      <Values
        items={[
          ["받은 할인 보상 G", fmt(step.gain)],
          ["기준선 b", fmt(baseline, 3)],
          ["기준선과의 차이 G − b", fmt(advantage, 3)],
          ["로그 확률의 기울기", fmt(score, 3)],
          ["이번 표본의 추정치 g", fmt(gradient, 3)],
          ["점선의 기울기 J′", fmt(exactGradient, 3)],
        ]}
      />
      <div aria-live="polite">
        <Verdict tone="neutral">
          새 θ = {fmt(theta, 1)} + 0.5 × {fmt(gradient, 3)} ≈ {fmt(thetaNew, 3)}{" "}
          · 위 길 확률 {pct(pNew)}
        </Verdict>
      </div>
      <div className={styles.buttons}>
        <button
          type="button"
          onClick={() => {
            setTheta(0)
            setAction("upper")
            setBase("value")
          }}
        >
          기본값 복원
        </button>
      </div>
    </FrictionFigure>
  )
}

const ratioX = scaleLinear([0, 2], [40, 300])
function Key({ first, second }: { first: string; second: string }) {
  return (
    <div className={styles.key}>
      <span>{first}</span>
      <span>{second}</span>
    </div>
  )
}

function SignedCurve({
  sample,
  epsilon,
}: {
  sample: ReturnType<typeof clipSample>
  epsilon: number
}) {
  const { advantage, ratio, value, raw, limited } = sample
  const positive = advantage > 0
  const y = scaleLinear(positive ? [0, RETURN] : [-RETURN, 0], [137, 29])
  const lower = 1 - epsilon,
    upper = 1 + epsilon
  const left = svgNum(ratioX(lower)),
    right = svgNum(ratioX(upper))
  const x = svgNum(ratioX(ratio))
  const curve = path(
    [0, lower, upper, 2].map((r): [number, number] => [
      ratioX(r),
      y(clipSample(r, advantage, epsilon).value),
    ])
  )!
  const title = positive ? "위 길 U" : "아래 길 D"
  return (
    <div className={styles.sample}>
      <strong>
        {title} · A = {positive ? "+" : ""}
        {fmt(advantage, 1)}
      </strong>
      <svg
        {...settings}
        viewBox="0 0 320 166"
        aria-label={
          title +
          " 확률비 " +
          fmt(ratio) +
          ", 원래 값 " +
          fmt(raw) +
          ", 작은 값 " +
          fmt(value)
        }
      >
        <rect
          x={left}
          y="29"
          width={svgNum(right - left)}
          height="108"
          fill={grid}
        />
        {[0, advantage, 2 * advantage].map((v) => (
          <g key={v}>
            <text textAnchor="end" x="34" y={svgNum(y(v) + 4)}>
              {v}
            </text>
            <path
              d={path([
                [40, y(v)],
                [300, y(v)],
              ])!}
              stroke={grid}
            />
          </g>
        ))}
        {[0, lower, upper, 2].map((r) => (
          <g key={r}>
            <text textAnchor="middle" x={svgNum(ratioX(r))} y="156">
              {r}
            </text>
            <path
              d={path([
                [ratioX(r), 29],
                [ratioX(r), 137],
              ])!}
              stroke={axis}
            />
          </g>
        ))}
        <text x="40" y="15">
          점수
        </text>
        <text x="300" textAnchor="end" y="15">
          확률비 ρ = {fmt(ratio)}
        </text>
        <path d={curve} fill="none" stroke={accent} strokeWidth="4" />
        <path
          d={path([
            [40, y(0)],
            [300, y(2 * advantage)],
          ])!}
          stroke={force}
          strokeWidth="2"
          strokeDasharray="5 4"
        />
        <path
          d={path([
            [x, 29],
            [x, 137],
          ])!}
          stroke="currentColor"
          strokeDasharray="2 3"
        />
        <circle
          cx={x}
          cy={svgNum(y(raw))}
          r="6"
          fill={gap}
          stroke={force}
          strokeWidth="2"
        />
        <rect
          x={x - 4}
          y={svgNum(y(value) - 4)}
          width="8"
          height="8"
          fill={accent}
        />
      </svg>
      <div>
        원래 곱 {fmt(raw)} · 자른 뒤의 곱 {fmt(limited)}
      </div>
      <strong>작은 값 {fmt(value)}</strong>
    </div>
  )
}

export function PpoClip() {
  const [percent, set] = useState(80)
  const [margin, setMargin] = useState("0.2")
  const epsilon = Number(margin)
  const batch = batchAt(percent / 100, epsilon)
  return (
    <>
      <RebuiltFigure
        label="부호에 따라 달라지는 PPO 점수"
        title="위 길과 아래 길에서 어느 쪽이 평평해질까요?"
        source={{
          name: "PPO 논문 식 (7)과 그림 1 · PDF 3쪽",
          href: "https://arxiv.org/pdf/1707.06347v2#page=3",
        }}
        note="이전 확률은 두 길 모두 0.5입니다. 한 표본씩 고정하고 두 점수의 평균을 최대화합니다."
      >
        <RangeField
          id={useId()}
          label="후보 정책의 위 길 확률"
          value={percent}
          min={1}
          max={99}
          step={1}
          display={percent + "%"}
          onChange={set}
        />
        <div className={styles.buttons}>
          {[20, 40, 50, 60, 80].map((v) => (
            <button
              type="button"
              key={v}
              aria-pressed={percent === v}
              onClick={() => set(v)}
            >
              {v}%
            </button>
          ))}
        </div>
        <Choices
          label="폭 ε"
          value={margin}
          onChange={setMargin}
          options={["0.1", "0.2", "0.3", "0.4"].map((value) => ({
            value,
            label: value,
          }))}
        />
        <Key first="원래 곱" second="두 곱 중 작은 값" />
        <div className={styles.pair}>
          <SignedCurve sample={batch.upper} epsilon={epsilon} />
          <SignedCurve sample={batch.lower} epsilon={epsilon} />
        </div>
        <div aria-live="polite" className={styles.reading}>
          원래 곱의 평균 {fmt(batch.raw, 3)}
          <Verdict tone="neutral">
            PPO 평균 = ({fmt(batch.upper.value, 3)} + (
            {fmt(batch.lower.value, 3)})) ÷ 2 = {fmt(batch.mean, 3)}
          </Verdict>
        </div>
        가로축은 각 행동의 확률비입니다. 음영은 1 − ε부터 1 + ε까지입니다.
      </RebuiltFigure>
      <LessonData
        title="위 길 확률과 PPO 평균"
        description="한 행을 고르면 그 확률에서 위 길과 아래 길의 점수를 보여 줍니다. 폭 ε는 위 설정을 따릅니다."
        columns={[
          { label: "위 길 확률", digits: 2 },
          { label: "PPO 평균", digits: 3 },
          { label: "원래 평균", digits: 3 },
          { label: "위 길 점수", digits: 3 },
          { label: "아래 길 점수", digits: 3 },
        ]}
        rows={batchSweep(epsilon)}
        step={percent - 1}
        onSeek={(i) => set(i + 1)}
      />
    </>
  )
}

export function PpoEpochs() {
  const [eta, set] = useState("0.5")
  const [index, seek] = useState(1)
  const trace = epochs(Number(eta))
  const current = trace[index]!
  const x = scaleLinear([0, 8], [42, 304]),
    y = scaleLinear([0.5, 1], [175, 25])
  const series = (key: "p" | "q") =>
    path(
      trace
        .slice(0, index + 1)
        .map((row) => [svgNum(x(row.step)), svgNum(y(row[key]))])
    )!
  const px = svgNum(x(index))
  return (
    <FrictionFigure label="같은 기록으로 여러 번 갱신하기">
      <div className={styles.caption}>한 번에 60%를 넘을 수 있을까요?</div>
      <Choices
        label="학습률 η"
        value={eta}
        onChange={set}
        options={["0.1", "0.5", "2"].map((value) => ({ value, label: value }))}
      />
      <Key first="자르지 않고 학습" second="PPO로 학습" />
      <svg
        {...settings}
        viewBox="0 0 320 204"
        aria-label={
          "갱신 " +
          index +
          "회, 위 길 확률은 PPO " +
          pct(current.p) +
          ", 자르지 않으면 " +
          pct(current.q)
        }
      >
        <text x="4" y="15">
          위 길 확률
        </text>
        <text x="308" y="15" textAnchor="end">
          갱신 {index}회
        </text>
        {[0.5, 0.6, 0.7, 0.8, 0.9, 1].map((v) => (
          <g key={v}>
            <text x="36" y={svgNum(y(v) + 4)} textAnchor="end">
              {Math.round(v * 100)}%
            </text>
            <path
              d={path([
                [42, y(v)],
                [304, y(v)],
              ])!}
              stroke={v === current.boundary ? muted : grid}
              strokeDasharray={v === current.boundary ? "2 2" : undefined}
            />
          </g>
        ))}
        {trace.map((row) => (
          <text
            key={row.step}
            x={svgNum(x(row.step))}
            y="195"
            textAnchor="middle"
          >
            {row.step}
          </text>
        ))}
        <path d={series("p")} stroke={accent} strokeWidth="4" fill="none" />
        <path
          d={series("q")}
          stroke={force}
          strokeWidth="2"
          strokeDasharray="5 4"
          fill="none"
        />
        <circle
          cx={px}
          cy={svgNum(y(current.q))}
          fill={gap}
          stroke={force}
          r="6"
          strokeWidth="2"
        />
        <rect
          x={px - 4}
          y={svgNum(y(current.p) - 4)}
          width="8"
          height="8"
          fill={accent}
        />
      </svg>
      <Steps index={index} limit={8} onChange={seek} />
      <div aria-live="polite">
        <Values
          items={[
            ["자르지 않을 때 위 길 확률", pct(current.q)],
            ["PPO의 위 길 확률", pct(current.p)],
            ["PPO 평균", fmt(current.objective, 3)],
            ["다음 갱신에 쓸 기울기", fmt(current.gradient, 3)],
          ]}
        />
      </div>
      <Verdict tone="neutral">
        {current.gradient === 0
          ? "두 표본 모두 평평한 구간입니다. 같은 기록으로 한 번 더 계산해도 파란 선은 높아지지 않습니다."
          : "두 표본 모두 위 길 확률을 높이면 점수가 오릅니다."}
      </Verdict>
      ε는 0.2입니다. 학습률을 바꾸면 처음부터 같은 횟수만큼 다시 계산합니다.
    </FrictionFigure>
  )
}
