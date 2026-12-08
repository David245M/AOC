# Advent of Code

[Advent of Code](https://adventofcode.com) solutions in plain JavaScript, plus a small CLI that scaffolds a day, downloads its input, and runs or debugs the solution.

## Requirements

- Node.js 22 or newer (the version is pinned for [Volta](https://volta.sh) in `package.json`)
- Yarn 1
- An adventofcode.com account

## Setup

```sh
yarn install
cp .env.example .env
```

Fill in `.env`:

| Variable | What to put there |
| --- | --- |
| `AOC_SESSION` | The `session` cookie of adventofcode.com. Log in, open DevTools → Application → Cookies → `https://adventofcode.com`, and copy the value of `session`. |
| `AOC_USER_AGENT` | Who is making the requests, for example `github.com/<user>/<repo> by <email>`. The AoC author asks automated tools to identify themselves. |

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

| Command | What it does |
| --- | --- |
| `yarn new -y <year> -d <day>` | Creates `years/<year>/day<day>/` with `index.js` and an empty `input-test.txt`. Fails if the day already exists. |
| `yarn start <options>` | Runs a solution once. On the real input, prints how long each part took. |
| `yarn dev <options>` | Same as `start`, but re-runs whenever `utils.js` or a file under `years/` changes. |
| `yarn bench -y <year>` | Runs every day of the year on the real input and prints a table of times per part. |
| `yarn lint` | Lints with [oxlint](https://oxc.rs/docs/guide/usage/linter). |
| `yarn format` | Formats with [Biome](https://biomejs.dev). |
| `yarn format:check` | Reports files that are not formatted, without changing them. |

Options of `start` and `dev`:

| Option | Meaning |
| --- | --- |
| `-y, --year <year>` | Year of the puzzle. |
| `-d, --day <day>` | Day of the puzzle. |
| `--dir <path>` | Day folder or any file inside it, instead of `--year` and `--day`. |
| `-p, --part <1\|2\|both>` | Which part to run. Default: `both`. |
| `-t, --test` | Use `input-test.txt` instead of `input.txt`. |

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

| Helper | What it does |
| --- | --- |
| `stringReverse(str)` | Reverses a string. |
| `transpose(matrix)` | Swaps rows and columns. |
| `rotate(matrix)` | Rotates a matrix 90° clockwise. |
| `isInMatrix(matrix, [y, x])` | Checks that a point is inside the matrix. |
| `multiply(list)` | Multiplies all numbers in a list. |
| `isAllEqual(list)` | Checks that all items are deeply equal. |
| `permute(list, size, allowRepeat)` | All ordered selections of `size` items; with `allowRepeat`, items may repeat. |

## Inputs

**Your input** (`input.txt`) is downloaded from `https://adventofcode.com/<year>/day/<day>/input` the first time you run a day without `--test`. It is saved next to the solution, and later runs read the file instead of the network. The file is gitignored: the AoC author [asks not to publish inputs](https://adventofcode.com/about#faq_copying).

To download an input again, delete or empty its `input.txt`.

**The example** (`input-test.txt`) is not downloaded. Copy it from the puzzle text.

If the download fails, the error says why:

| Error | Fix |
| --- | --- |
| `AOC_SESSION is not set` | Create `.env` from `.env.example` and add the cookie. |
| `HTTP 500 … invalid or has expired` | Copy the `session` cookie from the browser again. |
| `HTTP 404` | The puzzle has not unlocked yet. Puzzles unlock at midnight US Eastern Time (UTC−5). |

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
  input.js             finds and downloads inputs
  measure.js           times a function
years/<year>/day<day>/
  index.js             the solution: part1 and part2
  input-test.txt       the example from the puzzle text
  input.txt            your input (downloaded, gitignored)
utils.js               shared helpers
.env.example           template for .env
```
