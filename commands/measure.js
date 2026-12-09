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

// Part 1 earns the first star and part 2 the second, so stars tell which parts are solved
export const isPartSolved = (stars, partIndex) => partIndex < stars

// "—" until the part is solved; "failed" when its solution throws
export const formatPartTime = (time, isSolved) => {
  if (!isSolved) return '—'

  return time == null ? 'failed' : formatTime(time)
}
