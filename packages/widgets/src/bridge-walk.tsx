"use client"

/**
 * Cross every bridge once: choose a map and a land to start from, tap one bridge after the
 * other, and see at which lands a bridge without a partner is left.
 */

import { useState } from "react"

import {
  BRIDGES,
  BRIDGE_MAPS,
  NORTH,
  nodesAlong,
  unusedAt,
} from "@workspace/kinematics/graph-routes"

import { BridgeMap, LAND_NAMES, SHORT_NAMES } from "./bridge-map"
import { Choices, FrictionFigure, Values, Verdict } from "./friction-shared"
import { Actions } from "./routes-shared"

type Count = keyof typeof BRIDGE_MAPS
const maps: { value: `${Count}`; label: string }[] = [
  { value: "7", label: "7개(원래)" },
  { value: "8", label: "8개" },
  { value: "9", label: "9개" },
  { value: "6", label: "6개" },
]

export function BridgeWalk() {
  const [map, setMap] = useState<`${Count}`>("7")
  const [start, setStart] = useState<number>(NORTH)
  const [taken, setTaken] = useState<number[]>([])
  const [forward, setForward] = useState(true)
  const [best, setBest] = useState<Partial<Record<string, number>>>({})
  const [hint, setHint] = useState("")
  const bridges: readonly number[] = BRIDGE_MAPS[map]
  const lands = nodesAlong(BRIDGES, start, taken)
  const here = lands.at(-1)!
  const open = unusedAt(BRIDGES, taken, here, bridges)
  const left = bridges.length - taken.length

  const go = (next: number[]) => {
    setTaken(next)
    setForward(next.length > taken.length)
    setBest({ ...best, [map]: Math.max(best[map] ?? 0, next.length) })
    setHint("")
  }
  const cross = (bridge: number) => {
    if (open.includes(bridge)) go([...taken, bridge])
    else
      setHint(
        taken.includes(bridge)
          ? "이미 건넌 다리입니다."
          : `로봇이 있는 ${LAND_NAMES[here]}에 닿지 않는 다리입니다.`
      )
  }
  const visit = (land: number) => {
    if (taken.length === 0) return setStart(land)
    const bridge = open.find((i) => land !== here && BRIDGES[i]!.includes(land))
    if (bridge !== undefined) go([...taken, bridge])
    else if (land !== here)
      setHint(`${LAND_NAMES[land]}으로 바로 가는 다리가 남아 있지 않습니다.`)
  }

  const tone = left === 0 ? "stick" : open.length === 0 ? "slip" : "neutral"
  const verdict =
    hint ||
    (left === 0
      ? `${bridges.length}개를 모두 건넜습니다. ${
          here === start
            ? `출발한 ${LAND_NAMES[start]}으로 돌아왔습니다.`
            : `${LAND_NAMES[start]}에서 출발해 ${LAND_NAMES[here]}에서 끝났습니다.`
        }`
      : open.length === 0
        ? `${LAND_NAMES[here]}에서 막혔습니다. 건너지 못한 다리가 ${left}개 있습니다.`
        : taken.length === 0
          ? "건널 다리를 누르세요. 다른 땅을 누르면 그곳에서 출발합니다."
          : `${LAND_NAMES[here]}에 있습니다. 남은 다리는 ${left}개입니다.`)

  return (
    <FrictionFigure label="다리를 한 번씩 건너기">
      <Choices
        label="다리"
        value={map}
        options={maps}
        onChange={(value) => {
          setMap(value)
          setTaken([])
          setHint("")
        }}
      />
      <div className="layout">
        <BridgeMap
          bridges={bridges}
          drives={[{ start, taken }]}
          moves={forward ? Math.min(taken.length, 1) : 0}
          open={open}
          stuck={open.length === 0}
          onBridge={cross}
          onLand={visit}
        />
        <div>
          <Actions
            items={[
              {
                label: "한 번 되돌리기",
                onClick: () => go(taken.slice(0, -1)),
                disabled: taken.length === 0,
              },
              {
                label: "처음부터",
                onClick: () => go([]),
                disabled: taken.length === 0,
              },
            ]}
          />
          <div className="verdict" aria-live="polite">
            <Verdict tone={tone}>{verdict}</Verdict>
          </div>
          <Values
            items={[
              ["건넌 다리", `${taken.length} / ${bridges.length}`],
              ["이 지도의 최고 기록", `${best[map] ?? 0}개`],
              ["지나온 땅", lands.map((land) => SHORT_NAMES[land]).join("-")],
            ]}
          />
        </div>
      </div>
      <style jsx>{`
        .layout {
          display: grid;
        }
        .layout > :global(*) {
          min-width: 0;
        }
        .verdict {
          min-height: 3.9rem;
        }
        @container (min-width: 640px) {
          .layout {
            grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 1.25rem;
          }
        }
      `}</style>
    </FrictionFigure>
  )
}
