import { isEmpty, sum, uniq } from "lodash-es"
import { parseButton } from "./buttons.js"
import { permute } from "../../../utils.js"

const START_VALUE = 0

function formatInput(input) {
  const buttonsRaw = input.split(' ')

  return buttonsRaw.map(parseButton)
}

export function part1(input) {
  const buttons = formatInput(input)

  const combinations = [
    ...permute(buttons, 1, true),
    ...permute(buttons, 2, true),
    ...permute(buttons, 3, true),
  ]

  const results = combinations.map(sequence => 
    sequence.reduce(
      (value, button) => button.press(value), 
      START_VALUE
    )
  )

  return sum(uniq(results))
}

function getEmptyNodes(graph) {
  return Object.entries(graph).reduce((emptyNodesList, [key, value]) => {
    if (isEmpty(value)) return [...emptyNodesList, parseInt(key, 10)]
    return emptyNodesList
  }, [])
}

function exploreGraph(grpah, buttons) {
  const emptyNodes = getEmptyNodes(grpah)

  for (const node of emptyNodes) {
    for (const button of buttons) {
      const value = button.press(node)

      const isSafePress = value < 10000
      
      if (isSafePress) {
        if (!grpah[value]) {
          grpah[value] = {}
        }
      }
      grpah[node][button.name] = isSafePress ? node : value

    }
  }

  return grpah
}

export function part2(input) {
  const buttons = formatInput(input)

  let graph = { [START_VALUE]: {} }
  do {
    graph = exploreGraph(graph, buttons)
  } while (getEmptyNodes(graph).length !== 0)

  const numbers = uniq(Object.keys(graph).map(n => parseInt(n, 10)).flat())

  return sum(numbers)
}