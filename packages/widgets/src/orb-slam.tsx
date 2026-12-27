"use client"

import { useState, useId } from "react"
import {
  trackingTrial,
  ORB_CAMERA,
  candidates,
  referencePatch,
  bestPatch,
  depthSweep,
  initialization,
  landmarkInMap,
  ODOM_POSE,
  stereoPoint,
} from "@workspace/kinematics/orb-slam"
import {
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { RebuiltFigure } from "./rebuilt-figure"
import { LessonData } from "./lesson-data"
import { svgNum } from "./svg-number"
import styles from "./orb-slam.module.css"

const paper =
  "https://courses.cs.washington.edu/courses/csep576/21au/resources/ORB-SLAM_A_Versatile_and_Accurate_Monocular_SLAM_System.pdf"
const { uLeft, cy, baseline } = ORB_CAMERA

function Patch({ png, name }: { png: string; name: string }) {
  return (
    <svg
      viewBox="0 0 41 41"
      className={styles.patch}
      role="img"
      aria-label={name}
    >
      <image href={`data:image/png;base64,${png}`} width="41" height="41" />
      <circle
        cx="20.5"
        cy="20.5"
        r="2"
        fill="var(--study-red)"
        stroke="var(--study-bg)"
        strokeWidth="0.8"
      />
    </svg>
  )
}

export function OrbMatch() {
  const [selected, pick] = useState(candidates[0]!)
  const { bits, id, distance, u, v, eligible } = selected
  const pass = selected === bestPatch
  return (
    <RebuiltFigure
      label="두 사진에서 같은 점 찾기"
      title="왼쪽 표식과 짝이 되는 후보를 눌러 보세요"
      source={{ name: "ORB-SLAM Ⅲ-A절 · PDF 3쪽", href: paper + "#page=3" }}
      note="표식과 좌표는 수업용입니다. OpenCV로 미리 구한 32바이트씩을 브라우저에서 비교합니다."
    >
      <div className={styles.patches}>
        <div className={styles.reference}>
          왼쪽
          <Patch png={referencePatch.png} name="왼쪽 선반 표식" />
          기준
        </div>
        {candidates.map((c) => (
          <button
            type="button"
            key={c.id}
            aria-pressed={id === c.id}
            onClick={() => pick(c)}
            aria-label={`오른쪽 후보 ${c.id}`}
          >
            {c.id}
            <Patch png={c.png} name={`후보 ${c.id}의 무늬`} />
            {c.distance}비트
          </button>
        ))}
      </div>
      <svg
        className={styles.graph}
        viewBox="0 0 320 137"
        role="img"
        aria-label={`왼쪽과 ${id}의 세로 좌표는 각각 ${cy}, ${v}픽셀입니다. ${distance}비트가 다릅니다.`}
        fill="currentColor"
        fontSize="13"
      >
        <text x="4" y="17">
          세로 좌표 v
        </text>
        <text x="316" y="17" textAnchor="end">
          왼쪽 {cy} · {id} {v} px
        </text>
        <path
          d="M12 58H308"
          stroke="var(--fr-cone)"
          strokeDasharray="4 3"
          strokeWidth="1.8"
        />
        <path
          d={`M40 58L280 ${svgNum(58 + (v - cy) * 0.35)}`}
          stroke="var(--fr-accent)"
          strokeWidth="2"
        />
        <circle cx="40" cy="58" r="5" fill="var(--fr-accent)" />
        <rect
          x="275"
          y={svgNum(53 + (v - cy) * 0.35)}
          width="10"
          height="10"
          fill="var(--fr-force)"
        />
        <text x="4" y="83">
          서로 다른 비트
        </text>
        <text x="316" y="83" textAnchor="end">
          {distance} / 256
        </text>
        <path fill="var(--fr-border)" d="M1 94H319V133H1Z" />
        <path
          fill="var(--fr-force)"
          d={bits
            .map((b, i) =>
              b
                ? `M${2 + (i % 64) * 5} ${95 + Math.floor(i / 64) * 10}h4v8h-4Z`
                : ""
            )
            .join("")}
        />
      </svg>
      <div aria-live="polite">
        <Verdict tone={pass ? "stick" : "slip"}>
          {id} ({u}, {v}) ·{" "}
          {!eligible
            ? `모양은 같아도 세로로 ${cy - v}픽셀 벗어납니다.`
            : pass
              ? "같은 줄에 있는 두 후보 중 다른 비트가 더 적습니다."
              : "같은 줄에 있지만 B보다 다른 비트가 많습니다."}
        </Verdict>
      </div>
    </RebuiltFigure>
  )
}

export function OrbStart() {
  const [score, set] = useState(43)
  const result = initialization(score, 100 - score)!
  const control = useId()
  return (
    <RebuiltFigure
      label="단안 초기화 모델 선택"
      title="평면으로 설명할 수 있는 대응점이 많아지면?"
      source={{ name: "ORB-SLAM 식 (3) · PDF 6쪽", href: paper + "#page=6" }}
      note="비교하기 쉽게 두 점수의 합을 100으로 정했습니다."
    >
      <RangeField
        id={control}
        min={0}
        max={100}
        step={1}
        label="H 점수"
        value={score}
        display={`${score}점 · F ${100 - score}점`}
        onChange={set}
      />
      <svg
        viewBox="0 0 320 138"
        className={styles.graph}
        fill="currentColor"
        fontSize="13"
        role="img"
        aria-label={`H의 비율 ${score}%. 논문 ${result.paper}, 초판 코드 ${result.original}, 3판 코드 ${result.third}.`}
      >
        <text x="108" y="16">
          0%
        </text>
        <text x="276" textAnchor="end" y="16">
          100%
        </text>
        {(
          [
            ["논문", 45, result.paper],
            ["초판 코드", 40, result.original],
            ["3판 코드", 50, result.third],
          ] as const
        ).map(([name, limit, choice], i) => (
          <g key={name} transform={`translate(0 ${i * 37 + 39})`}>
            <text y="5">
              {name} {limit}%
            </text>
            <rect
              x="108"
              y="-8"
              width="168"
              height="16"
              rx="3"
              fill="var(--fr-body)"
            />
            <rect
              x="108"
              y="-8"
              width={svgNum(1.68 * score)}
              height="16"
              rx="3"
              fill="var(--fr-cone)"
            />
            <path
              d={`M${svgNum(108 + limit * 1.68)} -13v26`}
              stroke="currentColor"
              strokeWidth="2"
            />
            <text
              x="301"
              y="5"
              fontSize="16"
              fontWeight="bold"
              textAnchor="middle"
            >
              {choice}
            </text>
          </g>
        ))}
      </svg>
      <Verdict tone="neutral">
        막대가 세로선을 넘으면 H를 시도합니다. 선에 닿기만 하면 F입니다.
      </Verdict>
    </RebuiltFigure>
  )
}

export function OrbDepth() {
  const [u, set] = useState(336)
  const id = useId()
  const { disparity, depth, x } = stereoPoint(u)!
  const near = stereoPoint(u - 1)!.depth,
    far = stereoPoint(u + 1)!.depth
  const pixel = (u: number) => 14 + (u - 328) * 8
  const y = (z: number) => svgNum(202 - 13 * z)
  const px = svgNum(85 + 225 * x)
  const right = 85 + baseline * 225
  return (
    <>
      <RebuiltFigure
        label="시차로 표식의 깊이 구하기"
        title="시차가 줄어들면 두 시선은 어디에서 만날까요?"
        source={{
          name: "ORB-SLAM2 식 (1), 그림 3 · PDF 4, 6쪽",
          href: "https://arxiv.org/pdf/1610.06475#page=4",
        }}
        note="점선은 카메라 간격의 40배인 깊이입니다. 두 카메라 사이가 보이도록 좌우를 늘려 그렸습니다."
      >
        <RangeField
          id={id}
          label="오른쪽 가로 좌표"
          min={330}
          max={354}
          step={1}
          value={u}
          display={`${u} px`}
          onChange={set}
        />
        <div className={styles.buttons}>
          {[336, 348, 354].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => set(k)}
              aria-pressed={k === u}
            >
              {k} px
            </button>
          ))}
        </div>
        <svg
          viewBox="0 0 320 244"
          className={styles.graph}
          role="img"
          aria-label={`시차 ${disparity}픽셀, 깊이 ${fmt(depth)}미터. 오른쪽으로 ${fmt(x)}미터.`}
          fill="currentColor"
          fontSize="13"
        >
          <text x="5" y="18">
            사진의 같은 줄
          </text>
          <text x="312" y="18" textAnchor="end">
            시차 {disparity} px
          </text>
          <path d="M10 40H309" stroke="var(--fr-faint)" />
          <path
            d={`M${pixel(u)} 40H${pixel(uLeft)}`}
            stroke="var(--fr-cone)"
            strokeWidth="4"
          />
          <circle cx={pixel(uLeft)} cy="40" r="5" fill="var(--fr-accent)" />
          <rect
            x={pixel(u) - 5}
            y="35"
            width="10"
            height="10"
            fill="var(--fr-force)"
          />
          <text x={pixel(u)} y="62" textAnchor="middle">
            {u}
          </text>
          <text x={pixel(uLeft)} y="62" textAnchor="middle">
            {uLeft}
          </text>
          <text x="5" y="83">
            위에서 본 두 시선
          </text>
          {[0, 2, 4, 6, 8].map((z) => (
            <g key={z}>
              <path d={`M46 ${y(z)}H310`} stroke="var(--fr-border)" />
              <text x="36" textAnchor="end" y={y(z) + 4}>
                {z} m
              </text>
            </g>
          ))}
          <path
            d={`M46 ${y(40 * baseline)}H310`}
            stroke="var(--fr-muted)"
            strokeDasharray="4 3"
          />
          <text x="53" y={y(40 * baseline) - 4}>
            4.8 m
          </text>
          <path
            d={`M85 202L${px} ${y(depth)}`}
            stroke="var(--fr-accent)"
            strokeWidth="2.5"
          />
          <path
            d={`M${right} 202L${px} ${y(depth)}`}
            stroke="var(--fr-force)"
            strokeWidth="2.5"
          />
          <circle cx="85" cy="202" r="5" fill="var(--fr-accent)" />
          <rect
            x={right - 5}
            y="197"
            width="10"
            height="10"
            fill="var(--fr-force)"
          />
          <circle
            cx={px}
            cy={y(depth)}
            r="6"
            fill="var(--fr-cone)"
            stroke="var(--fr-gap)"
            strokeWidth="2"
          />
          <text
            x={px > 242 ? px - 10 : px + 10}
            textAnchor={px > 242 ? "end" : "start"}
            y={y(depth) - 7}
            fontWeight="bold"
          >
            {fmt(depth)} m
          </text>
          <text x="99" y="230" textAnchor="middle">
            왼쪽 ●　■ 오른쪽
          </text>
          <text x="311" y="230" textAnchor="end">
            간격 12 cm
          </text>
        </svg>
        <Values
          items={[
            [
              "간격의 40배와 비교",
              depth < 40 * baseline ? "가까운 점" : "먼 점",
            ],
            ["깊이 Z", `${fmt(depth)} m`],
            ["오른쪽으로 X", `${fmt(x)} m`],
            ["시차가 1 px 더 클 때", `${near.toFixed(3)} m`],
            ["시차가 1 px 더 작을 때", `${far.toFixed(3)} m`],
          ]}
        />
      </RebuiltFigure>
      <LessonData
        title="시차와 깊이"
        description="시차가 1픽셀 작을 때 깊이가 얼마나 늘어나는지 마지막 열에서 확인하세요. 행을 고르면 위의 두 시선이 움직입니다."
        columns={[
          { label: "시차", unit: "px", digits: 0 },
          { label: "깊이", unit: "m", digits: 3 },
          { label: "오른쪽 u", unit: "px", digits: 0 },
          { label: "오른쪽 거리 X", unit: "m", digits: 3 },
          { label: "깊이 증가량", unit: "m", digits: 3 },
        ]}
        rows={depthSweep}
        step={disparity - 6}
        onSeek={(i) => set(uLeft - 6 - i)}
      />
    </>
  )
}

const xy = ([x, y]: readonly number[]) => `(${fmt(x!, 1)}, ${fmt(y!, 1)})`

export function OrbFrames() {
  const [yaw, set] = useState<"90" | "0">("90")
  const { mapPose, correction, map, odom } = landmarkInMap(336, Number(yaw))!
  const layers = [
    { pose: ODOM_POSE, point: odom, color: "var(--fr-muted)", name: "odom" },
    { pose: mapPose, point: map, color: "var(--fr-accent)", name: "map" },
  ]
  return (
    <RebuiltFigure
      label="Nav2에서 로봇 자세 보정하기"
      title="로봇은 그대로 두고 지도 기준의 추정을 바꿉니다"
      source={{
        name: "Nav2 AMCL의 map과 odom 변환 계산",
        href: "https://github.com/ros-navigation/navigation2/blob/b0008676498551f7c02bc8c195349b437e5a0323/nav2_amcl/src/amcl_node.cpp#L890-L931",
      }}
      note="비교를 위해 두 좌표계의 원점과 축을 종이 위에 포개어 그렸습니다. 한 칸은 1 m입니다."
    >
      <RadioChoices
        label="map에서 로봇이 보는 방향"
        name={useId()}
        value={yaw}
        options={[
          { value: "90", label: "위 90°" },
          { value: "0", label: "오른쪽 0°" },
        ]}
        onChange={set}
      />
      <svg
        className={styles.graph}
        viewBox="0 0 320 247"
        role="img"
        aria-label={`세모는 로봇, 원은 표식입니다. odom의 표식 ${xy(odom)}, map의 표식 ${xy(map)}`}
        fill="currentColor"
        fontSize="13"
      >
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i}>
            <path
              d={`M${36 + 43 * i} 10V225${i < 6 ? `M36 ${225 - 43 * i}H294` : ""}`}
              stroke="var(--fr-border)"
            />
            <text x={36 + 43 * i} y="242" textAnchor="middle">
              {i}
            </text>
            {i > 0 && i < 6 && (
              <text x="21" y={229 - 43 * i} textAnchor="middle">
                {i}
              </text>
            )}
          </g>
        ))}
        {layers.map(({ pose, point, color, name }) => {
          const [x, y] = pose.origin
          const u = 36 + 43 * x,
            v = 225 - 43 * y
          const px = svgNum(36 + 43 * point[0]),
            py = svgNum(225 - 43 * point[1])
          return (
            <g key={name} fill={color}>
              <path
                stroke={color}
                strokeWidth="2"
                strokeDasharray="4 4"
                d={`M${u} ${v}L${px} ${py}`}
              />
              <circle r="6" cx={px} cy={py} />
              <path
                d="M13 0L-9 9L-6 0L-9 -9Z"
                transform={`translate(${u} ${v}) rotate(${svgNum((-pose.yaw * 180) / Math.PI)})`}
              />
              <text x={u} y={v + 23} textAnchor="middle" fontWeight="bold">
                {name}
              </text>
            </g>
          )
        })}
      </svg>
      <Values
        items={[
          ["odom의 표식", xy(odom) + " m"],
          ["map의 표식", xy(map) + " m"],
          ["map ← odom 회전", fmt((correction.yaw * 180) / Math.PI, 0) + "°"],
          ["회전 뒤 더할 값", xy(correction.origin) + " m"],
        ]}
      />
      <Verdict tone="neutral">
        {yaw === "90"
          ? "방향이 같아서 모든 점에 (1, 1) m를 더하면 됩니다."
          : "시계 방향으로 90° 돌리고 (2, 4) m를 더합니다. 위치만 빼면 표식이 엉뚱한 곳에 남습니다."}
      </Verdict>
    </RebuiltFigure>
  )
}

export function OrbTrack() {
  const [cm, set] = useState(3)
  const { points, cost } = trackingTrial(cm)
  return (
    <RebuiltFigure
      label="재투영 오차 줄이기"
      title="두 점이 모두 사진 위에 겹치도록 카메라 위치를 맞추세요"
      source={{
        name: "ORB-SLAM 부록 식 (5)부터 (7) · PDF 15쪽",
        href: paper + "#page=15",
      }}
      note="두 점의 위치는 고정하고 카메라의 가로 위치 하나만 바꿉니다."
    >
      <RangeField
        id={useId()}
        label="추정한 카메라 위치"
        min={-5}
        max={5}
        step={1}
        value={cm}
        display={
          cm === 0 ? "원점" : `${cm > 0 ? "오른쪽" : "왼쪽"} ${Math.abs(cm)} cm`
        }
        onChange={set}
      />
      <svg
        className={styles.graph}
        viewBox="0 0 320 184"
        fill="currentColor"
        fontSize="13"
        role="img"
        aria-label={points
          .map(
            (p) =>
              `깊이 ${p.z} m, 관측 ${p.observed}, 예상 ${fmt(p.predicted, 0)}픽셀`
          )
          .join(". ")}
      >
        <text x="12" y="16" fill="var(--fr-cone)">
          ● 사진에서 찾은 위치
        </text>
        <text x="308" y="16" textAnchor="end" fill="var(--fr-force)">
          □ 지도에서 예상한 위치
        </text>
        {points.map((p) => {
          const x = svgNum(160 - 13 * p.error)
          return (
            <g transform={`translate(0 ${p.z === 2 ? 65 : 140})`} key={p.z}>
              <text x="12" y="-18">
                깊이 {p.z} m
              </text>
              <text x="308" y="-18" textAnchor="end">
                오차 {fmt(p.error, 0)} px
              </text>
              <path d="M16 0H304" stroke="var(--fr-faint)" />
              <path
                d={`M160 0H${x}`}
                stroke="var(--fr-force)"
                strokeWidth="3"
              />
              <circle cx="160" r="6" fill="var(--fr-cone)" />
              <rect
                x={x - 9}
                y="-9"
                width="18"
                height="18"
                fill="none"
                stroke="var(--fr-force)"
                strokeWidth="2.5"
              />
              <text x="160" y="31" textAnchor="middle">
                {p.observed} px · 예상 {fmt(p.predicted, 0)} px
              </text>
            </g>
          )
        })}
      </svg>
      <Verdict tone={cm === 0 ? "stick" : "neutral"}>
        오차 제곱의 합 {fmt(cost, 0)} px² ·{" "}
        {cm === 0 ? "두 점 모두 겹칩니다." : "가까운 점이 두 배 더 움직입니다."}
      </Verdict>
    </RebuiltFigure>
  )
}

/** The common points, not elapsed time, determine the strongest neighbour. */
export function OrbMap() {
  const [mode, set] = useState<"aisle" | "shelf">("aisle")
  const back = mode === "shelf"
  const shared = back ? [38, 17] : [5, 32]
  return (
    <RebuiltFigure
      label="키프레임과 공동 관측 그래프"
      title="새 사진과 가장 많은 점을 공유하는 키프레임은?"
      source={{ name: "ORB-SLAM 그림 1, 2 · PDF 4쪽", href: paper + "#page=4" }}
      note="함께 본 점이 15개 이상일 때만 선을 그립니다. 수치는 비교를 위해 정했습니다. 실제 시스템은 여러 이웃을 사용합니다."
    >
      <RadioChoices
        name={useId()}
        label="현재 카메라가 보는 곳"
        value={mode}
        onChange={set}
        options={[
          { value: "aisle", label: "계속 복도 보기" },
          { value: "shelf", label: "선반 다시 보기" },
        ]}
      />
      <svg
        className={styles.graph}
        viewBox="0 0 320 248"
        role="img"
        aria-label={`추적, 지역 지도 작성, 루프 닫기가 지도를 공유합니다. 현재 키프레임은 선반과 ${shared[0]}점, 복도와 ${shared[1]}점을 공유합니다.`}
        fill="currentColor"
        fontSize="13"
        textAnchor="middle"
      >
        {["추적", "지역 지도 작성", "루프 닫기"].map((job, i) => (
          <g key={job} transform={`translate(${50 + i * 110} 20)`}>
            <rect
              x="-49"
              y="-18"
              width="98"
              height="36"
              rx="6"
              fill="var(--fr-body)"
              stroke="var(--fr-border)"
            />
            <text y="5">{job}</text>
            <path d="M0 18V35" stroke="var(--fr-muted)" strokeWidth="2" />
          </g>
        ))}
        <rect
          x="1"
          y="55"
          width="318"
          height="192"
          rx="8"
          fill="none"
          stroke="var(--fr-muted)"
        />
        <text x="160" y="78" fontWeight="bold">
          공유 지도 · 키프레임 사이의 관계
        </text>
        {shared.map((count, i) => {
          const x = i === 0 ? 56 : 264
          const strongest = count === Math.max(...shared)
          return (
            <g key={x}>
              {count >= 15 && (
                <path
                  d={`M160 130L${x} 198`}
                  stroke={strongest ? "var(--fr-accent)" : "var(--fr-muted)"}
                  strokeWidth={count / 5}
                />
              )}
              <circle
                cx={x}
                cy="198"
                r="10"
                fill="var(--fr-gap)"
                stroke="currentColor"
                strokeWidth="2"
              />
              <text x={i === 0 ? 65 : 255} y="153">
                {count}점
              </text>
              <text x={x} y="231">
                {i === 0 ? "지난 바퀴 선반" : "직전 복도"}
              </text>
            </g>
          )
        })}
        <text x="160" y="111">
          현재
        </text>
        <circle cx="160" cy="130" r="11" fill="var(--fr-accent)" />
      </svg>
      <p aria-live="polite">
        {back
          ? "지난 바퀴에 본 선반과 더 많은 점이 겹칩니다. 같은 장소인지 아래 출입구 실습처럼 점의 배치로 확인합니다."
          : "직전 복도 사진과 가장 많이 겹칩니다. 이웃 사진에서 본 점을 찾아 현재 자세를 다듬습니다."}
      </p>
    </RebuiltFigure>
  )
}
