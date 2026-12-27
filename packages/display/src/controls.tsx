"use client"

import { useId, type KeyboardEvent } from "react"
import {
  BRIGHTNESS,
  BRIGHTNESS_LARGE_STEP,
  BRIGHTNESS_STEP,
  DISPLAY_TEXT,
  THEME_CHOICES,
  brightnessLabel,
  type ThemeChoice,
  type ThemeName,
} from "./index"
import { useBrightness } from "./react"

const names = {
  system: "System",
  dark: "Dark",
  black: "Black",
  cappuccin: "Catppuccin Mocha",
  light: "Light",
}

/** Both sites use native radio and range controls, including on touchscreens. */
export function DisplayControls({
  choice,
  active,
  onChoice,
}: {
  choice: ThemeChoice
  active: ThemeName
  onChoice: (value: ThemeChoice) => void
}) {
  const id = useId()
  const range = BRIGHTNESS[active]
  const [value, setValue] = useBrightness(active)
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const { key } = event
    if (
      key !== "PageUp" &&
      key !== "PageDown" &&
      !(event.shiftKey && key.startsWith("Arrow"))
    )
      return
    event.preventDefault()
    const up = key === "PageUp" || key === "ArrowUp" || key === "ArrowRight"
    setValue(value + (up ? 1 : -1) * BRIGHTNESS_LARGE_STEP)
  }

  return (
    <div className="study-display">
      <fieldset>
        <legend>
          {DISPLAY_TEXT.theme}
          <span>{names[choice]}</span>
        </legend>
        <div className="study-palettes">
          {THEME_CHOICES.map((name) => (
            <label key={name} title={names[name]}>
              <input
                type="radio"
                name={id}
                checked={choice === name}
                value={name}
                onChange={() => onChoice(name)}
              />
              <span data-swatch={name} aria-hidden="true" />
              {DISPLAY_TEXT.choices[name]}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="study-brightness">
        <span>{brightnessLabel(active)}</span>
        <span aria-hidden="true">{value}%</span>
        <input
          type="range"
          min={range.min}
          max={range.max}
          step={BRIGHTNESS_STEP}
          value={value}
          aria-label={brightnessLabel(active)}
          aria-valuetext={`${value}%`}
          onKeyDown={onKeyDown}
          onChange={(event) => setValue(event.currentTarget.valueAsNumber)}
        />
      </label>
      <div className="study-display-reset">
        {DISPLAY_TEXT.perTheme}
        <button
          type="button"
          disabled={value === range.default}
          onClick={() => setValue(range.default)}
        >
          {DISPLAY_TEXT.reset}
        </button>
      </div>
    </div>
  )
}
