"use client"

import { useMemo, useState } from "react"
import { LessonData } from "./lesson-data"
import type { ReferenceSeries } from "./remark-lesson-data"

const views = {
  arm: {
    title: "joint 1이 45° 움직이면 팔 끝의 방향은 얼마나 바뀔까요?",
    description:
      "joint 2와 joint 3은 고정합니다. joint 1이 0°일 때와 45°일 때의 방향을 비교해 보세요.",
    columns: [
      { label: "joint 1", unit: "°", digits: 0 },
      { label: "방향", unit: "°", digits: 0 },
      { label: "joint 2", unit: "°", digits: 0 },
      { label: "joint 3", unit: "°", digits: 0 },
    ],
  },
  survey: {
    title: "어느 자료에서 글을 가장 많이 조사했을까요?",
    description:
      "각 막대는 조사한 글 수입니다. 막대를 누르면 해당 자료의 이름을 볼 수 있습니다.",
    chart: "bars" as const,
    columns: [
      { label: "약칭", digits: 0 },
      { label: "글 수", unit: "편", digits: 0 },
    ],
  },
  pages: {
    title: "두 판의 쪽 번호 차이는 일정할까요?",
    description:
      "한 쪽만 인용한 항목마다 2017년 PDF의 인쇄 쪽 번호에서 웹판 쪽 번호를 뺐습니다. 점을 고르면 인용한 곳을 확인할 수 있습니다.",
    chart: "points" as const,
    columns: [
      { label: "웹판", unit: "쪽", digits: 0 },
      { label: "차이", unit: "쪽", digits: 0 },
      { label: "PDF", unit: "쪽", digits: 0 },
    ],
  },
}

export function ReferenceData({ series }: { series: string }) {
  const { kind, rows, labels, details } = useMemo<ReferenceSeries>(
    () => JSON.parse(series),
    [series]
  )
  const [step, setStep] = useState(0)
  return (
    <LessonData
      {...views[kind]}
      rows={rows}
      labels={labels}
      details={details}
      step={step}
      onSeek={setStep}
    />
  )
}
