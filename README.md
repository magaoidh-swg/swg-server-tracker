# SWG Server Tracker

A sourced comparison of Star Wars Galaxies private servers: what each runs on, which client it
needs, how open its code is, and how its launcher behaves.

**The data lives on the website: https://magaoidh-swg.github.io/swg-server-tracker/**

This README only covers running and contributing to the site.

## Report a correction

Spotted something wrong, out of date or missing?
[Open an issue](https://github.com/magaoidh-swg/swg-server-tracker/issues/new/choose) using the
correction or new-server form. Links to the server's own pages, repos or announcements, plus
screenshots, make it quick to check. Every server page on the site has a "Report a correction"
link too.

## Run it locally

You need [Bun](https://bun.sh) 1.3 or later and Git. Node and npm aren't needed.

```sh
git clone https://github.com/magaoidh-swg/swg-server-tracker.git
cd swg-server-tracker
bun install        # also installs the git hooks
bun run dev        # http://localhost:4321/swg-server-tracker/
```

The site is served under `/swg-server-tracker/`, as on GitHub Pages, so the bare
`localhost:4321/` shows a 404.

## Contribute

1. Branch from `main`. Pushing to `main` deploys the live site.
2. Change the data in [`data/`](data/). Every fact comes from there and needs a public
   source in its `src` field. The field reference is in
   [`.agents/skills/tracker-data`](.agents/skills/tracker-data/SKILL.md), and the evidence and
   privacy rules are in [`.agents/skills/tracker-workflow`](.agents/skills/tracker-workflow/SKILL.md).
3. Check the pages you touched in `bun run dev`, in light and dark themes and at phone width.
4. Open a pull request. CI runs the same checks as below.

| Command | What it does |
|---|---|
| `bun run dev` | Dev server with hot reload |
| `bun run build` / `bun run preview` | Build the static site into `dist/` and serve it |
| `bun run lint` | Biome lint (`bun run lint:fix` applies the safe fixes) |
| `bun run typecheck` | TypeScript check of `.ts`, `.tsx` and `.astro` files |
| `bun run check:data` | Validate `data/*.json`: ids, labels, dates, screenshots, sources |
| `bun run check` | All of the above, as CI runs them |

Git hooks ([lefthook](https://lefthook.dev), set up by `bun install`): before each commit, lint
the staged files, typecheck, and validate the data if `data/` changed; before each push, build.
To skip them once, run `LEFTHOOK=0 git commit ...`.

Code layout and deployment notes for contributors and coding agents are in
[AGENTS.md](AGENTS.md).

## Disclaimer

Unofficial and community-maintained. Star Wars Galaxies is a trademark of its owners, and none
of the projects listed are affiliated with them or with this repository.
