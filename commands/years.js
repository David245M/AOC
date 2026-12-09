import fs from 'node:fs'
import path from 'node:path'

const YEARS_DIR = path.resolve(import.meta.dirname, '../years')
const DAY_PATH = /years[\\/](\d+)[\\/]day(\d+)(?:[\\/]|$)/

export const yearDir = (year) => path.join(YEARS_DIR, String(year))

export const dayDir = (year, day) => path.join(yearDir(year), `day${day}`)

export const parseDayPath = (dayPath) => {
  const match = path.resolve(dayPath).match(DAY_PATH)

  if (!match) {
    throw new Error(`"${dayPath}" is not inside years/<year>/day<day>`)
  }

  return { year: Number(match[1]), day: Number(match[2]) }
}

// Years that have a folder in years/, in order
export const listYears = () =>
  fs
    .readdirSync(YEARS_DIR)
    .filter((name) => /^\d{4}$/.test(name))
    .map(Number)
    .sort((a, b) => a - b)

// Day numbers that have a folder in years/<year>, in order
export const listDays = (year) =>
  fs
    .readdirSync(yearDir(year))
    .map((name) => Number(name.match(/^day(\d+)$/)?.[1]))
    .filter(Boolean)
    .sort((a, b) => a - b)
