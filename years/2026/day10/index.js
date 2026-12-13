import { sum } from 'lodash-es'
import { multiply } from '../../../utils.js'
import { DIRECTION_TO_POSITION_DIFF } from '../day9/constants.js'

const TILE = {
  PATH: '.',
  OBSTACLE: '#',
  ROBOT: '@',
  SHELTER: 'S',
}

function formatInput(input) {
  const rawMaps = input.split('\n'.repeat(2))

  return rawMaps.map((raw) => {
    return raw.split('\n').map((row) => row.split(''))
  })
}

function findElements(matrix, value) {
  const appearances = []
  matrix.forEach((row, i) => {
    row.forEach((element, j) => {
      if (element === value) {
        appearances.push([i, j])
      }
    })
  })
  return appearances
}

const getPointKey = (coords) => coords.join('-')

function getElement(map, i, j) {
  if (i < 0 || j < 0 || i >= map.length || j >= map[0].length) return null
  return map[i][j]
}

function getNeighbours(map, i, j) {
  return Object.values(DIRECTION_TO_POSITION_DIFF).map(([di, dj]) => {
    const element = getElement(map, i + di, j + dj)

    if (element === TILE.OBSTACLE) return null
    return [i + di, j + dj]
  })
}

function bfs(matrix, start, end) {
  const queue = [start]
  const parents = new Map()
  parents.set(getPointKey(start), null)

  while (queue.length > 0) {
    const current = queue.shift()

    if (matrix[current[0]][current[1]] === end) {
      const path = []
      let curr = current

      while (curr !== null) {
        path.push(curr)
        curr = parents.get(getPointKey(curr))
      }
      return path.reverse()
    }

    const neighbours = getNeighbours(matrix, ...current)
    for (const next of neighbours) {
      if (!next) continue
      if (!parents.has(getPointKey(next))) {
        parents.set(getPointKey(next), current)
        queue.push(next)
      }
    }
  }

  return []
}

export function part1(input) {
  const regions = formatInput(input)

  const regionsPaths = regions.map((region) => {
    const robots = findElements(region, TILE.ROBOT)

    const paths = robots.map((robot) => {
      const path = bfs(region, robot, TILE.SHELTER)

      console.log(path.length)
      return path.length - 1
    })

    return sum(paths)
  })

  return multiply(regionsPaths)
}

export function part2() {}
