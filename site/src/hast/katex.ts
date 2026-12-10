import katex from 'katex'
import type { HastPluginDefinition } from 'satteri'

// With `features.math`, Sätteri turns $…$ into <code class="math-inline"> and
// $$…$$ into <pre><code class="math-display">. This renders both at build time,
// so a page needs only the KaTeX stylesheet. A formula with an error is shown
// in red with the message in its tooltip instead of failing the build.
export const hastKatex: HastPluginDefinition = {
  name: 'katex',
  element: {
    filter: ['code'],
    visit(node, ctx) {
      const { className } = node.properties
      const classes = Array.isArray(className) ? className : []
      const isDisplay = classes.includes('math-display')

      if (!isDisplay && !classes.includes('math-inline')) return

      const html = katex.renderToString(ctx.textContent(node), {
        displayMode: isDisplay,
        throwOnError: false,
      })

      ctx.replaceNode(isDisplay ? ctx.parent(node) : node, {
        type: 'raw',
        value: html,
      })
    },
  },
}
