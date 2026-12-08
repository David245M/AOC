import fs from 'node:fs'
import path from 'node:path'
import { fetchFromAoc } from './aoc.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const DAY_PATH = /years[\\/](\d+)[\\/]day(\d+)(?:[\\/]|$)/

export const parseDayPath = (dayPath) => {
  const match = path.resolve(dayPath).match(DAY_PATH)

  if (!match) {
    throw new Error(`"${dayPath}" is not inside years/<year>/day<day>`)
  }

  return { year: Number(match[1]), day: Number(match[2]) }
}

// Day numbers that have a folder in years/<year>, in order
export const listDays = (year) =>
  fs
    .readdirSync(path.resolve(ROOT, `years/${year}`))
    .map((name) => Number(name.match(/^day(\d+)$/)?.[1]))
    .filter(Boolean)
    .sort((a, b) => a - b)

const hasContent = (file) => fs.existsSync(file) && fs.statSync(file).size > 0

async function downloadInput(year, day) {
  const body = await fetchFromAoc(`${year}/day/${day}/input`)

  // AoC ends every input with a newline; the solutions expect none
  return body.replace(/\n$/, '')
}

export const getInput = async (year, day, isTest) => {
  const file = path.resolve(
    ROOT,
    `years/${year}/day${day}`,
    isTest ? 'input-test.txt' : 'input.txt',
  )

  if (!isTest && !hasContent(file)) {
    console.log('Downloading the input from adventofcode.com...')
    fs.writeFileSync(file, await downloadInput(year, day))
  }

  return fs.readFileSync(file, 'utf8')
}
