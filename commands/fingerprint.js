import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
// The relative specifier of `import … from './a.js'`, `import './a.js'` and `import('./a.js')`
const LOCAL_IMPORT = /\b(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g

// The code of a module and of every local module it imports, directly or not
function readModules(file, modules = new Map()) {
  if (modules.has(file)) return modules

  const code = fs.readFileSync(file, 'utf8')

  modules.set(file, code)

  for (const [, specifier] of code.matchAll(LOCAL_IMPORT)) {
    const imported = path.resolve(path.dirname(file), specifier)

    // A commented-out import may point to a file that is gone
    if (fs.existsSync(imported)) readModules(imported, modules)
  }

  return modules
}

// Changes whenever the code a solution runs changes: the modules of its day and
// the local ones they import, such as utils.js. Packages are not included.
export function fingerprint(entry) {
  const hash = createHash('sha256')
  const modules = [...readModules(entry)].sort(([a], [b]) => a.localeCompare(b))

  for (const [file, code] of modules) {
    const name = path.relative(ROOT, file).replaceAll(path.sep, '/')

    hash.update(`${name}\0${code}\0`)
  }

  return hash.digest('hex').slice(0, 16)
}
