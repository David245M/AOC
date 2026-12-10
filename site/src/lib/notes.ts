import type { Element, ElementContent } from 'hast'
import type { ShikiTransformer } from 'shiki'

// A comment line that starts with //> is a note for the reader of the site
const NOTE_LINE = /^(\s*)\/\/>\s?(.*)$/
// `code` and **bold** inside a note
const INLINE_MARKUP = /(`[^`]+`|\*\*[^*]+\*\*)/

type Block = { line: Element } | { indent: number; text: string[] }

const textOf = (node: ElementContent): string =>
  node.type === 'text'
    ? node.value
    : node.type === 'element'
      ? node.children.map(textOf).join('')
      : ''

const element = (
  tagName: string,
  children: ElementContent[],
  properties: Element['properties'] = {},
): Element => ({ type: 'element', tagName, properties, children })

const text = (value: string): ElementContent => ({ type: 'text', value })

function renderInline(value: string): ElementContent[] {
  return value
    .split(INLINE_MARKUP)
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith('`')) {
        return element('code', [text(part.slice(1, -1))])
      }

      if (part.startsWith('**')) {
        return element('strong', [text(part.slice(2, -2))])
      }

      return text(part)
    })
}

// Consecutive note lines with the same indentation make one note
function groupLines(lines: Element[]): Block[] {
  return lines.reduce<Block[]>((blocks, line) => {
    const match = textOf(line).match(NOTE_LINE)

    if (!match) return [...blocks, { line }]

    const indent = match[1].length
    const previous = blocks.at(-1)

    if (previous && 'text' in previous && previous.indent === indent) {
      return [
        ...blocks.slice(0, -1),
        { indent, text: [...previous.text, match[2]] },
      ]
    }

    return [...blocks, { indent, text: [match[2]] }]
  }, [])
}

const renderBlock = (block: Block): Element =>
  'line' in block
    ? block.line
    : element('span', renderInline(block.text.join(' ')), {
        class: 'note',
        style: `--indent: ${block.indent}ch`,
      })

// Turns //> comments into notes shown inside the code block; other comments stay as they are
export const notesTransformer: ShikiTransformer = {
  name: 'notes',
  code(code) {
    code.children = groupLines(this.lines).flatMap((block, index) =>
      index === 0 ? [renderBlock(block)] : [text('\n'), renderBlock(block)],
    )
  },
}
