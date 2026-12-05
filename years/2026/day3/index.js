function formatInput(input) {
  return input.split('\n').map((row) => row.split(''))
}

export function part1(input) {
  const matrix = formatInput(input)
  const squares = []

  for (let i = 0; i < matrix.length - 1; i++) {
    for (let j = 0; j < matrix.length - 1; j++) {
      const element = matrix[i][j]

      if (element !== '#') continue

      for (let k = 1; k < matrix.length - i; k++) {
        if (matrix[i][j+k] !== '#') continue
        if (matrix[i+k][j] !== '#') continue
        if (matrix[i+k][j+k] !== '#') continue

        squares.push({ i, j, k })
      }
    }
  }

  return squares.length
}

export function part2(input) {
  const matrix = formatInput(input)
  const squares = new Set()

  for (let i = 0; i < matrix.length - 1; i++) {
    for (let j = 0; j < matrix.length - 1; j++) {
      const element = matrix[i][j]

      if (element !== '#') continue

      for (let dy = 0; dy < matrix.length; dy++) {
        for (let dx = 0; dx < matrix.length; dx++) {
          if (dx === 0 && dy === 0) continue

          const points = [
            [i + dy, j + dx],
            [i + dx, j - dy],
            [i + dx + dy, j + dx - dy],
          ]

          if (points.flat().some(x => x < 0 || x >= matrix.length)) continue

          if (matrix[points[0][0]][points[0][1]] !== '#') continue
          if (matrix[points[1][0]][points[1][1]] !== '#') continue
          if (matrix[points[2][0]][points[2][1]] !== '#') continue

          const name = [[i, j],...points]
            .map(([y, x]) => `${y}-${x}`).sort().join(';')

          squares.add(name)
        }
      }
    }
  }

  return squares.size
}