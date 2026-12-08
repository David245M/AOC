export function measure(fn) {
  const start = performance.now()
  const result = fn()

  return { result, time: performance.now() - start }
}

// Solutions often log while debugging: keep that out of tables and timings
export function timePart(solve, input) {
  const log = console.log
  console.log = () => {}

  try {
    return { time: measure(() => solve(input)).time }
  } catch (error) {
    return { error }
  } finally {
    console.log = log
  }
}

export const formatTime = (ms) =>
  ms < 1000 ? `${ms.toFixed(2)} ms` : `${(ms / 1000).toFixed(2)} s`
