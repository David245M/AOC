import { sortBy, uniq } from "lodash-es"
import { multiply } from "../../../utils.js"

function formatInput(input) {
  return input.split('\n').map((row) => parseInt(row, 10))
}

function getSortedNumbers (numbers) {
  const numbersCounts = numbers.reduce((acc, number) => {
    const prevCount = acc[number]
    const newCount = prevCount === undefined ? 1 : prevCount + 1

    return { ...acc, [number]: newCount }
  }, {})

  return sortBy(uniq(numbers), (number) => numbersCounts[number])
}

export function part1(input) {
  const numbers = formatInput(input)

  const sortedNumbers = getSortedNumbers(numbers)

  const answer = multiply(sortedNumbers.slice(-3))

  return answer
}

export function part2(input) {
  const numbers = formatInput(input)

  const sortedNumbers = getSortedNumbers(numbers)

  const answer = multiply(sortedNumbers.slice(0, 3))

  return answer
}