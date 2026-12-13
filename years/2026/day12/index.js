import { mapValues, minBy, range } from 'lodash-es'
import { DIRECTION, DIRECTION_TO_POSITION_DIFF } from '../day9/constants.js'

function formatMatrix(str) {
  return str.split('\n').map((rowStr) => rowStr.split(''))
}

function formatInput(input) {
  const roomsRaw = input.split('\n'.repeat(3))

  const roomsEntries = roomsRaw.map((room) => {
    const [heading, recursiveRaw, mundaneRaw] = room.split('\n'.repeat(2))
    const [, name] = heading.match(/"(.+)"/)

    return [
      name,
      {
        recursive: formatMatrix(recursiveRaw),
        mundane: formatMatrix(mundaneRaw),
      },
    ]
  })

  return Object.fromEntries(roomsEntries)
}

const getPointKey = (coords) => coords.join('-')

function getElement(map, i, j) {
  if (i < 0 || j < 0 || i >= map.length || j >= map.length) return null
  return map[i][j]
}

const OPPOSITE_DIRECTION = {
  [DIRECTION.TOP]: DIRECTION.BOTTOM,
  [DIRECTION.RIGHT]: DIRECTION.LEFT,
  [DIRECTION.BOTTOM]: DIRECTION.TOP,
  [DIRECTION.LEFT]: DIRECTION.RIGHT,
}

const CONNECTIONS = [
  [DIRECTION.TOP, DIRECTION.RIGHT],
  [DIRECTION.TOP, DIRECTION.LEFT],
  [DIRECTION.TOP, DIRECTION.BOTTOM],
  [DIRECTION.BOTTOM, DIRECTION.RIGHT],
  [DIRECTION.BOTTOM, DIRECTION.LEFT],
  [DIRECTION.LEFT, DIRECTION.RIGHT],
]

const CELL_LEVEL = {
  '.': CONNECTIONS.map(([from, to]) => [from, to, 0]),
  '#': [],
}

const getSideCell = (side, size, index) => {
  if (side === DIRECTION.TOP) return [0, index]
  if (side === DIRECTION.BOTTOM) return [size - 1, index]
  if (side === DIRECTION.LEFT) return [index, 0]
  if (side === DIRECTION.RIGHT) return [index, size - 1]
}

const getSideDoors = (side, size) =>
  range(size).map((index) =>
    getPointKey([...getSideCell(side, size, index), side]),
  )
const getMiddleDoor = (side, size) =>
  getSideDoors(side, size)[Math.floor(size / 2)]

function addEdge(graph, from, to, weight) {
  if (!graph.has(from)) {
    graph.set(from, [])
  }
  graph.get(from).push([to, weight])
}

function buildLevelGraph(matrix, previousLevel) {
  const graph = new Map()

  matrix.forEach((row, i) => {
    row.forEach((name, j) => {
      previousLevel[name].forEach(([sideA, sideB, distance]) => {
        const doorA = getPointKey([i, j, sideA])
        const doorB = getPointKey([i, j, sideB])
        addEdge(graph, doorA, doorB, distance)
        addEdge(graph, doorB, doorA, distance)
      })

      Object.entries(DIRECTION_TO_POSITION_DIFF).forEach(([side, [di, dj]]) => {
        if (getElement(matrix, i + di, j + dj) === null) {
          return
        }
        addEdge(
          graph,
          getPointKey([i, j, side]),
          getPointKey([i + di, j + dj, OPPOSITE_DIRECTION[side]]),
          1,
        )
      })
    })
  })

  return graph
}

function dijkstra(graph, starts, goals) {
  const goalNodes = new Set(goals)
  const distances = new Map(starts.map((start) => [start, 0]))
  const queue = new Set(starts)

  while (queue.size > 0) {
    const current = minBy([...queue], (node) => distances.get(node))
    queue.delete(current)

    if (goalNodes.has(current)) {
      return distances.get(current)
    }

    for (const [next, weight] of graph.get(current) ?? []) {
      const distance = distances.get(current) + weight
      const prevDistance = distances.get(next) ?? Infinity
      if (distance >= prevDistance) {
        continue
      }
      distances.set(next, distance)
      queue.add(next)
    }
  }

  return Infinity
}

// [from, to, distance]
function getDistancesBetweenDoors(graph, size) {
  return CONNECTIONS.map(([from, to]) => [
    from,
    to,
    dijkstra(graph, [getMiddleDoor(from, size)], [getMiddleDoor(to, size)]),
  ]).filter(([, , distance]) => distance !== Infinity)
}

const WORKSHOP_ROOM_VALUE = 'T'
const RECURSIONS_AMOUNT = 8

export function part1(input) {
  const rooms = formatInput(input)

  const mundaneLevel = mapValues(rooms, ({ mundane }) =>
    getDistancesBetweenDoors(
      buildLevelGraph(mundane, CELL_LEVEL),
      mundane.length,
    ),
  )

  const lastLevel = range(RECURSIONS_AMOUNT).reduce(
    (previousLevel) =>
      mapValues(rooms, ({ recursive }) =>
        getDistancesBetweenDoors(
          buildLevelGraph(recursive, previousLevel),
          recursive.length,
        ),
      ),
    mundaneLevel,
  )

  const workshop = rooms[WORKSHOP_ROOM_VALUE].recursive
  return dijkstra(
    buildLevelGraph(workshop, lastLevel),
    getSideDoors(DIRECTION.LEFT, workshop.length),
    getSideDoors(DIRECTION.RIGHT, workshop.length),
  )
}

export function part2() {}
