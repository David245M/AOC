import fs from 'node:fs'
import path from 'node:path'

const YEARS_DIR = __YEARS_DIR__

// Advent of Code has 12 puzzles a year since 2025 and had 25 before
export const daysInYear = (year: number) => (year >= 2025 ? 12 : 25)

export const puzzleUrl = (year: number, day: number) =>
  `https://adventofcode.com/${year}/day/${day}`

export interface DayInfo {
  year: number
  day: number
  hasSolution: boolean
  title: string
  stars: number
  // Milliseconds per part; null when the part failed or was not run
  time: (number | null)[]
}

export interface YearInfo {
  year: number
  days: DayInfo[]
  stars: number
  maxStars: number
}

type Results = Record<string, Partial<Omit<DayInfo, 'year' | 'day'>>>

const dayDir = (year: number, day: number) =>
  path.join(YEARS_DIR, String(year), `day${day}`)

// Written by `yarn results`
export function readResults(year: number): Results {
  const file = path.join(YEARS_DIR, String(year), 'results.json')

  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
}

export function getYear(year: number): YearInfo {
  const results = readResults(year)
  const days = Array.from({ length: daysInYear(year) }, (_, index) => {
    const day = index + 1
    const { title = '', stars = 0, time = [] } = results[day] ?? {}
    const hasSolution = fs.existsSync(path.join(dayDir(year, day), 'index.js'))

    return { year, day, hasSolution, title, stars, time }
  })

  return {
    year,
    days,
    stars: days.reduce((sum, { stars }) => sum + stars, 0),
    maxStars: days.length * 2,
  }
}

// Newest year first
export const getYears = (): YearInfo[] =>
  fs
    .readdirSync(YEARS_DIR)
    .filter((name) => /^\d{4}$/.test(name))
    .map(Number)
    .sort((a, b) => b - a)
    .map((year) => getYear(year))

// index.js first, then the other modules of the day
export function getSolutionFiles(year: number, day: number) {
  const dir = dayDir(year, day)

  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.js'))
    .sort(
      (a, b) =>
        Number(b === 'index.js') - Number(a === 'index.js') ||
        a.localeCompare(b),
    )
    .map((name) => ({
      name,
      code: fs.readFileSync(path.join(dir, name), 'utf8'),
    }))
}
