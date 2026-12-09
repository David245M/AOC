import yargs from 'yargs/yargs'
import { getInput } from './input.js'
import { formatTime, timePart } from './measure.js'
import { listDays } from './years.js'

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

for (const day of listDays(year)) {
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
