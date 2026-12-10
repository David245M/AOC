import { fileURLToPath } from 'node:url'
import { satteri } from '@astrojs/markdown-satteri'
import { defineConfig } from 'astro/config'
import { hastKatex } from './src/hast/katex'

// Solutions and results live next to the site, whatever directory Astro runs from
const YEARS_DIR = fileURLToPath(new URL('../years', import.meta.url))

// The dev server watches only the site folder; the pages also read solutions, results
// and write-ups from years/, so that folder is watched too and any change reloads the page
const watchYears = {
  name: 'watch-years',
  configureServer(server) {
    const reload = () =>
      server.environments.client.hot.send({ type: 'full-reload' })

    server.watcher.add(YEARS_DIR)
    for (const event of ['add', 'change', 'unlink']) {
      server.watcher.on(event, (file) => {
        if (file.startsWith(YEARS_DIR)) reload()
      })
    }
  },
}

// The GitHub Pages workflow sets SITE_URL and BASE_PATH; locally the site lives at /
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  markdown: {
    // LaTeX in write-ups: $inline$ and $$display$$
    processor: satteri({ features: { math: true }, hastPlugins: [hastKatex] }),
    shikiConfig: { theme: 'vitesse-dark' },
  },
  vite: {
    define: { __YEARS_DIR__: JSON.stringify(YEARS_DIR) },
    plugins: [watchYears],
  },
})
