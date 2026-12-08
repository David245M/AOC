import { sum } from "lodash-es"
import { permute } from "../../../utils.js"

const colors = 'roygbv'.split('')

function formatInput(input) {
  return input.split('\n')
}

function checkBarcode(barcode, instructions) {
  for (let i = 0; i < instructions.length; i++) {
    const j = i % barcode.length

    if (instructions[i] === '?' || instructions[i] === barcode[j]) {
      continue
    }
    return false
  }
  return true
}

const permuteOfIllegible = (size) => permute(colors, size, true)

function replaceRepeatingCharacter(str, target, replacements) {
  let index = 0

  const adjusted = [...str].map((char) => {
    if (char !== target) return char
    return replacements[index++]
  })

  return adjusted.join('')
}

function getVariants(substr) {
  const illegibleCount = substr.split('?').length - 1
  if (illegibleCount === 0) return [substr]
  const colorVariants = permuteOfIllegible(illegibleCount)

  return colorVariants.map(colors => replaceRepeatingCharacter(substr, '?', colors))
}

function findSequence(barcode) {
  for (let i = 0; i < barcode.length; i++) {
    const substr = barcode.slice(0, i + 1)
    
    const variants = getVariants(substr)

    for (const variant of variants) {
      if (checkBarcode(variant, barcode)) {
        return variant
      }
    }
  }
}

export function part1(input) {
  const instructions = formatInput(input)

  const sequences = instructions.map(findSequence)
  const scores = sequences.map(score => score.length)

  return sum(scores)
}

export function part2(input) {
  const barcode = input.replaceAll('\n', '')

  for (let i = 1; i <= barcode.length; i++) {
    const pattern = Array(i).fill(null)
    let isValid = true

    for (let j = 0; j < barcode.length; j++) {
      const char = barcode[j]

      if (char === '?') continue
      const index = j % i
      if (pattern[index] === null) {
        pattern[index] = char
      } else if (pattern[index] !== char) {
        isValid = false
        break
      }

    }
    if (isValid) return i
  }
}