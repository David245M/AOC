import { last } from "lodash-es"

export class Point {
    constructor(x, y) {
        this.x = x
        this.y = y
    }

    add(anotherPoint) {
        this.x += anotherPoint.x
        this.y += anotherPoint.y

        return this
    }

    static parse(str) {
        const [x, y] = str.split(',').map(n => parseInt(n, 10))
        return new Point(x, y)
    }

    static middle(a, b) {
        return new Point((a.x + b.x) / 2, (a.y + b.y) / 2)
    }
}

class Command {
}

export class AssignmentCommand extends Command {
  constructor(point) {
    super()
    this.point = point
  }
}

export class ReferenceCommand extends Command {
  constructor(point, ref) {
    super()
    this.point = point
    this.ref = ref
  }
}

export class BetweenCommand extends Command {
  constructor(points) {
    super()
    this.points = points
  }
}

export function parseCommand(str) {
  const [target, rest] = str.split(' is ')

  let command

  if (rest.startsWith('between')) {
    const points = rest.slice(8).split(' and ')

    command = new BetweenCommand(points)
  } else if (rest.startsWith('at')) {
    command = new AssignmentCommand(
        Point.parse(rest.slice(3))
    )
  } else {
    const ref = last(rest)
    const point = Point.parse(rest.slice(0, -7))
    command = new ReferenceCommand(point, ref)
  }

  return [target, command]
}