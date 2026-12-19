import type { SpatialRenderer } from "./spatial-types"
import type { TwinRenderer } from "./twin-types"

export function loadTwin(url: string): Promise<TwinRenderer & SpatialRenderer>
