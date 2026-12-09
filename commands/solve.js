import yargs from 'yargs/yargs'
import { getInput } from './input.js'
import { formatTime, measure } from './measure.js'
import { parseDayPath } from './years.js'

const argv = yargs(process.argv.slice(2))
  .usage(
    'Usage: $0 (--year [num] --day [num] | --dir [path]) [--part 1|2|both --test]',
  )
  .options({
    year: {
      alias: 'y',
      describe: 'Year',
      type: 'number',
    },
    day: {
      alias: 'd',
      describe: 'Day of the year (1-25)',
      type: 'number',
    },
    dir: {
      describe: 'Day folder or any file inside it, instead of --year and --day',
      type: 'string',
      conflicts: ['year', 'day'],
      coerce: parseDayPath,
    },
    part: {
      alias: 'p',
      describe: 'Part of the day',
      choices: ['1', '2', 'both'],
      default: 'both',
      type: 'string',
    },
    test: {
      alias: 't',
      describe: 'Run on test data or not',
      defaultDescription: 'false',
      type: 'boolean',
      default: false,
    },
  })
  .check(({ year, day, dir }) => {
    if (dir || (year && day)) return true
    throw new Error('Pass --year and --day, or --dir')
  })
  .parse()

const { part, test } = argv
const { year, day } = argv.dir ?? argv

const { part1, part2 } = await import(`../years/${year}/day${day}/index.js`)
const partParsed = part === 'both' ? 'both parts' : `part ${part}`

console.log(
  `Running year ${year}, day ${day}, ${partParsed}${test ? ' (test)' : ''}.`,
)

const input = await getInput(year, day, test)

const runPart = (label, solve) => {
  console.log(`${label}:`)

  const { result, time } = measure(() => solve(input))

  console.log(result)

  if (!test) console.log(`Time: ${formatTime(time)}`)
}

if (part !== '2') runPart('Part 1', part1)
if (part !== '1') runPart('Part 2', part2)
