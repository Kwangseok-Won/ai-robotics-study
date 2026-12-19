export interface TwinFrame {
  time: number
  east: number
  north: number
  yaw: number
  x: number
  y: number
  z: number
}

export interface TwinView {
  update(frame: TwinFrame): void
  reset(): void
  dispose(): void
  setGlobe?(value: boolean): void
}

export type TwinRenderer = {
  createView(
    host: HTMLDivElement,
    frame: TwinFrame,
    assetBase: string
  ): TwinView
}
