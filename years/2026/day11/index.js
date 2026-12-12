function formatInput(input) {
  const rows = input.split('\n')

  return rows.map((raw) => {
    const [, row] = raw.split(' = ')

    const tokens = row.split(' ')

    const [opValue1, operation, opValue2, conditionMarker] = tokens

    const invert = opValue1 !== 'acc'

    const op = {
      invert,
      operation,
      operationValue: parseInt(invert ? opValue1 : opValue2, 10),
    }

    if (conditionMarker) {
      const [condition, conditionValue] = tokens.slice(5)
      return {
        ...op,
        condition,
        conditionValue: parseInt(conditionValue, 10),
      }
    }
    return op
  })
}

function calcSum(sum, el) {
  const shouldChange =
    !el.condition ||
    (el.condition === '<' ? sum < el.conditionValue : sum > el.conditionValue)

  if (!shouldChange) return sum

  if (el.invert) {
    return el.operation === '+'
      ? el.operationValue + sum
      : el.operationValue - sum
  }
  return el.operation === '+'
    ? sum + el.operationValue
    : sum - el.operationValue
}

export function part1(input) {
  const rows = formatInput(input)

  return rows.reduce(calcSum, 2026)
}

export function part2(input) {
  return input
}
