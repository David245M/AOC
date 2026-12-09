import { fetchFromAoc } from './aoc.js'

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
export async function fetchPuzzle(year, day) {
  const page = await fetchFromAoc(`${year}/day/${day}`)
  const title = page.match(/<h2>--- Day \d+: (.+?) ---<\/h2>/)?.[1]
  const stars = PROGRESS.find(([text]) => page.includes(text))?.[1] ?? 0

  return { title: title && decode(title), stars }
}
