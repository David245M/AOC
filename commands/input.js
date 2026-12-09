import fs from 'node:fs'
import path from 'node:path'
import { fetchFromAoc } from './aoc.js'
import { dayDir } from './years.js'

const hasContent = (file) => fs.existsSync(file) && fs.statSync(file).size > 0

async function downloadInput(year, day) {
  const body = await fetchFromAoc(`${year}/day/${day}/input`)

  // AoC ends every input with a newline; the solutions expect none
  return body.replace(/\n$/, '')
}

export const getInput = async (year, day, isTest) => {
  const file = path.join(
    dayDir(year, day),
    isTest ? 'input-test.txt' : 'input.txt',
  )

  if (!isTest && !hasContent(file)) {
    console.log('Downloading the input from adventofcode.com...')
    fs.writeFileSync(file, await downloadInput(year, day))
  }

  return fs.readFileSync(file, 'utf8')
}
