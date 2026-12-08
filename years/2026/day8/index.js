import { stringReverse } from "../../../utils.js"

function formatInput(input) {
  const rows = input.split('\n')

  const values = rows.map(row => row.split(': ')[1])

  return {
    seed: values[0],
    password:{
      start: parseInt(values[1], 10),
      size: parseInt(values[2], 10),
    }
  }
}

export function part1(input) {
  const { seed, password } = formatInput(input)

  let i = 1
  let pattern = seed
  while (pattern.length < (password.size + password.start)) {
    const addition = stringReverse(pattern.slice(i - 1, 2 * i - 1))
    pattern += addition
    i++
  }

  const pass = pattern.slice(password.start - 1, password.start + password.size - 1)

  return pass  
}

export function part2(input) {
  return input
}