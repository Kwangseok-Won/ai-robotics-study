export type CameraAction =
  "in" | "out" | "left" | "right" | "up" | "down" | "focus" | "reset"

export function cameraKey(event: KeyboardEvent): CameraAction | undefined {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  switch (event.key) {
    case "+":
    case "=":
      return "in"
    case "-":
      return "out"
    case "Home":
      return "reset"
  }
  if (!event.shiftKey) return
  switch (event.key) {
    case "ArrowLeft":
      return "left"
    case "ArrowRight":
      return "right"
    case "ArrowUp":
      return "up"
    case "ArrowDown":
      return "down"
  }
}
