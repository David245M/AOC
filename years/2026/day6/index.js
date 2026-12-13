import { intersection } from 'lodash-es'
import { isAllEqual, rotate, transpose } from '../../../utils.js'

function formatInput(input) {
  const rows = input.split('\n')

  return rows.map((row) => {
    const [edge, relRaw] = row.split('-')
    const relations = relRaw.split(',')

    return [edge, relations]
  })
}

function createGraph(edges) {
  const graph = new Map(edges)

  for (const [key, values] of edges) {
    for (const edge of values) {
      if (graph.has(edge)) {
        const prev = graph.get(edge)
        if (!prev.includes(key)) graph.set(edge, [...prev, key])
      } else {
        graph.set(edge, [key])
      }
    }
  }

  return graph
}

function buildMap(graph) {
  const available = new Set([...graph.keys()].sort((a, b) => a - b))
  const corners = [...graph]
    .filter(([, edges]) => edges.length == 2)
    .map(([node]) => node)

  // frame
  let node = corners[0]
  const frame = [node]
  available.delete(node)
  while (true) {
    const neighbours = graph
      .get(node)
      .filter((n) => available.has(n) && graph.get(n).length < 4)

    if (neighbours.length === 0) break

    frame.push(neighbours[0])
    node = neighbours[0]
    available.delete(node)
  }

  const size = 1 + frame.length / 4

  const matrix = Array.from({ length: size }, () => Array(size))
  matrix[0] = frame.slice(0, size)
  matrix[size - 1] = frame.slice(2 * size - 2, 3 * size - 2).reverse()
  for (let i = 1; i < size - 1; i++) {
    matrix[i][0] = frame[frame.length - i]
    matrix[i][size - 1] = frame[size + i - 1]
  }

  for (let i = 1; i < size - 1; i++) {
    for (let j = 1; j < size - 1; j++) {
      const topNode = matrix[i - 1][j]
      const leftNode = matrix[i][j - 1]

      const topNodeNeighbours = graph.get(topNode)
      const leftNodeNeighbours = graph.get(leftNode)

      const nodes = intersection(topNodeNeighbours, leftNodeNeighbours).filter(
        (n) => available.has(n),
      )
      const [node] = nodes
      available.delete(node)
      matrix[i][j] = node
    }
  }
  return matrix
}

export function part1(input) {
  const edges = formatInput(input)

  const graph = createGraph(edges)
  const map = buildMap(graph)

  const middle = Math.floor(map.length / 2)

  return map[middle][middle]
}

function getMapVariations(original) {
  const variations = []

  let rotated = original
  for (let i = 0; i < 4; i++) {
    variations.push(rotated)
    rotated = rotate(rotated)
  }

  let flipped = transpose(original)
  for (let i = 0; i < 4; i++) {
    variations.push(flipped)
    flipped = rotate(flipped)
  }

  return variations
}

function findPoint(map, point) {
  for (let i = 0; i < map.length; i++) {
    for (let j = 0; j < map.length; j++) {
      if (map[i][j] === point) return [i, j]
    }
  }
}

const coords = [
  [47, 30],
  [29, 59],
  [56, 35],
]

function findCorrectVariation(variants) {
  for (const map of variants) {
    const points = ['1', '2', '3']

    const pointsPos = points.map((point) => findPoint(map, point))

    const differences = pointsPos.map(([y, x], i) => {
      return [coords[i][0] - y, coords[i][1] - x]
    })

    if (isAllEqual(differences)) {
      return { map, diff: differences[0] }
    }
  }

  throw new Error('No correct variant')
}

export function part2(input) {
  const edges = formatInput(input)

  const graph = createGraph(edges)
  const map = buildMap(graph)

  const mapVariations = getMapVariations(map).reverse()

  const { map: rightVariation, diff } = findCorrectVariation(mapVariations)
  const [i, j] = findPoint(rightVariation, '2026')

  return [i + diff[0], j + diff[1]].join(',')
}
