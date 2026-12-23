"use client"

/** A quiz on package names: how far does each one come before a tool complains? */

import { useState } from "react"

import {
  PACKAGES,
  rep144,
  type BrokenRule,
  type Outcome,
} from "@workspace/kinematics/ros-packages"

import { FrictionFigure, RadioChoices, Verdict } from "./friction-shared"

const ANSWERS: { value: Outcome; label: string }[] = [
  { value: "build", label: "빌드에서 멈춥니다" },
  { value: "run", label: "실행에서 멈춥니다" },
  { value: "warned", label: "경고가 나오지만 실행됩니다" },
  { value: "runs", label: "아무 말 없이 실행됩니다" },
]
const BROKEN: Record<BrokenRule, string> = {
  letters: "소문자, 숫자, 밑줄만 씁니다",
  start: "소문자로 시작합니다",
  double: "밑줄을 연달아 쓰지 않습니다",
  short: "두 글자 이상으로 짓습니다",
}
const upper =
  "소문자로 시작하라는 경고가 나옵니다. 옛 패키지를 위해 아직 받아 줍니다."
/** Why, for a Python and for a C++ package. */
const WHY: Record<string, readonly [string, string]> = {
  wander_bot: ["규칙을 모두 지킨 이름입니다.", "규칙을 모두 지킨 이름입니다."],
  Wander: [upper, upper],
  "wander-bot": [
    "같은 이름의 Python 모듈을 만드는데, 모듈 이름에는 하이픈을 쓸 수 없습니다.",
    "C++ 패키지는 하이픈을 받아 줍니다. Python 패키지로 만들면 빌드에서 멈춥니다.",
  ],
  "wander bot": [
    "빌드는 끝나지만 ros2 run이 이런 이름의 패키지를 찾지 않습니다.",
    "CMake가 빈칸에서 이름을 둘로 나누어 읽습니다.",
  ],
  "2wander": [upper, upper],
  w: [
    "빌드는 끝나지만 ros2 run은 두 글자 이상인 이름만 찾습니다.",
    "빌드는 끝나지만 ros2 run은 두 글자 이상인 이름만 찾습니다.",
  ],
  wander_: [
    "Python에서 배포할 때 쓰는 이름은 글자나 숫자로 끝나야 합니다. REP 144에는 적혀 있지 않은 경우입니다.",
    "C++ 패키지는 받아 줍니다. Python 패키지로 만들면 빌드에서 멈춥니다.",
  ],
  wander__bot: [
    "실행은 되지만 규칙을 어긴 이름입니다. 밑줄 두 개는 도구가 만드는 이름에 쓰려고 비워 둡니다.",
    "실행은 되지만 규칙을 어긴 이름입니다. 밑줄 두 개는 도구가 만드는 이름에 쓰려고 비워 둡니다.",
  ],
  방랑: [
    "Python에서 배포할 때 쓰는 이름에는 한글을 쓸 수 없습니다.",
    "CMake의 타깃 이름에는 한글을 쓸 수 없습니다.",
  ],
}

export function PackageNames() {
  const [kind, setKind] = useState<"python" | "cmake">("python")
  const [at, setAt] = useState(0)
  const [guesses, setGuesses] = useState<Partial<Record<string, Outcome>>>({})
  const trial = PACKAGES[at]!
  const guess = guesses[trial.name]
  const outcome = trial[kind]
  const right = PACKAGES.filter(
    (each) => guesses[each.name] === each[kind]
  ).length
  const broken = rep144(trial.name)
  return (
    <FrictionFigure label="패키지 이름이 어디에서 막히는지 맞히는 실습">
      <RadioChoices
        name="package-kind"
        label="패키지"
        value={kind}
        options={[
          { value: "python", label: "Python" },
          { value: "cmake", label: "C++" },
        ]}
        onChange={(value) => {
          setKind(value)
          setGuesses({})
          setAt(0)
        }}
      />
      <p className="command">
        <code>
          ros2 pkg create --build-type{" "}
          {kind === "python" ? "ament_python" : "ament_cmake"}{" "}
          <b>{/[^\w-]/.test(trial.name) ? `"${trial.name}"` : trial.name}</b>
        </code>
      </p>
      <div
        className="answers"
        role="group"
        aria-label="이 이름은 어떻게 될까요?"
      >
        {ANSWERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            disabled={guess !== undefined}
            aria-pressed={guess === value}
            className={guess && value === outcome ? "answer" : ""}
            onClick={() => setGuesses({ ...guesses, [trial.name]: value })}
          >
            {label}
          </button>
        ))}
      </div>
      <Verdict
        tone={guess ? (guess === outcome ? "stick" : "slip") : "neutral"}
      >
        <span role="status">
          {guess
            ? `${guess === outcome ? "맞았습니다" : `답은 ‘${ANSWERS.find(({ value }) => value === outcome)!.label}’입니다`}. ${WHY[trial.name]![kind === "python" ? 0 : 1]}`
            : "폴더는 어떤 이름으로도 만들어집니다. 그다음은 어떻게 될까요?"}
        </span>
      </Verdict>
      {guess && (
        <p className="rule">
          {broken.length
            ? `REP 144에서 어긴 규칙: ${broken.map((each) => BROKEN[each]).join(", ")}.`
            : "REP 144에서 어긴 규칙은 없습니다."}
        </p>
      )}
      <div className="more">
        <span>
          {at + 1}/{PACKAGES.length}번째 이름, 맞힌 이름 {right}개
        </span>
        <button
          type="button"
          disabled={!guess && at < PACKAGES.length - 1}
          onClick={() => {
            if (at < PACKAGES.length - 1) setAt(at + 1)
            else {
              setAt(0)
              setGuesses({})
            }
          }}
        >
          {at < PACKAGES.length - 1 ? "다음 이름" : "처음부터"}
        </button>
      </div>
      <style jsx>{`
        .command {
          margin: 0.5rem 0;
          overflow-wrap: anywhere;
        }
        code {
          padding: 0;
          border: 0;
          background: none;
          font-size: 0.86rem;
        }
        code b {
          font-size: 1.05rem;
        }
        .answers {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.4rem;
          margin-bottom: 0.6rem;
        }
        button {
          min-height: 2.75rem;
          padding: 0.3rem 0.6rem;
          border: 1px solid var(--fr-border);
          border-radius: 0.375rem;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        button:disabled {
          cursor: default;
          opacity: 0.65;
        }
        button[aria-pressed="true"] {
          border-color: var(--fr-slip);
          opacity: 1;
        }
        button.answer {
          border-color: var(--fr-stick);
          background: color-mix(in srgb, var(--fr-stick) 16%, transparent);
          opacity: 1;
        }
        .rule {
          margin: 0.4rem 0;
          font-size: 0.9rem;
        }
        .more {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.6rem;
          font-size: 0.9rem;
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </FrictionFigure>
  )
}
