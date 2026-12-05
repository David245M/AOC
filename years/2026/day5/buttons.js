class Button {
    press(value) { return value }
}

export class NumberButton extends Button {
    name = 'NumberButton'
    constructor(number) {
        super()
        this.number = parseInt(number, 10)
    }

    press(value) {
        return value !== 0
            ? parseInt(`${value}${this.number}`, 10)
            : this.number
    }
}

export class MultiplyButton extends Button {
    name = 'MultiplyButton'

    constructor(number) {
        super()
        this.number = parseInt(number, 10)
    }

    press(value) {
        return value * this.number
    }
}

export class DivideButton extends Button {
    name = 'DivideButton'

    constructor(number) {
        super()
        this.number = parseInt(number, 10)
    }

    press(value) {
        return Math.floor(value / this.number)
    }
}

export class ReplaceButton extends Button {
    name = 'ReplaceButton'

    constructor(from, to) {
        super()
        this.from = parseInt(from, 10)
        this.to = parseInt(to, 10)
    }

    press(value) {
        return parseInt(value.toString().replaceAll(this.from, this.to), 10)
    }
}

export class OctalButton extends Button {
    name = 'OctalButton'

    press(value){
        return parseInt(value.toString(8), 10)
    }
}

export class BackspaceButton extends Button {
    name = 'BackspaceButton'

    press(value) {
        const result = value.toString().slice(0,-1)
        return result.length > 0 ? parseInt(result, 10) : 0 
    }
}

export function parseButton(bntRaw) {
    const value = bntRaw.replaceAll(/[[|\]]/g, '')

    if (value === 'bksp') return new BackspaceButton()
    if (value === 'oct') return new OctalButton()
    
    if (/\*/.test(value)) {
        const match = value.match(/[0-9]+/)
        return new MultiplyButton(match[0])
    }
    if (/\//.test(value)) {
        const match = value.match(/[0-9]+/)
        return new DivideButton(match[0])
    }
    if (/->/.test(value)) {
        const match = [...value.matchAll(/[0-9]+/g)]
        return new ReplaceButton(match[0][0], match[1][0])
    }

    const match = value.match(/[0-9]+/)
    return new NumberButton(match[0])
}