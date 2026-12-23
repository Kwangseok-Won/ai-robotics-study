"use client"

/**
 * Robots that all publish and hear one topic over Wi-Fi: how the messages grow, how long the
 * radio needs for them, and the delays and losses of an experiment with 5 to 25 boards
 * (doi:10.1109/ACCESS.2024.3470254, CC BY 4.0).
 */

import { useId, useState } from "react"

import {
  CROWDED,
  MEASURED,
  airtime,
  copies,
  type Way,
} from "@workspace/kinematics/fleet-traffic"

import {
  FrictionFigure,
  RadioChoices,
  RangeField,
  Values,
  Verdict,
  fmt,
} from "./friction-shared"
import { svgLine, svgNum } from "./svg-number"

const RADIUS = 92
const MIDDLE = [180, 108] as const

const place = (i: number, robots: number) => {
  const angle = (2 * Math.PI * i) / robots - Math.PI / 2
  return [
    MIDDLE[0] + RADIUS * Math.cos(angle),
    MIDDLE[1] + RADIUS * Math.sin(angle),
  ] as const
}

export function FleetTraffic() {
  const id = useId()
  const [robots, setRobots] = useState(5)
  const [way, setWay] = useState<Way>("each")
  const places = Array.from({ length: robots }, (_, i) => place(i, robots))
  const seconds = airtime(robots, way)
  const seen = MEASURED[way].find((each) => each.robots === robots)
  const crowded = seconds > CROWDED
  return (
    <FrictionFigure label="로봇이 늘어날 때 한 토픽의 메시지를 세는 실습">
      <RangeField
        id={`${id}-robots`}
        label="로봇 수"
        value={robots}
        min={2}
        max={25}
        step={1}
        display={`${robots}대`}
        onChange={setRobots}
      />
      <RadioChoices
        name={`${id}-way`}
        label="보내는 방법"
        value={way}
        options={[
          { value: "each", label: "받는 로봇마다 따로" },
          { value: "all, slow", label: "한 번에 모두에게(공유기 기본 설정)" },
          { value: "all, fast", label: "한 번에 모두에게(공유기를 빠르게)" },
        ]}
        onChange={setWay}
      />
      <Verdict tone={crowded ? "slip" : "stick"}>
        <span role="status">
          {seconds > 1
            ? "1초 동안 나온 메시지를 1초 안에 다 보낼 수 없습니다."
            : crowded
              ? "메시지만 보내는 데 1초의 절반 넘게 씁니다. 여유가 없습니다."
              : "1초 안에 여유 있게 보냅니다."}
        </span>
      </Verdict>
      <div className="layout">
        <svg
          viewBox="0 0 360 216"
          role="img"
          aria-label={
            way === "each"
              ? `로봇 ${robots}대가 저마다 다른 로봇에게 따로 보내 한 번에 메시지 ${copies(robots, way)}개가 나갑니다.`
              : `로봇 ${robots}대가 저마다 한 번씩 보내 메시지 ${copies(robots, way)}개가 나갑니다. 가운데의 공유기가 모두에게 전합니다.`
          }
        >
          {way === "each"
            ? places.flatMap((from, i) =>
                places
                  .slice(i + 1)
                  .map((to, j) => (
                    <line
                      key={`${i}-${j}`}
                      style={{ opacity: svgNum(Math.min(0.9, 6 / robots)) }}
                      {...svgLine(from, to)}
                    />
                  ))
              )
            : places.map((from, i) => (
                <line key={i} {...svgLine(from, MIDDLE)} />
              ))}
          {way !== "each" && (
            <circle className="hub" cx={MIDDLE[0]} cy={MIDDLE[1]} r="9" />
          )}
          {places.map(([cx, cy], i) => (
            <circle key={i} cx={svgNum(cx)} cy={svgNum(cy)} r="7" />
          ))}
        </svg>
        <div>
          <Values
            items={[
              ["한 번에 나가는 메시지", `${copies(robots, way)}개`],
              [
                "실험에서 잰 지연",
                seen
                  ? `${fmt(seen.milliseconds, seen.milliseconds < 100 ? 1 : 0)} ms`
                  : "재지 않음",
              ],
              [
                "실험에서 사라진 메시지",
                seen
                  ? `${fmt(seen.lost, seen.lost < 0.1 ? 3 : 1)}%`
                  : "재지 않음",
              ],
              ["1초 치를 보내는 시간", `${fmt(seconds, 2)}초`],
            ]}
          />
          <div className={crowded ? "meter over" : "meter"} aria-hidden="true">
            <i style={{ width: `${svgNum(Math.min(100, 100 * seconds))}%` }} />
          </div>
          <p>막대의 오른쪽 끝이 1초입니다.</p>
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
          gap: 0.5rem;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        svg {
          display: block;
          width: 100%;
          max-width: 26rem;
          margin: 0 auto;
        }
        line {
          stroke: var(--fr-tangent);
          stroke-width: 1.25px;
        }
        circle {
          fill: var(--fr-normal);
          stroke: var(--fr-gap);
          stroke-width: 1.5px;
        }
        .hub {
          fill: var(--fr-weight);
        }
        .meter {
          height: 0.7rem;
          margin-top: 0.5rem;
          border: 1px solid var(--fr-faint);
          border-radius: 0.35rem;
          overflow: hidden;
        }
        .meter i {
          display: block;
          height: 100%;
          background: var(--fr-stick);
        }
        .over i {
          background: var(--fr-slip);
        }
        p {
          margin: 0.2rem 0 0;
          color: var(--fr-muted);
          font-size: 0.8rem;
          text-align: right;
        }
        @container (min-width: 620px) {
          .layout {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
