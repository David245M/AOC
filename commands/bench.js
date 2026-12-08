import fs from 'node:fs'
import path from 'node:path'
import yargs from 'yargs/yargs'
import { getInput } from './input.js'
import { formatTime, measure } from './measure.js'

const { year } = yargs(process.argv.slice(2))
  .usage('Usage: $0 --year [num]')
  .options({
    year: {
      alias: 'y',
      describe: 'Year',
      type: 'number',
      demandOption: true,
    },
  })
  .parse()

const days = fs
  .readdirSync(path.resolve(import.meta.dirname, `../years/${year}`))
  .map((name) => Number(name.match(/^day(\d+)$/)?.[1]))
  .filter(Boolean)
  .sort((a, b) => a - b)

// Solutions often log while debugging: keep that out of the table and the timing
function timePart(solve, input) {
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

const row = (...cells) =>
  console.log(
    cells
      .map((text) => text.padEnd(12))
      .join('')
      .trimEnd(),
  )

const failures = []
let total = 0

console.log(`Year ${year}, real input\n`)
row('Day', 'Part 1', 'Part 2')

for (const day of days) {
  try {
    const { part1, part2 } = await import(`../years/${year}/day${day}/index.js`)
    const input = await getInput(year, day, false)
    const parts = [timePart(part1, input), timePart(part2, input)]

    parts.forEach(({ time = 0, error }, index) => {
      total += time
      if (error) {
        failures.push(`Day ${day}, part ${index + 1}: ${error.message}`)
      }
    })
    row(
      `${day}`,
      ...parts.map(({ time, error }) => (error ? 'failed' : formatTime(time))),
    )
  } catch (error) {
    failures.push(`Day ${day}: ${error.message}`)
    row(`${day}`, 'failed', 'failed')
  }
}

console.log(`\nTotal: ${formatTime(total)}`)

if (failures.length > 0) {
  console.log(`\nFailed:\n${failures.map((text) => `  ${text}`).join('\n')}`)
}
