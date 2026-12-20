---
name: tracker-workflow
description: How work is done on the SWG Server Tracker - branches and commits, evidence rules for every fact, what must never be published, checking a change in the browser, and the definition of done. Use at the start of any task in this repository.
---

# Working on the SWG Server Tracker

The site is public and makes claims about other people's projects. Accuracy and fairness come
before speed. Setup and commands are in `AGENTS.md`.

## 1. Branch, then change

- Never commit straight to `main`; `main` deploys to the live site on every push.
- One branch per change: `fix/<thing>`, `data/<server>-<what>`, `feat/<thing>`.
- Commit or push only when the person you work for asks. Open a pull request for review.
- Commit messages: a short imperative subject ("Correct Legends 64-bit client date"), then a
  body that says why and names the evidence.

## 2. Evidence for every fact

- Every value you add or change needs a public source: the server's own site, wiki, forum,
  patch notes, Discord announcement, public repository, or the installed launcher and client
  files. Put the link in the `src` field next to the value (see `tracker-data`).
- Prefer the server's own words. A third-party directory or an old post is a lead, not a
  source: check it against the server's current pages before using it.
- Absence is not evidence. "Not mentioned on the site" is `unknown`, never `no`.
- Dates are absolute (2026-12-15), not "last month". Set `checked` or `asOf` to the day you
  checked.
- When a fact can't be confirmed, say so in the note ("not inspected: the launcher only
  downloads after login") rather than guessing.
- If you installed a launcher or client to check something, record that it was a read-only
  inspection, whether you logged in, and what version you looked at. A stale install is not the
  current state: check the server's announcements for anything newer before writing it down.
- Prefer public evidence. If inspection requires login, use a dedicated test account.
  Agents may create one where permitted. Record access privately and give the owner
  access securely. Ask for and receive explicit, scoped permission before using or
  changing the owner's account or characters. If access is unavailable, mark the
  fact unknown. Publish only redacted observations.

## 3. Never publish

- Credentials, tokens, API keys, account names, character names or email addresses. Blur them
  in screenshots. Nothing private to the account either (billing, mail, account settings).
- Private or LAN IP addresses, internal hostnames, docker-compose or config contents.
- Security weaknesses found in a server's launcher, client or infrastructure (exposed tokens,
  unsafe deserialisation, plain-HTTP downloads, renderer settings). Report those privately to
  the server's team instead. Runtime support status is fine to publish: it comes from the
  runtime maker's public policy.
- Rumours, leaks, or claims about people.
- Keep private links, account records and unredacted captures out of commits, issues and PRs.

## 4. Check it in the browser

Run `bun run dev` (or `bun run build` then `bun run preview`) and open the pages you touched at
http://localhost:4321/swg-server-tracker/. Check:

- The pages you changed render, with no console errors.
- The server table, the server's own page (`/servers/<id>/`) and the matrix agree with each
  other. The same fact is often shown in all three.
- Narrow widths (about 390px) have no sideways page scroll; wide tables scroll inside their box.
- Dark and light themes both read well (toggle in the header).

## 5. Definition of done

- [ ] Every new or changed fact has a source link and a checked date.
- [ ] `bun run check` passes (the git hooks run most of it).
- [ ] Checked in the browser as in section 4.
- [ ] Nothing from section 3 is in the diff (also look at screenshots).
- [ ] Committed on a branch, with a pull request describing what changed and the evidence.
