import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'

// Solutions and results live next to the site, whatever directory Astro runs from
const YEARS_DIR = fileURLToPath(new URL('../years', import.meta.url))

// The GitHub Pages workflow sets SITE_URL and BASE_PATH; locally the site lives at /
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  markdown: {
    shikiConfig: { theme: 'vitesse-dark' },
  },
  vite: {
    define: { __YEARS_DIR__: JSON.stringify(YEARS_DIR) },
  },
})
