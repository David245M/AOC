import { last, sum } from "lodash-es"

const pattern = 'roygbv'.split('')

function formatInput(input) {
  return input.split('')
}

function computeStepsCount(program) {
  let position = 0

  const steps = program.map(command => {
    const commandPosition = pattern.indexOf(command)
    const isLap = position >= commandPosition
    const step = isLap
      ? pattern.length - position + commandPosition
      : commandPosition - position

    position = commandPosition

    return step
  })

  return sum(steps)
}

export function part1(input) {
  const program = formatInput(input)
  
  return computeStepsCount(program)
}


export function part2(input) {
  const program = formatInput(input)

  let optimalProgram = ''
  let localPattern = pattern
  while (localPattern.length) {
    const color = localPattern[0]
    const count = program.filter(c => c === color).length

    optimalProgram += color.repeat(count)
    localPattern[0] = last(localPattern)
    localPattern = localPattern.slice(0, -1)
  }

  return computeStepsCount(optimalProgram.split(''))      
}