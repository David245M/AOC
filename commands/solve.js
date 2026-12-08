import yargs from 'yargs/yargs'
import { getInput, parseDayPath } from './input.js'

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

if (part !== '2') {
  console.log('Part 1:')
  console.log(part1(input))
}

if (part !== '1') {
  console.log('Part 2:')
  console.log(part2(input))
}
