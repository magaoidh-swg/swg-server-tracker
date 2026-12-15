# SWG Server Tracker

**Website: https://magaoidh-swg.github.io/swg-server-tracker/** · **Corrections: [open an issue](https://github.com/magaoidh-swg/swg-server-tracker/issues/new/choose)**

A plain list of Star Wars Galaxies private servers: what each one runs on, which client it
needs, how open its code is, and where to find it.

## Why this exists

There are too many servers to keep track of. In 2026 alone, new servers launched, old ones
went quiet, SWGEmu announced it was closing Finalizer, and several teams started shipping
their own 64-bit clients. Much of this new work is built with AI coding tools, which makes it
faster to start a server and harder to tell what each one actually is.

Most server pages describe themselves in marketing terms. What players and developers usually
want to know is simpler:

- Is it **Pre-CU, CU, NGE**, or a mix?
- Is it built on **SWGEmu Core3** or on the **NGE source** (SWG-Source)?
- Which **client** do I need, and is it the official one or a rebuilt one?
- Is the **source public**?
- Is it **live**, in development, or gone?

This repo answers those questions in one table, with links to each project's own site, wiki and
Discord, and a note on which claims we checked and how.

For a wider take on why the scene keeps fragmenting (teams rebuilding the same JTL, client and
planet work in private, and paying for it separately), read
[An open letter to the SWG community](https://www.reddit.com/r/swg/comments/1yhqrlo/an_open_letter_to_the_swg_community/)
on r/swg (December 2026). It argues for building in the open, building modules instead of
forks, and working toward one modern client. The
[r/swg wiki](https://www.reddit.com/r/swg/wiki/index/) keeps another list of servers.

## Server architectures

Three teams wrote clean-room emulators, rebuilding the server from scratch without SOE's code:

| Architecture | Team | Era | Language | Licence |
|---|---|---|---|---|
| [Core3](https://github.com/swgemu/Core3) | SWGEmu | Pre-CU (Publish 14.1) | C++ (engine3) and Lua | AGPL-3.0 |
| [MMOServer](https://github.com/swganh/mmoserver) | SWG:ANH | Pre-CU (Publish 14.1) | C++ and Lua | GPL-3.0 |
| [Holocore](https://github.com/ProjectSWGCore/Holocore) | ProjectSWG | CU (Publish 23/24) | Kotlin and Java | AGPL-3.0 |

Core3 and MMOServer were the two original Pre-CU emulators. Core3 became the base for most
Pre-CU servers. MMOServer went quiet around 2015 and was revived in 2025 as
[SWG Rebellion](https://swg-rebellion.com/). Holocore is the CU emulator behind ProjectSWG.
[CUEmu](https://cuemu.com/) also targets CU, but builds its CU emulation on top of Core3.

The fourth family is not an emulator. [SWG-Source](https://github.com/SWG-Source) is built from
SOE's leaked NGE server code, and most NGE servers come from it.

The network protocol splits these in two, and a client only works with one side:

| | Pre-CU / CU emulators | NGE-source servers |
|---|---|---|
| Era it starts from | Pre-CU or CU | NGE (the final live game) |
| Client | Official 14.1 client, or the rebuilt [swg-ninja client](https://gitlab.com/swgninja/swg-ninja-client) | SWG-Source client, or a server's own 64-bit build |
| Typical custom work | JTL, new planets, Jedi changes, QoL | CU or Pre-CU style combat and skills on NGE content, 64-bit clients |

## Servers and clients

Status was checked on the date below. Select a row on the
[website](https://magaoidh-swg.github.io/swg-server-tracker/) for a summary and the claims we
verified.

<!-- tables:start -->

### Core3 (SWGEmu team)

| Server | Era | Client | Summary | Status | Domain registered | Source | Links |
|---|---|---|---|---|---|---|---|
| **SWGEmu (Finalizer)** | Pre-CU | SOE 14.1 (32-bit) | The original Core3 emulator; services end 2026-12-31 | Closing | 2005-03-19 | 🟢 Public | [site](https://www.swgemu.com/) · [source](https://github.com/swgemu/Core3) · [news](https://massivelyop.com/2026/12/09/swgemu-finalizer-ends-development-for-financial-reasons-but-passes-the-pre-cu-torch-to-swg-new-foundations/) · [forums](https://www.swgemu.com/forums/) · [donate](https://www.swgemu.com/donate/) |
| **SWG New Foundations (SWGNFS)** | Pre-CU | Own upgraded 14.1 | SWGEmu successor: JTL, Kashyyyk, beyond 14.1 | In development | 2025-01-04 | 🔴 Closed | [site](https://www.swgnfs.com/) · [about](https://swgnfs.com/about) · [youtube](https://www.youtube.com/@SWGNFS) · [updates](https://swgnfs.com/updates) · [facebook](https://www.facebook.com/swgnfs) · [host](https://www.swgrealms.com/) |
| **SWG Reckoning** | Pre-CU | SOE 14.1 (32-bit) | Pre-CU with extra items, quests and features | Live | 2014-12-20 | 🟢 Public | [site](https://swgreckoning.com/) · [source](https://bitbucket.org/reck-dev-team/reckoning-core3) · [forums](https://swgreckoning.com/forums/) · [updates](https://swgreckoning.com/swg-community-updates-events/) · [faq](https://swgreckoning.com/faq/) · [connect](https://swgreckoning.com/connect/) · [donate](https://swgreckoning.com/donate/) |
| **SWG Genesis** | Pre-CU | SOE 14.1 (32-bit) | Pre-revamp Jedi, custom FRS, reworked dungeons | Dormant | 2024-09-27 | 🟢 Public | [site](https://swggenesis.com/) · [source](https://github.com/SWGGenesis/ServerRepo) · [discord](https://discord.gg/X3FyPUaKmE) · [register](http://register.swggenesis.com) · [launcherSource](https://github.com/SWGGenesis/swgLauncher) |
| **Shadow of Mandalore** | Pre-CU | SOE 14.1 (32-bit); 64-bit becoming required | Custom professions, combat, PvP and worlds | Live | 2026-08-18 | 🟢 Public | [site](https://vlusbountyhunters.github.io/) · [site2](https://shadowofmandalore.com/) · [source](https://github.com/VluDagoth/SWG-Shadow-of-Mandalore) · [discord](https://discord.com/invite/QHnMDWVKwp) · [patchNotes](https://vlusbountyhunters.github.io/updates.html) · [donate](https://shadowofmandalore.com/donate.php) |
| **SWG Uprising** | Pre-CU | SOE 14.1 (32-bit, patched); 64-bit preview | Modern Pre-CU with a third faction | Live | 2026-07-13 | 🔴 Closed | [site](https://swguprising.com/) · [discord](https://discord.gg/MP4BMmtmtV) · [patchNotes](https://swguprising.com/#patch-notes) · [skillPlanner](https://swguprising.com/#skill-planner) |
| **Outer Rim** | Pre-CU | SOE 14.1 (32-bit, patched); 64-bit open beta | Custom PvE and Jedi, full JTL; building Geonosis | Live | 2026-06-21 | 🔴 Closed | [site](https://outerrim.gg/portal/) · [discord](https://discord.gg/naQPHuKVa8) · [patchNotes](https://outerrim.gg/portal/patch-notes) · [roadmap](https://outerrim.gg/portal/roadmap) · [forums](https://outerrim.gg/portal/forums) |
| **Bellum Gero** | Pre-CU | SOE 14.1 (32-bit) + DXVK | Classic+: 10x XP, custom Jedi, QoL | Live | 2025-11-30 | 🔴 Closed | [site](http://bellumgero.net/) · [discord](https://discord.gg/jSsR2hQZGw) · [wiki](https://wiki.bellumgero.net/) · [patchNotes](https://www.bellumgero.net/patch-notes.html) · [events](https://www.bellumgero.net/events.html) · [donate](https://www.bellumgero.net/donations.html) |
| **Empire in Flames** | Pre-CU | SOE 14.1 (32-bit) | Heavily customised, Original Trilogy setting | Live | 2024-04-23 | 🔴 Closed | [site](https://www.empireinflames.net/) · [guides](https://www.empireinflames.net/?page_id=1830) · [faq](https://www.empireinflames.net/?p=1467) · [forums](https://empireinflames.net/community) · [startPlaying](https://www.empireinflames.net/?page_id=318) |
| **SWG: Rebirth** | Pre-CU | SOE 14.1 (32-bit); 64-bit optional | Classic Pre-CU with many new systems | Unknown | 2026-10-25 | 🔴 Closed | [site](https://jkursg.com/swgslauncher/) · [vote](https://nostalgic.gg/vote/2268) · [livemap](https://jkursg.com/swgslauncher/livemap/) |
| **SWG Lost Era** | Pre-CU | A pre-Publish 9 client | Pre-Publish 9, the earliest era | In development | 2026-07-13 | 🔴 Closed | [site](https://www.swglostera.com/) · [discord](https://discord.gg/2F5tuKgKgE) · [faq](https://www.swglostera.com/faq.php) · [jediBuilder](https://www.swglostera.com/builder.php) |
| **SWG Awakening** | Pre-CU | SOE 14.1 (32-bit, patched) | Long-running Pre-CU, 12 years in 2026 | Live | 2014-09-11 | 🟢 Public | [site](https://swgawakening.com/portal) · [discord](https://discord.gg/QxQSXwY) · [source](https://github.com/SWG-Awakening/Awakening-Core3) · [patchNotes](https://swgawakening.com/viewforum.php?f=31) · [forums](https://swgawakening.com/index.php) · [donate](https://swgawakening.com/donate) |
| **SWG Infinity** | Pre-CU | Pre-CU (32-bit) + DXVK | Pre-CU 14.1 with custom content | Live | 2017-06-25 | 🔴 Closed | [site](https://www.swginfinity.com/) · [discord](https://discord.gg/swginfinity) · [patchNotes](https://www.swginfinity.com/patchupdates) · [roadmap](https://www.swginfinity.com/about-infinity/roadmap) · [faq](https://www.swginfinity.com/faq) · [launcher](https://www.swginfinity.com/new-launcher) |
| **Stardust 3 - An Empire United** | Pre-CU | Not stated | Set in 14 BBY, own combat system | In development | 2018-05-29 | 🟢 Public | [site](https://stardust-swg.com/) · [source](https://github.com/levarrishawk/Stardust-3) · [discord](https://discord.gg/wCcBs2PWRA) · [updates](http://www.stardust-swg.com/updates) · [install](http://www.stardust-swg.com/play) |
| **SWG Sunfire** | Pre-CU | Pre-CU | Custom planets and assets | Beta | 2025-02-17 | 🔴 Closed | [site](https://swgsunfire.com/) · [discord](https://discord.gg/invite/Gt7ynGtuCR) · [patchNotes](https://swgsunfire.com/patch-notes) · [features](https://swgsunfire.com/features) |
| **SWG New Beginnings (SWGNB)** | Pre-CU | Own 64-bit (NGE code, 14.1 protocol) | Pre-CU with Hoth, Gungan zone, familiars, podracers | In development | 2025-10-17 | 🟡 Partial | [site](https://swgnb.com/) · [github](https://github.com/SWGNB) · [discord](https://discord.gg/VfsU5rYXaB) · [launcher](https://swgnb.com/download/launcher) · [holocron](https://scrape.icu/holocron/) · [devTools](https://swgnb.com/dev-tools/) |
| **CUEmu** | CU | SOE CU (32-bit) | Full CU as it was live (Publish 23) | Beta | 2014-11-12 | 🔴 Closed | [site](https://cuemu.com/) · [status](https://cuemu.com/status) · [gitlab](https://gitlab.com/CUEmu) · [discord](https://discord.com/invite/RJ6eEsW) · [listing](https://mmofolklorist.com/2022/07/the-complete-list-of-star-wars-galaxies-rogue-servers-2022/) · [bugs](https://cuemu.com/bugs) · [forums](https://cuemu.com/forums) · [guidelines](https://cuemu.com/guidelines) |

### MMOServer (ANH team)

| Server | Era | Client | Summary | Status | Domain registered | Source | Links |
|---|---|---|---|---|---|---|---|
| **SWG Rebellion (SWG:ANH revival)** | Pre-CU | Your own 14.1 install | Revives the SWG:ANH MMOServer, mostly AI-written | In development | 2025-01-27 | 🟢 Public | [site](https://swg-rebellion.com/) · [forum](https://swg-rebellion.com/forum/) · [source](https://github.com/swganh/mmoserver) · [reddit](https://www.reddit.com/r/swg/comments/1ykterr/reviving_swganh_a_precu_server_built_with_ai_help/) · [roadmap](https://github.com/swganh/mmoserver/blob/master/docs/ROADMAP.md) · [docs](https://github.com/swganh/mmoserver/tree/master/docs) · [wiki](https://github.com/swganh/mmoserver/wiki) |

### Holocore (ProjectSWG team)

| Server | Era | Client | Summary | Status | Domain registered | Source | Links |
|---|---|---|---|---|---|---|---|
| **ProjectSWG (Holocore)** | CU | CU (not stated) | Independent CU emulator; public server sunset 2025 | Offline | 2011-07-05 | 🟢 Public | [site](https://projectswg.com/) · [source](https://github.com/ProjectSWGCore/Holocore) · [discord](https://discord.gg/BWhBx4F) · [patchNotes](https://projectswg.com/updates/) · [features](https://projectswg.com/features/) |

### SWG-Source (built from SOE's leaked NGE code)

| Server | Era | Client | Summary | Status | Domain registered | Source | Links |
|---|---|---|---|---|---|---|---|
| **SWG Restoration III** | Hybrid | Own 64-bit NGE | NGE content with CU-style combat | Live | 2021-10-07 | 🔴 Closed | [site](https://swgr.org/) · [about](https://swgr.org/about/) · [wiki](https://swgr.org/wiki/) · [discord](https://swgr.org/discord) · [github](https://github.com/RestoSWG) · [linuxGuide](https://swgr.org/wiki/linux_install/) · [steamDeckGuide](https://swgr.org/wiki/steam_deck/) · [nonWindowsGuide](https://swgr.org/wiki/non_windows_install/) · [patchNotes](https://swgr.org/news?prefix=4) · [roadmap](https://swgr.org/roadmap/) · [play](https://swgr.org/play/) |
| **SWG Beyond** | NGE | Own NGE build (32-bit, D3D9) | Customised NGE: Hoth PvP, atmospheric flight, Vanguard | Live | 2019-02-17 | 🔴 Closed | [site](https://swgbeyond.com/) · [wiki](https://wiki.swgbeyond.com/) · [discord](https://discord.gg/ycuQZqA) · [linuxGuide](https://swgbeyond.com/threads/guide-to-getting-beyond-to-work-on-linux.1408) · [gettingStarted](https://wiki.swgbeyond.com/index.php/Getting_Started) |
| **SWG Evolve** | Hybrid | Own 64-bit NGE | NGE with CU-style combat, classless skills | Live | 2023-01-20 | 🟡 Partial | [site](https://swgevolve.com/) · [wiki](https://swgevolve.com/wiki) · [github](https://github.com/SWGEvolve) · [discord](https://discord.gg/P2XmhjS7ZM) · [patchNotes](https://swgevolve.com/forums/category/25/patch-notes) · [forums](https://swgevolve.com/forums/) |
| **SWG Legends** | NGE | Rebuilt NGE (64-bit) | Largest NGE server: Bespin, Cloud City, ranching | Live | 2016-01-10 | 🔴 Closed | [site](https://swglegends.com/) · [wiki](https://swglegends.com/wiki) · [github](https://github.com/SWGLegends) · [discord](https://discord.gg/swg-legends) · [patchNotes](https://swglegends.com/news) · [roadmap](https://swglegends.com/roadmap) |
| **SWG Secura (BMC Studios)** | Hybrid | Own 64-bit NGE | NGE content with the Pre-CU skill system | Live | 2022-05-08 | 🔴 Closed | [site](https://swgsecura.bmcstudios.org/) · [wiki](https://swgsecura-wiki.bmcstudios.org/) · [discord](https://discord.com/invite/VmdjBWQTNE) · [patchNotes](https://swgsecura-wiki.bmcstudios.org/books/server-updates) · [roadmap](https://swgsecura-wiki.bmcstudios.org/shelves/roadmap) |
| **SWG Plus (formerly Havelon)** | NGE | NGE client (not inspected) | Community-driven NGE | Dormant | ? | 🔴 Closed | [site](https://swgplus.com/) · [siteEu](https://swgplus.eu/) · [discord](https://discord.gg/nD57Y3Kk4t) |
| **SWG Remastered** | NGE | SWG-Source NGE (modified) | NGE with a custom ruleset, moving to 64-bit | Live | 2026-05-29 | 🔴 Closed | [site](https://swgremastered.com/) · [github](https://github.com/swgremastered) · [roadmap](https://swgremastered.com/roadmap/) · [news](https://swgremastered.com/news/) · [download](https://swgremastered.com/download/) |
| **SWG Old Flurry** | NGE | SWG-Source NGE (32-bit); 64-bit beta | SWG-Source NGE, ships SWG 2.0 64-bit | Beta | ? | 🟡 Partial | [github](https://github.com/edgewoodnm/SWG-Old-Flurry-64bit) · [launcher](https://github.com/edgewoodnm/SWG-Old-Flurry-Launcher) · [assets](https://github.com/edgewoodnm/SWG-Old-Flurry-Assets) · [patchNotes](https://github.com/edgewoodnm/SWG-Old-Flurry-Assets) · [releases](https://github.com/edgewoodnm/SWG-Old-Flurry-Launcher/releases) |

### Running costs and donations

What each server publishes. `?` means it doesn't say.

| Server | Running cost | Donation goal | Donated so far |
|---|---|---|---|
| SWGEmu (Finalizer) | ? | ? | [$628 (42%)](https://www.swgemu.com/forums/forum.php) |
| SWG New Foundations (SWGNFS) | ? | ? | ? |
| SWG Reckoning | [$202 / month](https://swgreckoning.com/donate/) | [$202](https://swgreckoning.com/donate/) | [$70 (35%)](https://swgreckoning.com/donate/) |
| SWG Genesis | ? | ? | ? |
| Shadow of Mandalore | ? | [£149.86 / month](https://shadowofmandalore.com/donate.php) | [£0 (0%) / month](https://shadowofmandalore.com/donate.php) |
| SWG Uprising | [$300 / month](https://swguprising.com/#support-us) | ? | ? |
| Outer Rim | ? | ? | ? |
| Bellum Gero | ? | ? | ? |
| Empire in Flames | ? | ? | ? |
| SWG: Rebirth | ? | ? | ? |
| SWG Lost Era | ? | ? | ? |
| SWG Awakening | [$320.65 / month](https://swgawakening.com/portal) | [$320 / month](https://swgawakening.com/donations-portal.php?donate_link=true) | [$214.16 (66.93%) / month](https://swgawakening.com/donations-portal.php?donate_link=true) |
| SWG Infinity | ? | [£520 / month](https://www.swginfinity.com/api/donations/summary) | [£70 (13%) / month](https://www.swginfinity.com/api/donations/summary) |
| Stardust 3 - An Empire United | ? | ? | ? |
| SWG Sunfire | ? | ? | ? |
| SWG New Beginnings (SWGNB) | ? | ? | ? |
| SWG Rebellion (SWG:ANH revival) | ? | ? | ? |
| CUEmu | ? | ? | ? |
| ProjectSWG (Holocore) | ? | [$300 / year](https://projectswg.com/) | [$90 (30%) / year](https://projectswg.com/) |
| SWG Restoration III | ? | [$2,500 / month](https://swgr.org/donate) | [37% / month](https://swgr.org/donate) |
| SWG Beyond | [$703.82 / month](https://swgbeyond.com/donate/) | [$703.82 / month](https://swgbeyond.com/donate/) | [$800 (114%) / month](https://swgbeyond.com/donate/) |
| SWG Evolve | ? | [$200 / month](https://swgevolve.com/donate/) | [$0 (0%) / month](https://swgevolve.com/api/donations) |
| SWG Legends | [$1,420 / month](https://swglegends.com/donate) | [$1,500 / month](https://swglegends.com/) | [$1,350 (90%) / month](https://swglegends.com/) |
| SWG Secura (BMC Studios) | ? | ? | ? |
| SWG Plus (formerly Havelon) | ? | ? | ? |
| SWG Remastered | ? | ? | ? |
| SWG Old Flurry | ? | ? | ? |
| **Total (USD per month)** | **$2,946 / month** | **$5,249 / month** | **$2,372 / month** |

Totals add only US-dollar amounts given per month or per year.

**Annual projection** (from published figures):

- Published running costs: **$35,358 a year** (5 servers)
- Published donation goals: **$62,986 a year** (6 servers in US dollars, plus £8,038 from 2 in pounds)
- Raised in 2026 so far: **$25,893** (the 2 servers that publish a yearly total)
- Rough scene-wide estimate: **~$94,692 a year** (all 14 live servers: published cost or goal where given, otherwise the median published cost of $321 a month; an estimate, not a measurement)

### Clients

| Client | Era | Build | Source | Used by |
|---|---|---|---|---|
| Official Pre-CU 14.1 client (SOE, 2005) | Pre-CU | 32-bit, D3D9 | 🔴 Closed | SWGEmu (Finalizer), SWG Reckoning, SWG Genesis, SWG Awakening, SWG Infinity, SWG Rebellion (SWG:ANH revival), SWG Uprising, Empire in Flames, Shadow of Mandalore, Bellum Gero, SWG: Rebirth, Outer Rim |
| Official CU client (SOE, Oct 2005) | CU | 32-bit, D3D9 | 🔴 Closed | CUEmu |
| [swg-ninja client](https://gitlab.com/swgninja/swg-ninja-client) | Pre-CU | 64-bit (and 32-bit), D3D9 with optional Vulkan via DXVK | 🟢 Public | Shadow of Mandalore |
| NFS 14.1 Upgraded | Pre-CU | Not stated | 🔴 Closed | SWG New Foundations (SWGNFS) |
| [SWG-Source client (client-tools)](https://github.com/SWG-Source/client-tools) | NGE | 32-bit (VS2013); x64 D3D9 build merged Nov 2026 | 🟢 Public | SWG Remastered, SWG Old Flurry, SWG Beyond |
| [SWG 2.0 64-bit (Malakai)](https://github.com/edgewoodnm/SWG-2.0-64-bit-Source) | NGE | 64-bit, native DX12 (fallback D3D9On12 / Vulkan) | 🟢 Public | SWG Old Flurry |
| Server-specific 64-bit NGE clients | NGE | 64-bit, varies (DX12, Vulkan) | 🔴 Closed | SWG Restoration III, SWG Evolve, SWG Secura (BMC Studios), SWG Legends, SWG Beyond |
| NGE client code on Pre-CU servers | Pre-CU | 64-bit, D3D12/Vulkan | 🔴 Closed | SWG New Beginnings (SWGNB), Outer Rim |

### Launchers

Checked on the installed launcher (2026-12-15). **Runtime support**: whether the makers of the runtime still release security fixes for that version, and when that ends or ended. **Native**: no bundled browser engine or virtual machine. **64-bit** is the launcher, not the game. Platforms: W Windows, M macOS, L Linux.

| Server | Launcher | Runtime | Runtime support | Self-contained | Native | 64-bit | Signed | Auto-updates | Platforms |
|---|---|---|---|:-:|:-:|:-:|:-:|:-:|---|
| Bellum Gero | Bellum Gero Launcher 1.0.7 | Electron 42.4.0 | ❌ Out of support: Ended Oct 2026 (Electron 42) | ✅ | ❌ | ✅ | ❌ | ✅ | W |
| CUEmu | CUEmu Launcher 1.0.16 | Electron 43.3.0 | ✅ In support: Until Jan 2027 (Electron 43) | ✅ | ❌ | ✅ | ❌ | ✅ | W L |
| Empire in Flames | EiF Launcher 0.1.0 | Electron 1.6.17 | ❌ Out of support: Ended 2018 (Electron 1.6) | ✅ | ❌ | ❌ | ❌ | ❌ | W |
| Outer Rim | Outer Rim Launcher 1.0.57 | Electron 44.5.1 | ✅ In support: Until Mar 2027 (Electron 44) | ✅ | ❌ | ✅ | ❌ | ✅ | W |
| ProjectSWG (Holocore) | ProjectSWG Launcher 2.1.2 | Java 18 (Azul Zulu 18.0.2, bundled) | ❌ Out of support: Ended Sep 2023 (Java 18, not a long-term release) | ✅ | ❌ | ✅ | ❌ | ❌ | W M L |
| Shadow of Mandalore | SWG SOM Launcher 2026.12.14.2 | .NET 8.0.31 (bundled) | ❌ Out of support: Ended 10 Nov 2026 (.NET 8) | ✅ | ❌ | ✅ | ❌ | ✅ | W |
| SWG Awakening | SWG Awakening Launcher 2.0.0 | Electron 40.10.6 | ❌ Out of support: Ended Jul 2026 (Electron 40) | ✅ | ❌ | ❌ | ❌ | ✅ | W |
| SWG Beyond | SWG Beyond 0.4.32 | Electron 4.1.3 | ❌ Out of support: Ended 2019 (Electron 4) | ✅ | ❌ | ✅ | ❌ | ✅ | W |
| SWG Evolve | SWG Evolve Launcher 0.7.2 | Tauri 2.11.5 + WebView2 | ✅ In support: Tauri 2 is maintained; no end date published | ✅ | ✅ | ✅ | ✅ | ✅ | W M L |
| SWG Genesis | Genesis Launcher 1.1.0 | Electron 2.0.18 | ❌ Out of support: Ended 2019 (Electron 2) | ✅ | ❌ | ❌ | ❌ | ❌ | W |
| SWG Infinity | Infinity Launcher 0.2.101 | Tauri 2.10.3 + WebView2 | ✅ In support: Tauri 2 is maintained; no end date published | ✅ | ✅ | ✅ | ✅ | ✅ | W |
| SWG Legends | SWG Legends Launcher 3.1 | Java 8u161 (bundled) | ❌ Out of support: Build from Jan 2018, never updated (Java 8 Premier Support ended Mar 2022) | ✅ | ❌ | ❌ | ❌ | ✅ | W |
| SWG New Beginnings (SWGNB) | SWG New Beginnings Launcher 2.8.23 | .NET 8.0.29 (bundled) | ❌ Out of support: Ended 10 Nov 2026 (.NET 8) | ✅ | ❌ | ✅ | ❌ | ✅ | W |
| SWG Old Flurry | OldFlurryLauncher 2.1.2 | .NET 8.0.31 (bundled) | ❌ Out of support: Ended 10 Nov 2026 (.NET 8) | ✅ | ❌ | ✅ | ❌ |  | W |
| SWG Plus (formerly Havelon) | SWG+ Launcher 1.1.8 | .NET 9.0 (system-wide) | ❌ Out of support: Ended 10 Nov 2026 (.NET 9) | ❌ (needs .NET 9 Desktop Runtime) | ❌ | ✅ | ❌ | ✅ | W |
| SWG Remastered | SWG Remastered Launcher 1.3.22 | Tauri 2.11.3 + WebView2 | ✅ In support: Tauri 2 is maintained; no end date published | ✅ | ✅ | ✅ | ❌ | ✅ | W M |
| SWG Restoration III | SWG Restoration Launcher 4.1.2 | Electron 44.9.3 | ✅ In support: Until Mar 2027 (Electron 44) | ✅ | ❌ | ✅ | ✅ | ✅ | W |
| SWG Secura (BMC Studios) | Secura SWGNGE Launcher 4.4.0 | Java 17 (you install it) | ✅ In support: Until Sep 2029 (Java 17 LTS, extended support) | ❌ (needs Java 17) | ❌ | ❌ | ❌ | ✅ | W |
| SWG Uprising | Uprising Launcher 0.7.46 | Electron 43.1.0 | ✅ In support: Until Jan 2027 (Electron 43) | ✅ | ❌ | ✅ | ❌ | ✅ | W |
| SWG: Rebirth | SWGLauncher 0.3.2 | .NET 8.0.32 (bundled) | ❌ Out of support: Ended 10 Nov 2026 (.NET 8) | ✅ | ❌ | ✅ | ❌ | ✅ | W |
| SWGEmu (Finalizer) | SWGEmu Launchpad 0.23 | Qt 5.1.1 (with Qt WebKit) | ❌ Out of support: Ended 2013 (Qt 5.1; all of Qt 5 ended May 2025) | ❌ (needs Visual C++ 2010 runtime) | ❌ | ❌ | ❌ | ✅ | W L |

_Generated from `data/servers.json` (checked 2026-12-15)._
<!-- tables:end -->

## Feature matrix

The [feature matrix](https://magaoidh-swg.github.io/swg-server-tracker/#matrix-h) compares 52
features across every server. It starts with **official content**: what SOE shipped in each era,
from the 32 Pre-CU professions, the Jedi village and Jump to Lightspeed, through the CU expansions
(Kashyyyk, Mustafar), to the NGE chapters and game updates (Beast Master, Collections, heroics,
battlefields, space GCW, atmospheric flight). A server is only expected to have the content of the
era it recreates; later content shows as *not this era* unless the server added it. Then come
content the server made itself, changes to core systems, rules, and client tech.

Each cell is **stock**, **custom**, **partial**, **missing**, **planned** or **not this era**, with
a short note and a link to where the server says so. Where a server says nothing, the matrix shows
what its base code has (stock SWGEmu Core3, the current MMOServer or Holocore code, or SOE's
final NGE code for SWG-Source servers),
marked as an assumption. A plain version is in [MATRIX.md](MATRIX.md). Feature definitions live in
[`data/features.json`](data/features.json).

## How we check

- **Public sources first.** Every fact links to where it comes from: the server's own site, wiki,
  patch notes or repo, or press coverage. Claims we couldn't confirm are marked *unverified*.
- **Client inspections.** For 17 servers we also looked at the client itself (December 2026).
  Each launcher came from the server's official site, and we never created an account or logged in.
  Where a launcher allowed it, we installed the game. Otherwise we read the launcher and its public
  patch file list. For each client we recorded:
  - whether it is 32- or 64-bit,
  - the network version string inside the exe, which shows whether it is a Pre-CU, CU or NGE client,
  - its archive layout and renderer DLLs,
  - its launcher technology,
  - whether the launcher downloads the whole game.

  Nothing was decrypted or extracted, and no credentials were recorded. The findings are in each
  server's detail row on the website, under "Client files inspected".
- **Neutral wording.** We describe what a project is and does, not how good it is.

## Our own work

[magaoidh-swg](https://github.com/magaoidh-swg) is not a public server. We self-host for a small
group and publish what we can:

- A customised **SWGEmu Core3** server (Pre-CU) with server-driven companions:
  [swgemu-Core3](https://github.com/magaoidh-swg/swgemu-Core3)
- A customised **SWG-Source NGE** server:
  [swgsource-main](https://github.com/magaoidh-swg/swgsource-main)
- **NGE client fixes**, such as a larger maximum camera zoom, on the 64-bit SWG 2.0 client
- An **AI dungeon master** that runs events on the server:
  [openclaw-swg](https://github.com/magaoidh-swg/openclaw-swg)

## Corrections and additions

Found something wrong, out of date or missing? **[Open an issue](https://github.com/magaoidh-swg/swg-server-tracker/issues/new/choose).**
There are forms for correcting an entry and for adding a server. Evidence makes it quick to
check: links to the server's own site, wiki, patch notes, repo or Discord announcement, and
screenshots. Every server on the [website](https://magaoidh-swg.github.io/swg-server-tracker/)
also has a "Report a correction" link that fills in the server name for you.

Only public facts go here: what a project says about itself, what its public repos show, and
what has been reported. No rumours, leaks, private addresses or account details.

### Editing the data yourself

Pull requests are welcome too. All data lives in [`data/servers.json`](data/servers.json),
[`data/features.json`](data/features.json) and [`data/launchers.json`](data/launchers.json).

1. Edit the data, linking to a public source for anything you add.
2. Run `bun scripts/build-readme.mjs` to refresh the README tables and MATRIX.md.
3. Open a pull request.

The site is built with [Astro](https://astro.build), React and [shadcn/ui](https://ui.shadcn.com), using
[Bun](https://bun.sh). To preview it locally: `bun install`, then `bun run dev` and open
http://localhost:4321/swg-server-tracker/. Pages live in `src/pages`, interactive parts in
`src/components`, and `bun run build` writes the static site to `dist/`.

## Disclaimer

Unofficial and community-maintained. Star Wars Galaxies is a trademark of its owners, and none
of the projects listed here are affiliated with them or with this repo.
