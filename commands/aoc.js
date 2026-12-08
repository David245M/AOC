import fs from 'node:fs'
import path from 'node:path'
import { loadEnvFile } from 'node:process'

const ENV_FILE = path.resolve(import.meta.dirname, '../.env')

// Fetches a page of adventofcode.com as the logged-in user, e.g. "2026/day/8/input"
export async function fetchFromAoc(page) {
  if (fs.existsSync(ENV_FILE)) loadEnvFile(ENV_FILE)

  const session = process.env.AOC_SESSION

  if (!session) {
    throw new Error(
      'AOC_SESSION is not set. Copy the "session" cookie from adventofcode.com into .env (see .env.example)',
    )
  }

  const response = await fetch(`https://adventofcode.com/${page}`, {
    headers: {
      Cookie: `session=${session}`,
      'User-Agent': process.env.AOC_USER_AGENT || 'aoc-template',
    },
  })
  const body = await response.text()

  if (!response.ok) {
    // An invalid or expired cookie gets an HTML error page instead of a message
    const reason = body.startsWith('<')
      ? 'AOC_SESSION is invalid or has expired, copy the cookie again'
      : body.trim()

    throw new Error(
      `Could not load ${page} (HTTP ${response.status}): ${reason}`,
    )
  }

  return body
}
