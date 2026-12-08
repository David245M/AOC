import { isEqual, unzip } from "lodash-es";

export const stringReverse = (str) => str.split('').reverse().join('') 

export const transpose = (matrix) => unzip(matrix)
export const rotate = (matrix) => transpose(matrix).map(row => row.reverse())

export const isInMatrix = (matrix, [y, x]) => {
  return y >= 0 && x >= 0 &&
    y < matrix.length &&
    x < matrix[0].length
}

export const multiply = (list) => list.reduce((acc, el) => acc * el, 1)
export const isAllEqual = (list) => list.every(el => isEqual(el, list[0]))

export function permute(list, size, allowRepeat = false) {
  if (size === 1) return list.map(item => [item])

  const result = []

  list.forEach((item, index) => {
    const remaining = allowRepeat
      ? list
      : [...list.slice(0, index), ...list.slice(index + 1)]

    const subPermute = permute(remaining, size - 1, allowRepeat)

    subPermute.forEach((sub) => {
      result.push([item, ...sub])
    })
  })

  return result
}