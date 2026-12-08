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

const retraceStep = (index, size) => 
  Math.ceil(0.5 * (-1 + Math.sqrt(1 + 8 * (index - size))))

const firstPositionOfStep = (step) => (step**2 + step) / 2

function getSeedCharFromIndex(seed, index) {
  if (index < seed.length) return seed[index]

  const step = retraceStep(index + 1, seed.length)
  const firsPos = firstPositionOfStep(step) - 1

  const offset = index + 1 - firsPos - seed.length
  const newIndex = step - offset
  
  return getSeedCharFromIndex(seed, newIndex)
}

function findPassword(seed, size, start) {
  let password = ''
  for (let i = 0; i < size; i++) {
    password += getSeedCharFromIndex(seed, start + i)
  }
  return password
}

export function part1(input) {
  const { seed, password } = formatInput(input)

  return findPassword(seed, password.size,password.start - 1)
}

export function part2(input) {
  const { seed, password } = formatInput(input)

  return findPassword(
    seed,
    password.size,
    password.start - 1 + 100_000_000_000_000
  )
}
