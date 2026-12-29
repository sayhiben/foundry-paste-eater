// Map output pixel centers to the source. Catmull–Rom cubic interpolation
// uses the four samples around each point, clamped at the image edges.
function samples(input, output) {
  const offsets = new Int32Array(output * 4);
  const weights = new Float64Array(output * 4);
  for (let i = 0; i < output; i++) {
    const position = (i + 0.5) * input / output - 0.5;
    const base = Math.floor(position);
    const t = position - base;
    const t2 = t * t;
    const t3 = t2 * t;
    for (let k = 0; k < 4; k++) offsets[4 * i + k] = Math.max(0, Math.min(input - 1, base + k - 1));
    weights.set([
      -0.5 * t + t2 - 0.5 * t3,
      1 - 2.5 * t2 + 1.5 * t3,
      0.5 * t + 2 * t2 - 1.5 * t3,
      -0.5 * t2 + 0.5 * t3,
    ], i * 4);
  }
  return {offsets, weights};
}

async function enlargeBicubic(source, width, height, output, signal) {
  const x = samples(width, output.width);
  const y = samples(height, output.height);
  const data = output.data;
  for (let row = 0; row < output.height; row++) {
    // Yield during large resizes so the budget timer and cancellation can run.
    if (row && row % 64 === 0) await new Promise(resolve => setTimeout(resolve, 0));
    signal.throwIfAborted();
    for (let col = 0; col < output.width; col++) {
      let r = 0, g = 0, b = 0, alpha = 0;
      for (let j = 4 * row; j < 4 * row + 4; j++) {
        const start = width * y.offsets[j];
        for (let i = 4 * col; i < 4 * col + 4; i++) {
          const pos = 4 * (start + x.offsets[i]);
          const weight = y.weights[j] * x.weights[i] * source[pos + 3];
          r += weight * source[pos];
          g += weight * source[pos + 1];
          b += weight * source[pos + 2];
          alpha += weight;
        }
      }
      const index = 4 * (row * output.width + col);
      if (alpha > 0) {
        data[index] = r / alpha;
        data[index + 1] = g / alpha;
        data[index + 2] = b / alpha;
        data[index + 3] = alpha;
      }
    }
  }
}

module.exports = {enlargeBicubic};
