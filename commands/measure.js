export function measure(fn) {
  const start = performance.now()
  const result = fn()

  return { result, time: performance.now() - start }
}

export const formatTime = (ms) =>
  ms < 1000 ? `${ms.toFixed(2)} ms` : `${(ms / 1000).toFixed(2)} s`
