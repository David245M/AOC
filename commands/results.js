import fs from 'node:fs'
import path from 'node:path'
import yargs from 'yargs/yargs'
import { fetchFromAoc } from './aoc.js'
import { getInput, listDays } from './input.js'
import { formatTime, timePart } from './measure.js'

const { year, day: onlyDay } = yargs(process.argv.slice(2))
  .usage('Usage: $0 --year [num] [--day [num]]')
  .options({
    year: {
      alias: 'y',
      describe: 'Year',
      type: 'number',
      demandOption: true,
    },
    day: {
      alias: 'd',
      describe: 'Update only this day',
      type: 'number',
    },
  })
  .parse()

const file = path.resolve(import.meta.dirname, `../years/${year}/results.json`)
const results = fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, 'utf8'))
  : {}

const PROGRESS = [
  ['Both parts of this puzzle are complete', 2],
  ['The first half of this puzzle is complete', 1],
]
const ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
}

const decode = (text) =>
  text.replace(/&(?:amp|lt|gt|quot|#39|apos);/g, (entity) => ENTITIES[entity])

// Reads the title and the earned stars from the puzzle page; the page itself is not stored
async function fetchPuzzle(day) {
  const page = await fetchFromAoc(`${year}/day/${day}`)
  const title = page.match(/<h2>--- Day \d+: (.+?) ---<\/h2>/)?.[1]
  const stars = PROGRESS.find(([text]) => page.includes(text))?.[1] ?? 0

  return { title: title && decode(title), stars }
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const roundTime = ({ time }) =>
  time === undefined ? null : Math.round(time * 100) / 100
const formatCell = (time) => (time === null ? 'failed' : formatTime(time))

let requests = 0

for (const day of onlyDay ? [onlyDay] : listDays(year)) {
  const result = { ...results[day] }

  // Both stars never change back, so AoC is asked only about the other days
  if (result.stars !== 2) {
    try {
      if (requests++ > 0) await wait(1000)
      Object.assign(result, await fetchPuzzle(day))
    } catch (error) {
      console.warn(`Day ${day}: ${error.message}`)
    }
  }

  try {
    const { part1, part2 } = await import(`../years/${year}/day${day}/index.js`)
    const input = await getInput(year, day, false)

    result.time = [timePart(part1, input), timePart(part2, input)].map(
      roundTime,
    )
  } catch (error) {
    console.warn(`Day ${day}: ${error.message}`)
  }

  const { title = '', stars = 0, time = [null, null] } = result

  results[day] = { title, stars, time }
  console.log(
    `Day ${String(day).padEnd(4)}${'★'.repeat(stars).padEnd(4)}${title.padEnd(32)}${time.map(formatCell).join('   ')}`,
  )
}

fs.writeFileSync(file, `${JSON.stringify(results, null, 2)}\n`)
console.log(`\nSaved ${path.relative(process.cwd(), file)}`)
