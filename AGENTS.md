# SWG Server Tracker: guide for agents and contributors

A static website comparing Star Wars Galaxies private servers, published on GitHub Pages at
https://magaoidh-swg.github.io/swg-server-tracker/. Built with [Astro](https://astro.build),
React and [shadcn/ui](https://ui.shadcn.com) (Radix, Tailwind CSS 4), using [Bun](https://bun.sh).

How to work on it (branches, evidence, what may be published) is in the skills under
`.agents/skills/`. Start with `tracker-workflow`. To change any data, also read `tracker-data`.

## Requirements

- **Bun 1.3 or later.** Bun installs, runs and builds everything. Node and npm are not needed
  and should not be used: there is no `package-lock.json`, only `bun.lock`.
  Install from https://bun.sh (Windows: `powershell -c "irm bun.sh/install.ps1 | iex"`).
- Git. On Windows, keep `core.autocrlf=false` so line endings stay as committed.

## Clone, install, run

```sh
git clone https://github.com/magaoidh-swg/swg-server-tracker.git
cd swg-server-tracker
bun install                 # installs from bun.lock
bun run dev                 # dev server with hot reload
```

Open http://localhost:4321/swg-server-tracker/. The site is served under the
`/swg-server-tracker` base path, as on GitHub Pages, so `http://localhost:4321/` alone shows a 404.

## Build and check

```sh
bun run build               # static site into dist/
bun run preview             # serve dist/ at http://localhost:4321/swg-server-tracker/
bun run lint                # Biome lint; bun run lint:fix applies safe fixes
bun run typecheck           # astro sync + tsc (TypeScript 7.1 with the Astro content mapper)
bun run check:data          # scripts/check-data.mjs: ids, labels, dates, screenshots, sources
bun run check               # all four, as CI (.github/workflows/ci.yml) runs them
```

`bun install` installs lefthook git hooks (`lefthook.yml`): pre-commit lints staged files,
typechecks and validates `data/` when it changed; pre-push builds. Don't bypass them to commit
failing work. Biome's formatter is off: keep the formatting of the code around you.

The README is about running and contributing only; never put data or counts in it. Facts belong
in `data/` and are shown by the site.

## Layout

```
data/                 The single source of truth. Every fact on the site comes from here.
  servers.json        Servers, label definitions (legend) and client cards
  features.json       Feature matrix: values, baselines per backend, groups and rows
  launchers.json      Launchers: screenshots, checked facts and uninstall results
src/
  pages/              One file per route: index (servers), matrix, launchers, clients,
                      costs, about, servers/[id] (one page per server, from getStaticPaths)
  layouts/Base.astro  Header, nav, theme toggle, footer
  components/         React islands (ServerTable, FeatureMatrix, Launchers) and tags.tsx
  components/ui/      shadcn components. Add more with: bunx --bun shadcn@latest add <name>
  lib/site.ts         Loads the JSON, labels, URL helper (url() adds the base path)
  lib/matrix.js       resolveCell(): what a matrix cell shows
  lib/money.js        Money formatting and the cost projection
  styles/global.css   Tailwind, shadcn theme tokens, tracker status and matrix mark colours
public/assets/        Images: memes and launchers/<server>.webp screenshots
scripts/check-data.mjs     Data validation run by the hooks and CI
```

Pages are static HTML. Only the parts that need interaction are hydrated, with
`client:load` or `client:visible`. Keep new static content in `.astro` files or in React
components rendered without a `client:` directive.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds with Bun and publishes
`dist/` to GitHub Pages. The repository's Pages source must be set to **GitHub Actions**.
Never commit `dist/`.

## shadcn MCP server

`.mcp.json` registers the shadcn MCP server (`bunx --bun shadcn@latest mcp`), so an agent can
browse and add registry components. It was created with
`bunx --bun shadcn@latest mcp init --client claude`.
