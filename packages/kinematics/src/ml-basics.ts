type Pair = readonly [number, number]
export type DistanceModel = "line" | "relu"

// Synthetic position and distance pairs in metres. Validation labels must
// never enter the update, even when a learner probes a validation position.
export const training: readonly Pair[] = [
  [-2, 2],
  [0, 0],
  [2, 2],
]
export const validation: readonly Pair[] = [
  [-1, 1],
  [1, 1],
]

export function distanceFeatures(model: DistanceModel, x: number): Pair {
  return model === "line" ? [x, 1] : [Math.max(0, -x), Math.max(0, x)]
}

export function predictDistance(
  model: DistanceModel,
  weights: Pair,
  x: number
) {
  const [left, right] = distanceFeatures(model, x)
  return weights[0] * left + weights[1] * right
}

/** One simultaneous gradient step on the two output weights.
 * Both models start at zero and use the same full-batch MSE.
 */
export function fitDistance(model: DistanceModel, steps: number, rate = 3 / 8) {
  if (!Number.isSafeInteger(steps) || steps < 0 || steps > 8) {
    throw new RangeError("Choose 0 to 8 updates")
  }
  let weights: Pair = [0, 0]
  for (let i = 0; i < steps; i++) {
    let da = 0,
      db = 0
    for (const [x, y] of training) {
      const [a, b] = distanceFeatures(model, x)
      const error = predictDistance(model, weights, x) - y
      da += 2 * a * error
      db += 2 * b * error
    }
    weights = [
      weights[0] - (rate * da) / training.length,
      weights[1] - (rate * db) / training.length,
    ]
  }

  function mse(data: readonly Pair[]) {
    let total = 0
    for (const [x, y] of data) {
      const error = predictDistance(model, weights, x) - y
      total += error * error
    }
    return total / data.length
  }
  return { weights, trainLoss: mse(training), validationLoss: mse(validation) }
}

// Freeze the fits from the first update. A changed dock position affects
// the relative input, not the network parameters.
const lineWeights = fitDistance("line", 1).weights
const reluWeights = fitDistance("relu", 1).weights

export function corridorPredictions(x: number, dock: number) {
  return {
    line: predictDistance("line", lineWeights, x),
    relu: predictDistance("relu", reluWeights, x),
    relative: predictDistance("relu", reluWeights, x - dock),
  }
}

// Approximate marker centres, read to 0.01 from Deep Learning, §5.1.4
// (https://www.deeplearningbook.org/contents/ml.html#pfc). The web plot
// does not publish a data file. This fit has no intercept.
export const regressionSample: readonly Pair[] = [
  [-0.44, -0.22],
  [-0.41, 0.09],
  [-0.3, -1.18],
  [-0.3, -1.31],
  [-0.13, 0.08],
  [0.11, 0.59],
  [0.17, -0.1],
  [0.28, 0.27],
  [0.42, 0.57],
  [0.62, 1.18],
]

export function regressionLoss(slope: number) {
  return (
    regressionSample.reduce((sum, [x, y]) => {
      const residual = x * slope - y
      return sum + residual * residual
    }, 0) / regressionSample.length
  )
}

export const bestSlope =
  regressionSample.reduce((sum, [x, y]) => sum + x * y, 0) /
  regressionSample.reduce((sum, [x]) => sum + x * x, 0)

type Weights = readonly [number, number, number]

function forward(x: number, [u, v, w]: Weights) {
  const first = Math.max(0, u * x)
  const second = Math.max(0, v * first)
  const prediction = w * second
  return { first, second, prediction, loss: (prediction - Math.abs(x)) ** 2 }
}

/** One update using the right-hand sample only. Test positions never affect it. */
export function backpropStep() {
  const x = 2
  const initial: Weights = [0.5, 1, 1]
  const [u, v, w] = initial
  const before = forward(x, initial)
  const outputGrad = 2 * (before.prediction - x)
  const secondGrad = before.second > 0 ? outputGrad * w : 0
  const firstGrad = before.first > 0 ? secondGrad * v : 0
  const du = firstGrad * x
  const dv = secondGrad * before.first
  const dw = outputGrad * before.second
  const rate = 1 / 16
  const updated: Weights = [u - rate * du, v - rate * dv, w - rate * dw]
  return {
    initial,
    gradients: [du, dv, dw],
    updated,
    before,
    after: forward(x, updated),
    opposite: forward(-x, updated),
  }
}
