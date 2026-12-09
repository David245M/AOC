import { mapValues, sum } from "lodash-es"
import { DIRECTION_TO_POSITION_DIFF, CORNER_TO_TILE, DIRECTION, TILE_TO_TIME, TILE, WORKING_TRACES, DIRECTIONS, DIRECTION_TO_RELATIVE_TILES } from "./constants.js"

function formatInput(input) {
  return input.split('\n').map((row) => row.split(''))
}

function getTile(map, i, j) {
  if (i < 0 || j < 0 || i >= map.length || j >= map.length) return null
  return map[i][j]
}

function getAvailableDirections(map, i, j) {
  const directions = []

  const relatives = mapValues(
    DIRECTION_TO_POSITION_DIFF,
    ([di, dj]) => getTile(map, i + di, j + dj)
  )

  if ([TILE.DAMAGED, TILE.VERTICAL, TILE.TOP_LEFT, TILE.TOP_RIGHT].includes(relatives[DIRECTION.TOP])) {
    directions.push(DIRECTION.TOP)
  }
  if ([TILE.DAMAGED, TILE.HORISONTAL, TILE.TOP_RIGHT, TILE.BOTTOM_RIGHT].includes(relatives[DIRECTION.RIGHT])) {
    directions.push(DIRECTION.RIGHT)
  }
  if ([TILE.DAMAGED, TILE.VERTICAL, TILE.BOTTOM_LEFT, TILE.BOTTOM_RIGHT].includes(relatives[DIRECTION.BOTTOM])) {
    directions.push(DIRECTION.BOTTOM)
  }
  if ([TILE.DAMAGED, TILE.HORISONTAL, TILE.TOP_LEFT, TILE.BOTTOM_LEFT].includes(relatives[DIRECTION.LEFT])) {
    directions.push(DIRECTION.LEFT)
  }

  const availableDirections = Object.entries(relatives)
    .filter(([dir, tile]) => directions.includes(dir) && WORKING_TRACES.includes(tile))
    .map(([dir]) => dir)

  if (availableDirections.length === 2) {
    return availableDirections
  }
  
  return directions
}

function fillMap(startMap) {
  const map = [...startMap]
  let changed
  do {
    changed = 0
    for (let i = 0; i < map.length; i++) {
      for (let j = 0; j < map[i].length; j++) {
        const item = map[i][j]
        
        if (item !== TILE.DAMAGED) continue
        
        const availableDirections = getAvailableDirections(map, i, j)
        if (availableDirections.length < 3) {
          const newItem = CORNER_TO_TILE[availableDirections.join('-')]
          map[i][j] = newItem
          changed++
        }
      }
    }
  } while (changed > 0)
  return map
}

function getTileTime(tile, i, j) {
  if (!WORKING_TRACES.includes(tile)) return 0

  const tileTime = TILE_TO_TIME[tile]
  const factor = 1 + i + j * 1000

  return tileTime * factor
}

export function part1(input) {
  const startMap = formatInput(input)

  const map = fillMap(startMap)

  const time = sum(map.map((row, i) => sum(row.map((tile, j) => getTileTime(tile, i, j)))))
  return time
}

export function part2(input) {
  return input
}