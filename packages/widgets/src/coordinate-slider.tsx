import styles from "./coordinate-lab.module.css"

type Props = {
  label: string
  value: number
  min: number
  max: number
  angle?: boolean
  disabled?: boolean
  onChange: (value: number) => void
}

export function CoordinateSlider({
  label,
  value,
  min,
  max,
  angle,
  disabled,
  onChange,
}: Props) {
  const unit = angle ? "°" : " m"
  return (
    <label className={styles.slider}>
      <span>
        {label}
        {disabled && " (고정)"}
      </span>
      <b>
        {value}
        {unit}
      </b>
      <input
        type="range"
        min={min}
        max={max}
        step={angle ? 1 : 0.1}
        disabled={disabled}
        aria-label={label}
        aria-valuetext={value + unit}
        value={value}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      />
    </label>
  )
}
