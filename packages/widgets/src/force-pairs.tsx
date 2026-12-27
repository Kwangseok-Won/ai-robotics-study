import { svgNum } from "./svg-number"
import { RebuiltFigure } from "./rebuilt-figure"

const style = { display: "block", width: "100%", maxWidth: 430, margin: "auto" }
export function ForcePairs() {
  return (
    <>
      <RebuiltFigure
        label="점프 중 속도와 힘"
        title="공중에서 위로 갈 때도 중력은 아래로 향합니다"
        source={{
          name: "OpenStax College Physics 2e, 4장 도입 그림 4.1",
          href: "https://openstax.org/books/college-physics-2e/pages/4-introduction-to-dynamics-newtons-laws-of-motion",
        }}
        note="물 밖으로 뛴 돌고래를 질점으로 두었습니다. 공기 저항을 생략한 궤적 위 세 지점에서 속도와 중력을 구별합니다."
      >
        <svg
          viewBox="0 0 310 187"
          style={style}
          role="img"
          aria-label="포물선 위 세 지점에서 파란 속도는 궤적의 접선을 따라가고 빨간 무게는 모두 아래를 향합니다."
          fill="currentColor"
          textAnchor="middle"
          fontSize={14}
        >
          <path
            d="M15 134Q155 -66 295 134"
            fill="none"
            stroke="currentColor"
            strokeDasharray="4 4"
          />
          <path d="M14 146H296" stroke="var(--study-cyan)" strokeWidth="3" />
          {[85, 155, 225].map((x) => {
            const y = 34 + (x - 155) ** 2 / 196
            const dy = (28 * (x - 155)) / 98
            const rise = (dy * 8) / 28
            return (
              <g key={x} transform={`translate(${x} ${y})`}>
                <circle r="4" />
                <path
                  d={`M0 0L28 ${dy}l-8 ${svgNum(-rise - 4)}m8 ${svgNum(rise + 4)}l-8 ${svgNum(-rise + 4)}`}
                  fill="none"
                  stroke="var(--study-blue)"
                  strokeWidth="2.6"
                />
                <path
                  d="M0 0v53l-5 -9m5 9l5 -9"
                  fill="none"
                  stroke="var(--study-pink)"
                  strokeWidth="2.6"
                />
              </g>
            )
          })}
          <text x="155" y="172">
            속도 (파랑) · 무게 (빨강)
          </text>
        </svg>
      </RebuiltFigure>
      <RebuiltFigure
        label="줄과 사람의 자유물체도"
        title="손을 당기는 힘과 줄을 당기는 힘"
        source={{
          name: "Lumen, Dynamics, Drawing Free-Body Diagrams",
          href: "https://phys.libretexts.org/Bookshelves/University_Physics/University_Physics_(Lumen)/01%3A_Model_1/1.02%3A_Dynamics",
        }}
        note="손으로 줄을 잡고 올라가는 사람과 줄을 분리했습니다. 천장이 줄을 당기는 힘은 줄 쪽에만 그렸습니다. 줄의 질량은 생략했습니다."
      >
        <svg
          viewBox="0 0 310 172"
          style={style}
          role="img"
          aria-label="사람은 위로 장력, 아래로 무게를 받습니다. 줄은 아래로 손의 힘, 위로 천장의 힘을 받습니다."
          fill="currentColor"
          textAnchor="middle"
          fontSize={13}
        >
          <text x="76" y="18">
            줄이 손을 당김
          </text>
          <text x="232" y="18">
            천장이 줄을 당김
          </text>
          <g fill="none" strokeWidth="2.6">
            <path
              stroke="var(--study-blue)"
              d="M76 72V28l-5 9m5 -9l5 9M232 100v42l-5 -9m5 9l5 -9"
            />
            <path stroke="var(--study-pink)" d="M76 100v42l-5 -9m5 9l5 -9" />
            <path stroke="var(--study-cyan)" d="M232 72V28l-5 9m5 -9l5 9" />
            <rect
              x="42"
              y="72"
              width="68"
              height="28"
              rx="9"
              stroke="currentColor"
            />
            <rect
              x="198"
              y="72"
              width="68"
              height="28"
              rx="9"
              stroke="currentColor"
            />
          </g>
          <text x="76" y="91">
            사람
          </text>
          <text x="232" y="91">
            줄
          </text>
          <text x="76" y="163">
            지구가 당김
          </text>
          <text x="232" y="163">
            손이 줄을 당김
          </text>
        </svg>
      </RebuiltFigure>
    </>
  )
}

export function SpringBalance() {
  return (
    <RebuiltFigure
      label="스프링과 수레의 자유물체도"
      title="오른쪽으로 당겨 놓은 수레"
      source={{
        name: "Cal Poly Humboldt, Dynamics and Vibrations, 그림 6, 7, 8",
        href: "https://eng.libretexts.org/Courses/California_State_Polytechnic_University_Humboldt/Introduction_to_Mechanical_Engineering/Chapter_3%3A_Dynamics_and_Vibrations",
      }}
      note="매끈한 바닥에서 수레에 걸리는 세 힘과 수평 가속도를 두 줄로 나눴습니다. 숫자는 수업용입니다."
    >
      <svg
        viewBox="0 0 310 202"
        style={style}
        role="img"
        aria-label="바닥의 수직항력과 무게는 상쇄되고 왼쪽 스프링 힘 4 N으로 왼쪽 가속도 2 m/s²가 생깁니다."
        fill="currentColor"
        fontSize={14}
      >
        <path
          d="M15 33V105H295M15 80h16l7 -9 10 18 10 -18 10 18 10 -18 10 18 10 -18 10 18 8 -9h51"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
        />
        <rect
          x="167"
          y="54"
          width="58"
          height="49"
          rx="5"
          fill="var(--study-blue)"
          opacity=".28"
        />
        <path
          d="M196 80H124l9 -5m-9 5l9 5M196 80v-59l-5 8m5 -8l5 8M196 80v59l-5 -8m5 8l5 -8"
          stroke="var(--study-pink)"
          strokeWidth="2.4"
          fill="none"
        />
        <text x="71" y="57">
          4 N
        </text>
        <text x="207" y="24">
          수직항력
        </text>
        <text x="207" y="137">
          무게
        </text>
        <circle cx="196" cy="167" r="5" />
        <path
          d="M196 167H122l9 -5m-9 5l9 5"
          stroke="var(--study-blue)"
          strokeWidth="2.4"
          fill="none"
        />
        <text x="64" y="172">
          2 m/s²
        </text>
        <text x="208" y="172">
          가속도
        </text>
      </svg>
    </RebuiltFigure>
  )
}
