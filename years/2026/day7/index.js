import { AssignmentCommand, BetweenCommand, parseCommand, Point, ReferenceCommand } from "./points.js"

function formatInput(input) {
  const rows =  input.split('\n')

  return new Map(rows.map(parseCommand))
}

function findPoint(commands, key) {
  const command = commands.get(key)

  if (command instanceof AssignmentCommand) {
    return command.point
  }

  if (command instanceof ReferenceCommand) {
    const reference = findPoint(commands, command.ref)

    return reference.add(command.point)
  }

  if (command instanceof BetweenCommand) {
    const points = command.points.map(p => findPoint(commands, p))

    return Point.middle(...points)
  }

}

export function part1(input) {
  const commands = formatInput(input)

  // console.log(commands)

  const point = findPoint(commands, 'SHOVEL')

  return point
}

export function part2(input) {
  return input
}