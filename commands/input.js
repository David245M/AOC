import fs from 'node:fs'
import path from 'node:path'
import { loadEnvFile } from 'node:process'

const ROOT = path.resolve(import.meta.dirname, '..')
const ENV_FILE = path.resolve(ROOT, '.env')
const DAY_PATH = /years[\\/](\d+)[\\/]day(\d+)(?:[\\/]|$)/

export const parseDayPath = (dayPath) => {
  const match = path.resolve(dayPath).match(DAY_PATH)

  if (!match) {
    throw new Error(`"${dayPath}" is not inside years/<year>/day<day>`)
  }

  return { year: Number(match[1]), day: Number(match[2]) }
}

const hasContent = (file) => fs.existsSync(file) && fs.statSync(file).size > 0

async function downloadInput(year, day) {
  if (fs.existsSync(ENV_FILE)) loadEnvFile(ENV_FILE)

  const session = process.env.AOC_SESSION

  if (!session) {
    throw new Error(
      'AOC_SESSION is not set. Copy the "session" cookie from adventofcode.com into .env (see .env.example)',
    )
  }

  const response = await fetch(
    `https://adventofcode.com/${year}/day/${day}/input`,
    {
      headers: {
        Cookie: `session=${session}`,
        'User-Agent': process.env.AOC_USER_AGENT || 'aoc-template',
      },
    },
  )
  const body = await response.text()

  if (!response.ok) {
    // An invalid or expired cookie gets an HTML error page instead of a message
    const reason = body.startsWith('<')
      ? 'AOC_SESSION is invalid or has expired, copy the cookie again'
      : body.trim()

    throw new Error(
      `Could not download the input (HTTP ${response.status}): ${reason}`,
    )
  }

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
