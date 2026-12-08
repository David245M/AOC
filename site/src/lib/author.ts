import packageJson from '../../../package.json'

// "Name <email> (url)": the site shows only the name, never the email
const name = packageJson.author.replace(/\s*[<(].*$/, '')

const repository = packageJson.repository.match(/^github:([^/]+)\/(.+)$/)

if (!repository) {
  throw new Error(
    'Set "repository": "github:<user>/<repo>" in package.json, the site links to it',
  )
}

const [, login, repo] = repository

// Whose solutions these are, from package.json
export const author = {
  name,
  login,
  profileUrl: `https://github.com/${login}`,
  avatarUrl: (size: number) => `https://github.com/${login}.png?size=${size}`,
  repositoryUrl: `https://github.com/${login}/${repo}`,
}
