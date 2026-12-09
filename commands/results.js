import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import yargs from 'yargs/yargs'
import { fingerprint } from './fingerprint.js'
import { getInput } from './input.js'
import { formatPartTime, isPartSolved, timePart } from './measure.js'
import { fetchPuzzle } from './puzzle.js'
import { dayDir, listDays, listYears, yearDir } from './years.js'

const {
  year: onlyYear,
  day: onlyDay,
  force: isForced,
} = yargs(process.argv.slice(2))
  .usage('Usage: $0 [--year [num] [--day [num]]] [--force]')
  .options({
    year: {
      alias: 'y',
      describe: 'Only this year (default: every year)',
      type: 'number',
    },
    day: {
      alias: 'd',
      describe: 'Only this day of the year',
      type: 'number',
      implies: 'year',
    },
    force: {
      alias: 'f',
      describe: 'Time the solutions whose code did not change too',
      type: 'boolean',
      default: false,
    },
  })
  .parse()

// In GitHub Actions a warning becomes an annotation on the run
const warn = (message) =>
  console.warn(process.env.GITHUB_ACTIONS ? `::warning::${message}` : message)

const NO_TIME = [null, null]

const roundTime = (time) => Math.round(time * 100) / 100

function readResults(file) {
  if (!fs.existsSync(file)) return {}

  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    warn(
      `${file} is not valid JSON, every day is timed again: ${error.message}`,
    )

    return {}
  }
}

// Both stars never change back, so AoC is asked only about the other days
async function readPuzzle(year, day, saved) {
  if (saved.stars === 2) return {}

  try {
    return await fetchPuzzle(year, day)
  } catch (error) {
    warn(`${year} day ${day}: ${error.message}`)

    return {}
  }
}

// A module that does not load gets a warning and counts as failing
async function loadSolution(year, day, entry) {
  try {
    return await import(pathToFileURL(entry).href)
  } catch (error) {
    warn(`${year} day ${day}: ${error.message}`)

    return null
  }
}

// Times the solved parts on the real input, unless the same code was already
// timed with the same stars. Unsolved parts are never run: their code may be
// a stub or unfinished, and may not even stop.
async function timeSolution(year, day, saved, stars) {
  const entry = path.join(dayDir(year, day), 'index.js')
  const current = fingerprint(entry)
  const isUnchanged =
    !isForced && current === saved.fingerprint && stars === saved.stars

  if (isUnchanged || stars === 0) {
    return { time: saved.time, fingerprint: current, isUnchanged }
  }

  const input = await getInput(year, day, false)
  const solution = await loadSolution(year, day, entry)

  if (!solution) return { time: NO_TIME, fingerprint: current, isUnchanged }

  const time = [solution.part1, solution.part2].map((solve, index) => {
    if (!isPartSolved(stars, index)) return null

    const part = timePart(solve, input)

    if (!part.error) return roundTime(part.time)

    warn(`${year} day ${day} part ${index + 1}: ${part.error.message}`)

    return null
  })

  return { time, fingerprint: current, isUnchanged }
}

async function updateDay(year, day, saved = {}) {
  const puzzle = await readPuzzle(year, day, saved)
  const { title = '', stars = 0 } = { ...saved, ...puzzle }
  const timing = await timeSolution(year, day, saved, stars).catch((error) => {
    warn(`${year} day ${day}: ${error.message}`)

    // Without a fingerprint the day is timed again on the next run
    return { time: saved.time, fingerprint: undefined, isUnchanged: false }
  })
  const time = (timing.time ?? NO_TIME).map((cell, index) =>
    isPartSolved(stars, index) ? cell : null,
  )
  const cells = time.map((cell, index) =>
    formatPartTime(cell, isPartSolved(stars, index)).padEnd(12),
  )

  console.log(
    `Day ${String(day).padEnd(4)}${'★'.repeat(stars).padEnd(4)}${title.padEnd(32)}${cells.join('')}${timing.isUnchanged ? '(unchanged)' : ''}`,
  )

  return { title, stars, time, fingerprint: timing.fingerprint }
}

for (const year of onlyYear ? [onlyYear] : listYears()) {
  const file = path.join(yearDir(year), 'results.json')
  const saved = readResults(file)
  // Without --day the file is rebuilt from the day folders, which drops removed days
  const results = onlyDay ? { ...saved } : {}

  console.log(`\n${year}`)

  for (const day of onlyDay ? [onlyDay] : listDays(year)) {
    results[day] = await updateDay(year, day, saved[day])
  }

  fs.writeFileSync(file, `${JSON.stringify(results, null, 2)}\n`)
  console.log(`Saved ${path.relative(process.cwd(), file)}`)
}
