# Advent of Code

[Advent of Code](https://adventofcode.com) solutions in plain JavaScript, plus a small CLI that scaffolds a day, downloads its input, and runs or debugs the solution. A static site, `december.log`, shows the results of every year and the code of each solution.

## Requirements

- Node.js 24 (pinned for [Volta](https://volta.sh) in `package.json`; the site needs at least 22.23)
- Yarn 1
- An adventofcode.com account

## Setup

```sh
yarn install
cp .env.example .env
```

Fill in `.env`:

| Variable         | What to put there                                                                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AOC_SESSION`    | The `session` cookie of adventofcode.com. Log in, open DevTools → Application → Cookies → `https://adventofcode.com`, and copy the value of `session`. |
| `AOC_USER_AGENT` | Who is making the requests, for example `github.com/<user>/<repo> by <email>`. The AoC author asks automated tools to identify themselves.             |

`.env` is gitignored. Never commit the session cookie: it gives access to your account.

## Daily workflow

```sh
# 1. Create the day folder from the template
yarn new -y 2026 -d 9

# 2. Paste the example from the puzzle text into years/2026/day9/input-test.txt

# 3. Solve against the example; the solution re-runs on every save
yarn dev -y 2026 -d 9 -t

# 4. Run against your real input (downloaded on the first run)
yarn start -y 2026 -d 9
```

## Commands

| Command                               | What it does                                                                                                     |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `yarn new -y <year> -d <day>`         | Creates `years/<year>/day<day>/` with `index.js` and an empty `input-test.txt`. Fails if the day already exists. |
| `yarn start <options>`                | Runs a solution once. On the real input, prints how long each part took.                                         |
| `yarn dev <options>`                  | Same as `start`, but re-runs whenever `utils.js` or a file under `years/` changes.                               |
| `yarn bench -y <year>`                | Runs every day of the year on the real input and prints a table of times per part.                               |
| `yarn results [-y <year> [-d <day>]]` | Saves titles, stars and times for the [site](#site). The deploy runs it for you.                                 |
| `yarn site:dev`                       | Serves the site with live reload at `http://localhost:4321`.                                                     |
| `yarn site:build`                     | Builds the site into `site/dist`.                                                                                |
| `yarn site:check`                     | Type-checks the site.                                                                                            |
| `yarn lint`                           | Lints with [oxlint](https://oxc.rs/docs/guide/usage/linter).                                                     |
| `yarn format`                         | Formats with [Biome](https://biomejs.dev).                                                                       |
| `yarn format:check`                   | Reports files that are not formatted, without changing them.                                                     |

Options of `start` and `dev`:

| Option                    | Meaning                                                            |
| ------------------------- | ------------------------------------------------------------------ |
| `-y, --year <year>`       | Year of the puzzle.                                                |
| `-d, --day <day>`         | Day of the puzzle.                                                 |
| `--dir <path>`            | Day folder or any file inside it, instead of `--year` and `--day`. |
| `-p, --part <1\|2\|both>` | Which part to run. Default: `both`.                                |
| `-t, --test`              | Use `input-test.txt` instead of `input.txt`.                       |

```sh
yarn start -y 2024 -d 1 -p 2             # part 2 on the real input
yarn start --dir years/2024/day1 -t      # both parts on the example
```

### Benchmark

```text
$ yarn bench -y 2026
Year 2026, real input

Day         Part 1      Part 2
1           2.55 ms     2.21 ms
2           0.12 ms     0.15 ms
3           1.15 ms     1.78 s
...

Total: 1.85 s
```

- Days run one after another, so one slow solution makes the whole run slow.
- Output that solutions print with `console.log` is hidden while they run.
- A part that throws shows as `failed`, and its error is listed under the table.
- Days without an `input.txt` download it first, as `yarn start` does.

## Writing a solution

Each day is a folder with an `index.js` that exports two functions:

```js
function formatInput(input) {
  return input.split('\n').map((row) => row.split(''))
}

export function part1(input) {
  const grid = formatInput(input)
  // ...
  return answer
}

export function part2(input) {
  // ...
}
```

- `input` is the raw file content as a string, without a trailing newline.
- Whatever the function returns is printed.
- A day folder can hold extra modules, for example `years/2026/day5/buttons.js`.
- [`lodash-es`](https://lodash.com/docs) is installed. Shared helpers live in [`utils.js`](utils.js):

| Helper                             | What it does                                                                  |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| `stringReverse(str)`               | Reverses a string.                                                            |
| `transpose(matrix)`                | Swaps rows and columns.                                                       |
| `rotate(matrix)`                   | Rotates a matrix 90° clockwise.                                               |
| `isInMatrix(matrix, [y, x])`       | Checks that a point is inside the matrix.                                     |
| `multiply(list)`                   | Multiplies all numbers in a list.                                             |
| `isAllEqual(list)`                 | Checks that all items are deeply equal.                                       |
| `permute(list, size, allowRepeat)` | All ordered selections of `size` items; with `allowRepeat`, items may repeat. |

## Inputs

**Your input** (`input.txt`) is downloaded from `https://adventofcode.com/<year>/day/<day>/input` the first time you run a day without `--test`. It is saved next to the solution, and later runs read the file instead of the network. The file is gitignored: the AoC author [asks not to publish inputs](https://adventofcode.com/about#faq_copying).

To download an input again, delete or empty its `input.txt`.

**The example** (`input-test.txt`) is not downloaded. Copy it from the puzzle text.

If the download fails, the error says why:

| Error                               | Fix                                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| `AOC_SESSION is not set`            | Create `.env` from `.env.example` and add the cookie.                                |
| `HTTP 500 … invalid or has expired` | Copy the `session` cookie from the browser again.                                    |
| `HTTP 404`                          | The puzzle has not unlocked yet. Puzzles unlock at midnight US Eastern Time (UTC−5). |

## Site

`december.log` is a static site built with [Astro](https://astro.build) from the repository and hosted on GitHub Pages. It has three kinds of pages:

- **Home**: who solved the puzzles, every year with its stars, and an ASCII tree that lights up as stars are collected.
- **Year**: a table of the days with puzzle titles, stars and the time of each part. Each day opens its solution.
- **Day**: the write-up, if there is one, the code of every module of the day, and a link to the puzzle.

### Author

The site introduces the author from two fields of `package.json`:

- `author`: the name to show. An email in it, as in `Name <email>`, is never published.
- `repository`: `github:<user>/<repo>`. It gives the GitHub profile, the avatar and the link to the source.

If you use this repository as a template, change both.

### Updating the results

Every deploy updates the titles, stars and times itself: you only push the solution. The data is kept in `years/<year>/results.json`, which is not committed.

For each day, `yarn results`:

- reads the puzzle title and your stars from the puzzle page on adventofcode.com, unless the day already has both stars;
- times the solved parts on your input, but only when the code of the solution or your stars changed since it was last timed.

A part counts as solved once AoC gave you its star. Unsolved parts are never run, as their code may be a stub or may not stop; the site shows `—` for them.

The code counts as changed when its fingerprint differs: a hash of `index.js` and every local module it imports, such as other files of the day or `utils.js`. A change in `utils.js` therefore times again the days that import it, and only them. Package updates do not count.

The deploy starts from the results the site already publishes at `<site>/<year>/results.json`, so a failed or skipped deploy never loses a change: the next one finds the old fingerprint and times the day. When nothing is published yet, as on the first deploy, every day is timed; the slowest solutions make that run take several minutes. Times are measured on the GitHub runner, so all days are compared on the same machine.

A day that cannot be timed, for example because its input could not be downloaded, keeps its previous time, gets a warning on the workflow run, and is tried again on the next deploy. A solved part whose committed code throws shows as `failed` until its code changes; the warning on the run gives the error. Timing runs the committed code, so commit every file of a fix.

Run it locally to preview the site with fresh data:

```sh
yarn results                 # every year, changed solutions only
yarn results -y 2026 -d 9    # one day
yarn results -y 2026 --force # time every day of the year, changed or not
```

AoC is requested at most once a second.

### Writing up a solution

Add `years/<year>/day<day>/README.md`. The day page shows it above the code as `$ cat README.md`, and GitHub shows it when you open the folder. Other Markdown files of the day are not published.

Formulas in LaTeX work in it: `$O(n \log n)$` inline and `$$ … $$` on a line of their own. They are rendered with [KaTeX](https://katex.org) when the site is built, and GitHub renders them too. A formula with an error shows in red, with the message in its tooltip.

### Deploying

1. In the repository on GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**. This is needed once.
2. Add the secrets the deploy uses to download inputs and read your stars, once:

   ```sh
   gh secret set AOC_SESSION      # paste the session cookie
   gh secret set AOC_USER_AGENT   # e.g. github.com/<user>/<repo> by <your email>
   ```

   Secrets are not shown in the logs. The session cookie expires about once a month; set it again when the workflow warns that it is invalid. Inputs downloaded on GitHub stay on the runner and are not published.

3. Push to `main`. The [`Site` workflow](.github/workflows/site.yml) builds the site and deploys it to `https://<user>.github.io/<repo>/`.

The workflow runs only when the site, the solutions or the dependencies change. To deploy by hand, run it from the **Actions** tab.

The site borrows the mood of December puzzles: a terminal window, monospace text, ASCII art and snow. It does not copy the look of Advent of Code: the AoC author [asks websites not to](https://adventofcode.com/about#faq_copying).

## Debugging in VS Code

The repository ships two launch configurations in [`.vscode/launch.json`](.vscode/launch.json). Set breakpoints in a solution and press <kbd>F5</kbd>:

- **AoC: current day** debugs the day of the file open in the editor. Open any file in `years/<year>/day<day>/`, start debugging, and choose the part and the input.
- **AoC: pick day** asks for the year and the day. Use it when the open file is outside a day folder. Its default year is set in `launch.json`.

## Code style

- [Biome](https://biomejs.dev) formats the code: single quotes, no semicolons, 2-space indentation. See [`biome.json`](biome.json).
- [oxlint](https://oxc.rs/docs/guide/usage/linter) checks it: correctness rules and undefined variables are errors. See [`.oxlintrc.json`](.oxlintrc.json).

VS Code suggests the Biome and Oxc extensions when you open the project. With them installed, files are formatted on save and lint errors show in the editor.

## Project structure

```text
commands/
  create.js            scaffolds a day (yarn new)
  solve.js             runs a day (yarn start, yarn dev)
  bench.js             times every day of a year (yarn bench)
  results.js           saves data for the site (yarn results)
  fingerprint.js       tells whether the code of a solution changed
  puzzle.js            reads the title and the stars of a puzzle
  input.js             finds and downloads inputs
  aoc.js               requests to adventofcode.com
  measure.js           times a function
  years.js             year and day folders
years/<year>/
  results.json         titles, stars and times for the site (not committed)
  day<day>/
    index.js           the solution: part1 and part2
    README.md          optional write-up for the site
    input-test.txt     the example from the puzzle text
    input.txt          your input (downloaded, gitignored)
site/                  the Astro site
  src/pages/           home, year and day pages
  src/components/      tree, snow, stars and other pieces
utils.js               shared helpers
.env.example           template for .env
```
