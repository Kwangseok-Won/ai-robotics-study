export function createLessonAnchors(): (
  text: string,
  depth: number
) => { id: string; legacy: string }

/** Public name of a reworded heading -> its Korean fragment before the change. */
export const formerFragments: ReadonlyMap<string, string>
