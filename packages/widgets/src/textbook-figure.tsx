"use client"

import example from "./modern-robotics/figure-2-13.webp"
import exercise from "./modern-robotics/figure-4-12.webp"

import workspace from "./modern-robotics/figure-6-1a.webp"
import triangle from "./modern-robotics/figure-6-1b.webp"

const figures = {
  "2.13": {
    page: 35,
    pdfPage: 53,
    panels: [
      {
        image: example,
        width: 985,
        height: 696,
        alt: "SCARA의 joint 1, 2, 3 주위에는 회전 화살표가 있고 joint 4의 화살표는 아래를 향합니다. End-effector에는 위치 (x, y, z)와 방향 φ가 표시되어 있습니다.",
      },
    ],
  },
  "4.12": {
    page: 161,
    pdfPage: 179,
    panels: [
      {
        image: exercise,
        width: 780,
        height: 686,
        alt: "연습문제 4.2의 홈 자세. 수평 링크 ℓ₁과 ℓ₂는 y₀ 방향으로 펴져 있고, 끝의 좌표계 {b}는 기준 좌표계 {0}보다 ℓ₀만큼 높습니다. 직동 joint 4의 양의 방향은 위쪽입니다.",
      },
    ],
  },
  "6.1": {
    page: 220,
    pdfPage: 238,
    panels: [
      {
        image: workspace,
        width: 744,
        height: 742,
        alt: "그림 6.1(a). 고리 모양 작업공간에서 실선과 점선의 2R 팔이 같은 목표점에 닿습니다.",
      },
      {
        image: triangle,
        width: 744,
        height: 742,
        alt: "그림 6.1(b). 두 링크와 목표점까지의 선분이 이루는 삼각형에 밑동의 각 α, 팔꿈치 안쪽 각 β, 목표 방향각 γ가 표시되어 있습니다.",
      },
    ],
  },
}

export function TextbookFigure({ number }: { number: keyof typeof figures }) {
  const { page, pdfPage, panels } = figures[number]
  return (
    <figure>
      <div className={panels.length === 1 ? "panels single" : "panels"}>
        {panels.map(({ image, width, height, alt }, index) => (
          <img
            key={`${number}-${index}`}
            src={typeof image === "string" ? image : image.src}
            width={width}
            height={height}
            alt={alt}
            loading="lazy"
          />
        ))}
      </div>
      <figcaption>
        Kevin M. Lynch, Frank C. Park, <cite>Modern Robotics</cite> (Cambridge
        University Press, 2017).{" "}
        <a
          href={`https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=${pdfPage}`}
        >
          2017년 5월 공개본 {page}쪽, 그림 {number}
        </a>
      </figcaption>
      {/* styled-jsx (README section 1.4): these rules apply to this component only. */}
      <style jsx>{`
        .panels {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 15rem), 1fr)
          );
          gap: 0.75rem;
          align-items: end;
          max-width: 38rem;
        }
        .single {
          max-width: 27rem;
        }
        .panels img {
          width: 100%;
          height: auto;
        }
      `}</style>
    </figure>
  )
}
