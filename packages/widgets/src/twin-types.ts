import type { CameraAction } from "./camera-key"

export interface TwinFrame {
  time: number
  east: number
  north: number
  yaw: number
  x: number
  y: number
  z: number
}

export interface View<Frame> {
  update(frame: Frame): void
  command(action: CameraAction): void
  dispose(): void
  onRenderError?(handler: () => void): void
  setGlobe?(value: boolean): void
}

export type TwinView = View<TwinFrame>

export type TwinRenderer = {
  createView(
    host: HTMLDivElement,
    frame: TwinFrame,
    assetBase: string
  ): TwinView
}
