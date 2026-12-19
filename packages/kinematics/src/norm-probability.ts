// Integer coordinates make the squared length exact, including perfect squares.
export function planarNorms(x: number, y: number) {
  const a = Math.abs(x)
  const b = Math.abs(y)
  return [a + b, Math.sqrt(a * a + b * b), Math.max(a, b)] as const
}

export function sigmoid(z: number) {
  const tail = Math.exp(-Math.abs(z))
  return z < 0 ? tail / (1 + tail) : 1 / (1 + tail)
}

export function softmax(logits: readonly number[], temperature = 1) {
  if (!logits.length || !logits.every(Number.isFinite))
    throw new RangeError("Expected a non-empty array of finite logits")
  if (!(temperature > 0 && Number.isFinite(temperature)))
    throw new RangeError("Expected a positive finite temperature")
  const max = logits.reduce((a, b) => Math.max(a, b))
  const weights = logits.map((z) => Math.exp((z - max) / temperature))
  const sum = weights.reduce((s, w) => s + w, 0)
  return weights.map((w) => w / sum)
}

export const exampleLogits = [2, 1, 0.1] as const
export const temperatures = Array.from({ length: 96 }, (_, i) => (i + 5) / 10)

// The shared shift cancels from both softmaxes. Reuse the same rows when it
// changes so that selection and grid sorting do not depend on the shift.
export function temperatureRow(temperature: number) {
  const probabilities = softmax(exampleLogits, temperature)
  const pair = softmax(exampleLogits.slice(0, 2), temperature)
  return [temperature, ...probabilities, pair[0]!]
}
