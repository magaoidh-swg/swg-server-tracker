---
name: tracker-data
description: The data files behind the SWG Server Tracker - servers.json, features.json and launchers.json - their fields, the matrix values and how a cell is resolved (own value, not this era, base-code default), and how to add a server, a feature row or a launcher. Use before changing anything in data/.
---

# Tracker data

All content lives in `data/`. Pages never hard-code facts; change the JSON and rebuild.
After any change run `bun run check` (lint, typecheck, `check:data`, build).
Keep the files' formatting: two-space JSON, existing line endings, key order as in neighbours.

## data/servers.json

`{ updated, legend, servers[], clients[], clientLineage[] }`

- `updated`: the date the data was last checked (shown in the footer and on the home page).
- `legend`: definitions shown on the About page, keyed by `backend`, `era`, `status`, `source`.
  Adding a new value to one of those needs a matching label in `src/lib/site.ts` (`label`).
- A server:
  - `id` (kebab-case, also the URL `/servers/<id>/`), `name`, `tagline` (the short Summary
    column), `summary` (a paragraph).
  - `backend`: `core3` | `mmoserver` | `holocore` | `nge-source` | `unknown`.
  - `era`: `pre-cu` | `cu` | `nge` | `hybrid`. `status`: `live` | `beta` | `dev` | `closing` |
    `dormant` | `offline` | `unknown`. `source`: `public` | `partial` | `closed`.
  - `clientShort` (table) and `client` (full text). Keep both consistent with the client cards
    and with the Client-and-tech matrix rows.
  - `links`: `{ site, wiki, discord, source, github, gitlab, forums, donate, ... }`. Keys are
    camelCase; the label is derived (`linuxGuide` shows as "Linux guide").
  - `highlights[]`, `launched`, `claims[]` (`{ claim, verdict: confirmed|corrected|unverified, note }`),
    `inspected` (`{ date, method, findings[] }`, read-only client inspections).
  - `funding`: `cost`, `goal`, `raised` as `{ amount, currency, period: month|year|one-off,
    percent?, note?, src }`, plus `raisedTotal` and `asOf`. Totals only add USD per month or year.
  - `domain`: `{ name, registered, expires, src, via: RDAP|WHOIS, checked, note? }`.
  - `features`: the server's own matrix values, `{ <featureId>: { v, note?, src? } }`.
- `clients[]`: `{ id, name, era, arch, source, usedBy[] (server ids), summary, links? }`.
- `clientLineage[]`: `{ date, text, src }`, the dated history of the public NGE client code shown on the
  Clients page. Add an entry when a server publicly ships a new client line.
- The Client-and-tech rows `client-soe`, `client-tools` and `client-swg2` say which code a client comes from.
  The "2.0b, Compiled for Stella Bellum Testing" version string is in every client-tools build since 2016,
  so it proves a client-tools base and nothing more.

## data/features.json

`{ values, baselines, groups[] }`

- `values`: `stock`, `custom`, `partial`, `no`, `planned`, `na`, `unknown`, with their meaning.
- `baselines`: one per backend that has defaults (`core3`, `nge-source`, `mmoserver`,
  `holocore`), with the commit or release they describe and a `note` shown on assumed cells.
- `groups[]`: `{ id, name, yesno?, features[] }`. In `yesno` groups `stock`/`custom` show as ✓
  and `no` as ✕, because anything there is the server's own work.
- A feature row: `{ id, name, desc, introduced?, era?, onlyEra?, ngeRemoved?, base? }`.

### How a cell is resolved (`src/lib/matrix.js`, `resolveCell`)

1. The server's own value in `server.features[featureId]`, if any. This always wins.
2. `onlyEra` set and the server is another era: `na` ("Only applies to ... servers").
3. Era rules from `era`: a Pre-CU server shows CU and NGE rows as `na`; a CU server shows NGE
   rows as `na`; NGE and hybrid servers show `ngeRemoved` rows as `na`.
4. `base[server.backend]`: a faded, assumed value from the backend's baseline.
5. Otherwise `unknown` (blank).

So: to say what one server has, set its own value with a `src`. Change `base` only when the
backend's code itself changes, and cite the commit. Never set `no` because a page doesn't
mention something; leave it to the baseline or `unknown`.

## data/launchers.json

`{ note, launchers[] }`. A captured launcher:
`{ server, name, version, tech, family, selfContained, dependencies[], systemComponents[],
image | shots[{src, caption}], note, facts }`.
`family` sets the table order: `Qt (C++)`, `Tauri`, `.NET`, `Java`, `Kotlin (JVM)`, `Electron`.
`facts`: `runtime`, `runtimeReleased`, `runtimeSupported` (true/false), `support` (short dated
line, start with "Until <date>" or "Ended <date>" so the badge can show the date),
`runtimeSupportNote` (the remark shown in the badge tooltip), `arch`, `native`, `nativeNote`,
`signed`, `signer`, `autoUpdate`, `autoUpdateHow`, `platforms[]` (`windows`, `macos`, `linux`).
`uninstall` (optional, shown under Uninstalling on the Launchers page and on the server page):
`{ registered: true|false|null (listed in Windows' Apps with an uninstall entry), uninstaller:
true|false|null, silent (command, or null), removes[], leaves[] (what you must delete by hand),
note, checked, src }`. From a test on Windows; `src` links to the write-up of that test.

A server with no card yet: `{ server, status: no-launcher|not-public|unreachable|pending, reason }`.

Screenshots go in `public/assets/launchers/<server>.webp` (about 1280px wide, before or after
login, account and character names blurred) and are referenced as `assets/launchers/<server>.webp`.

## Adding a server

1. Add the server to `servers.json` with every required field and sources in `claims`/`links`.
2. Add a launcher entry (captured or with a `status` and `reason`).
3. Set its own matrix values only where it states something; let baselines cover the rest.
4. `bun run check`, then check `/`, `/servers/<id>/`, `/matrix/` and `/launchers/`.
