const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

// A link inside the site, with the GitHub Pages base path: href(2026, 8) -> /AOC/2026/8/
export const href = (...segments: (string | number)[]) =>
  `${[BASE, ...segments].join('/')}/`
