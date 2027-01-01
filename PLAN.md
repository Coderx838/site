# Coderx Portfolio V1 — Master Plan

> Started: **2026-09-27** · Resumed: **2027-01-01**
> Owner: **Coderx** (`@Coderx838`) · 16 · India (IST) · Coding addict, anime, music, Hack Club
> Discord User ID: `1389976289921990728`
> Rule #1 (from `agent.md`): **Follow all UI/UX instructions at any cost. No generic portfolio slop.**

---

## 1. Scraped References & Local Archive

All reference source code and Hack Club sticker assets have been pulled into `references/` in this workspace:

| Folder | Source | Size | What's Inside / Worth Studying |
| --- | --- | --- | --- |
| `references/hackclub-site/` | `github.com/hackclub/site` (v4, `--depth 1`) | ~28.6 MB | Next.js 16 + Tailwind v4 + Bun. `components/landing/hero.tsx` (draggable stickers with lift/tilt), `components/landing/stickers.tsx` (airmail envelope with fly-in stickers on hover), `app/globals.css` (light/dark tokens, reduced-motion, non-scaling wave SVGs), **11** `hero_sticker*.webp` in `public/assets/`, `Phantom Sans` & `Zarathustra` fonts. |
| `references/hackclub-stickers/` | `github.com/hackclub/stickers-v3` (`--depth 1`) | ~21.7 MB | **180** Hack Club stickers (`.webp`) + `stickers/manifest.json` (names, artists, events), **19** Orpheus doodles in `doodles/` (MIT, from `hackclub/dinosaurs`), WebGL page-curl sticker peel shader (`peel.js` + `shaders.js`), draggable die-cut hero letters, chunky 3D key-cap buttons (`style.css`), stipple dot-grid paper background with drifting clouds, animated envelope flap/stamp mailer, interactive `404.js`! |
| `references/itsketangupta/` | `github.com/itsketangupta/Porfulio` (source of `itsketangupta.vercel.app`) | ~42.0 MB | Plain HTML/CSS/JS. Tilted header, spinning Spotify playlist disc widget, hover-expanding folder with stacked items, **live sticky-note clock** (`Doto` font), draggable corkboard project canvas (`#canvas`), GitHub repo viewer panel, 43 SVG/PNG/WebP hand-drawn assets in `Assests/`. |
| `references/fusering/` | `github.com/hackclub/fusering` (`--depth 1`) | ~162.7 MB | V1 Astro source (`src/`, `Phantom Sans`, Cadillac pink & Horizon blue palette). Note: contains ~150 MB of community `.stl` files in `projects/`. |
| `references/fusering-live/` | Live `https://fusering.hackclub.com/` | ~0.1 MB | Scraped V2 HTML (`index.html`) + compiled CSS (`card.css`). Warm cream paper (`#f1e5cf`), charcoal ink (`#292929`), pastel tactile cards (`#a9c6d8`, `#ce8da0`, `#b85a33`, `#acd9a1`), thick `4px` borders, hard offset shadow `6px 6px 0px #00000040`, `Baloo 2` + `Plus Jakarta Sans` + `Space Mono`. |
| `references/hackclub-webring/` | `github.com/hackclub/webring` (`--depth 1`) | ~0.9 MB | Official Hack Club webring embed code and `members.json` PR format (for when you add the wheel later). |

> **Asset & Licensing Notes**
> - **Fonts**: Skip `references/hackclub-stickers/fonts/wm.woff2` (Working Man Sans, commercial/non-reusable) and use free equivalents with the same chunky display feel (e.g. `Baloo 2`, `Bricolage Grotesque`, `Shantell Sans`, `Caveat`, `Space Mono`, `Doto`).
> - **Stickers & doodles**: Pull freely from `references/hackclub-stickers/stickers/` (180 stickers), `references/hackclub-stickers/doodles/` (19 Orpheus doodles), `references/hackclub-site/public/assets/hero_sticker*.webp` (11 stickers), and `references/itsketangupta/Assests/`. You'll handle artist credits/attribution yourself later.
> - **Fusering V2 note**: `references/fusering` is the public V1 repo (its `projects/` folder also had minor Windows case-collision warnings on `.stl` filenames). The live site's V2 aesthetic is captured in `references/fusering-live/`.
> - **Cleanup tip**: Add `references/` to `.gitignore` once you initialize your site repo so you don't accidentally commit 256 MB of cloned repos into your portfolio repo.

---

## 2. Taste Profile (Synthesized From Your References)

Your references point clearly to one cohesive visual language — **Tactile Desk / Sketchbook Zine** (rough, hand-drawn, physical, playful, slightly chaotic *on purpose*, never sterile corporate SaaS):

- **Surface / Paper**: Warm cream/sketchbook paper (`#f1e5cf` / `#fffaf0`) or cool dot-grid workbench (`#dfe3e8` + subtle halftone dots) with dark ink (`#17171d` / `#292929`). Optional dark "late-night desk" mode (`#17171d` / `#1b202a` with warm cream `#fff6eb`).
- **Tactile Depth**: Chunky `3px–4px` ink borders, hard offset shadows (`6px 6px 0px rgba(0,0,0,0.22)`), slightly rotated polaroids/stickers/notes (`-6deg` to `+5deg`), springy hover/press physics (`cubic-bezier(0.34, 1.56, 0.64, 1)`).
- **Physical Interactions** (not gimmicky scroll-fade slop):
  - **Peelable & draggable stickers** (inspired by `hackclub-stickers/peel.js` WebGL page-curl + `hackclub-site/hero.tsx` drag lift/shadow).
  - **Draggable corkboard / desk canvas** for featured projects or loose doodles (inspired by `itsketangupta`).
  - **Spinning vinyl / cassette music widget** (since you love music).
  - **Live IST sticky-note clock** (showing your real time in India, `UTC+05:30`, e.g., with `Doto` font).
  - **Airmail / paper-envelope Mailbox** (inspired by `hackclub-site/components/landing/stickers.tsx` & `hackclub-stickers` flap-and-stamp animation!).
  - **Interactive custom 404** (draggable die-cut `404` letters like `stickers-v3/404.js`).
- **Typography**:
  - Hand-drawn / rough display: `Shantell Sans`, `Caveat Brush`, or `Baloo 2` (plus optional die-cut white stroke outline on hero name).
  - Clean readable body: `Plus Jakarta Sans` or `Phantom Sans`.
  - Code / timestamps / metadata: `Space Mono` + `Doto` for the live digital clock.
- **Anti-Slop Guardrails**:
  - No purple-blue AI gradients, no glassmorphism blobs, no cookie-cutter 3-column Tailwind card grids, no fake testimonials, no "I am a passionate full-stack developer" filler copy.
  - Real personality: `( •̀ ω •́ )y`, rough pencil/ink accents (matching your `HandCricket` vibe!), anime-flavored naming (`Updater-Kun`), concise honest copy.
  - `prefers-reduced-motion` support and clean mobile fallback (disable heavy WebGL peel/absolute scatter on small screens, keep clean stacked sketchbook cards).

---

## 3. Current GitHub Inventory (`github.com/Coderx838`)

Scanned 20 public repos on `Coderx838`. None currently have an `updater-kun` topic tag yet — tagging them will power Updater-Kun immediately:

| Repo | Lang | Stars | Notes |
| --- | --- | --- | --- |
| `Whiskerwit` | JS | 2 | Catty chatbot without any LLM (live GH Pages) |
| `Dial` | JS | 1 | Worldwide radio chat over SSH |
| `Skywave` | Go | 1 | Global chat system (`chat`, `golang`, `terminal`) |
| `Gitrisk` | Python | 1 | Local-first Git security & health scanner |
| `Fuzzer4U` | Python | 1 | Dual-nature web fuzzer |
| `website.warnly` | TS | 1 | Site for Warnly (Cloudflare Workers live) |
| `Chirp` | JS | 0 | Stores files in chirp (live GH Pages) |
| `HandCricket` | JS | 0 | Pencil-drawn hand cricket game (live GH Pages — fits this site's aesthetic!) |
| `Sudoku` | JS | 0 | Turns data into sudoku grids (live GH Pages) |
| `Mrrp` | Python | 0 | Cat programming language |
| `Keystrokes` | JS | 0 | Software musical instrument (live GH Pages) |
| `CoderOS` | JS | 0 | Web OS (live GH Pages) |
| `CrowdRunner` | JS | 0 | Three.js/WebGL crowd game built in 12 hours |
| `Gearconsole` | Python | 0 | BLE/RC Python experiment |
| `adbly` | Python | 0 | Utility UI for ADB |
| `User.bak` | JS | 0 | Discord bot |
| `Halloween` | — | 0 | Halloween special mod for Google |
| `BadUI` | JS | 0 | Archived — website with bad UI |
| `Mochi` | Python | 0 | Fork of `Leonardoduty/Mochi` |
| `Coderx838` | — | 0 | Profile README repo |

---

## 4. V1 Feature Specs & Architecture

### Recommended Stack
- **Frontend**: **Astro** (fast static build, islands for interactive sticker physics/mailbox/clock, native Markdown content collections for Blogs, easy to deploy to Cloudflare Pages / Vercel) *OR* **Next.js** (matches `hackclub/site` if you prefer React everywhere).
  - *Recommendation*: **Astro + React/Preact islands + Tailwind v4**. Zero JS bloat on content/blog pages, full interactivity for draggable stickers/corkboard/mailbox, built-in MDX blog support.
- **Data Storage (Projects)**: `src/data/projects.json` (auto-updated and committed by **Updater-Kun**!).

### Core Features

#### A. Hand-Drawn Aesthetic Home ("The Desk")
1. **Hero Zone**:
   - Rough die-cut `CODERX` wordmark (draggable letters on desktop) + short honest intro ("16 · India · I build weird things, like anime & music").
   - Hand-drawn **Sticker Pile** (curated subset of ~12–18 stickers from `references/hackclub-stickers/stickers/` + your own doodles) — draggable, tilted, peel-on-hover/drag (WebGL page-curl from `peel.js` ported as an optional enhancement).
   - **Live IST Sticky-Note Clock** (`Asia/Kolkata`, updates every second, plus "probably coding / sleeping / watching anime" status label based on IST hour).
   - **Music Widget** (spinning disc / cassette card linking to your playlist or currently-looping track).
   - **Quick Links Pill Strip**: GitHub, Discord (`1389976289921990728`), Projects, Mailbox, Blog.
2. **About / Character Sheet ("Who Is Coderx?")**:
   - Zine/sketchbook dossier card — age, IST timezone, Hack Clubber, tech stack doodles, anime/music nods, maybe an expandable folder (`itsketangupta` style) that fans out notes/links on hover.
3. **Projects Showcase (Fed by Updater-Kun)**:
   - **Two toggleable views**:
     - *Corkboard Mode* (desktop): draggable pinned polaroid cards with tape strips, language stamp, live demo & repo links.
     - *Shelf / Grid Mode* (default on mobile & accessible): clean thick-bordered sketchbook cards with search + tag filter (`web`, `cli`, `game`, `security`, `go`, `python`, `js`).
   - Clicking a project opens a zine-style detail drawer/modal with README summary, screenshot/preview, stars, language, live link, and GitHub link.
   - Tiny "Last synced by Updater-Kun · `<timestamp>`" badge!
4. **Mailbox (Visitor → Your Inbox)**:
   - Designed as an **airmail envelope / mailbox widget** (combining `hackclub-site`'s airmail stripes + `stickers-v3`'s flap-shut & stamp-slap send animation!).
   - Fields: Name/handle (optional), Reply email/Discord (optional), Message.
   - **Backend Options** (pick one):
     - **Option 1 (Fastest & fits you best)**: **Cloudflare Worker / serverless route → Discord Webhook** sending straight to a private Discord channel (pinging your ID `1389976289921990728`) + rate limiting & honeypot spam check.
     - **Option 2**: Serverless route → **Resend / Formspree / Web3Forms** landing directly in your email inbox.
     - **Option 3**: Both (email + Discord DM/channel notification).
5. **Updater-Kun (Auto-Sync Worker)**:
   - How it works:
     1. Triggered on a schedule (e.g., every 6 hours via **cron**) + manual `workflow_dispatch`.
     2. Calls GitHub API (`GET /users/Coderx838/repos?per_page=100`) to find all non-fork repos containing the marker topic (default: **`updater-kun`** — or also fallback check for `#updater-kun` in description / README).
     3. For each marked repo, fetches repo metadata (name, description, topics, language, stars, homepage, pushed_at) + `README.md` (extracts title, clean summary paragraph, optional frontmatter/comment block like `<!-- updater-kun: title=...; cover=...; featured=true -->`, and first image URL if present).
     4. Writes deterministic sorted output to `src/data/projects.json` + updates `src/data/updater-meta.json` (last run timestamp, anime-flavored log line, tracked count).
     5. If anything changed, commits & pushes back to the portfolio repo (`chore(updater-kun): sync N projects`), which automatically triggers redeploy!
   - **Hosting options**:
     - **Option A (Recommended — zero server cost/maintenance)**: **GitHub Actions scheduled cron** (`.github/workflows/updater-kun.yml` running `scripts/updater-kun.mjs`). Has built-in cron, runs on GitHub's servers, commits with `GITHUB_TOKEN` (no extra server to keep alive).
     - **Option B (Standalone server)**: Small Node/Go worker + cron (matching your original idea if you want it running on your own VPS, e.g., the same box hosting `Dial`). Same `scripts/updater-kun.mjs` script works in both!
   - **Bonus**: Give Updater-Kun a cute tiny status page or terminal log drawer on the site (showing last sync time, repos scanned, and latest commit hash).
6. **Telemetry (Visitor Counter)**:
   - **Options**:
     - **Google Analytics 4** (mentioned in `idea.txt` — quick script tag, note ad-blockers may block it).
     - **Umami Cloud / Plausible** (privacy-friendly, lightweight, matches Hack Club vibes — `hackclub/site` uses `next-plausible`).
     - **Public hand-drawn hit counter badge** (e.g. Cloudflare KV / Upstash Redis `/api/visits` route showing retro `VISITOR #0042` stamped in the footer!).
   - *Best combo*: GA4 or Umami for your dashboard + a tiny retro hit counter stamp in the footer.
7. **Blog / Sketch Log (Ready for Future Posts)**:
   - Astro Content Collections (`src/content/blog/*.mdx`) styled like notebook pages (ruled paper lines, margin date stamp, rough underline links).
   - Ships with 1 starter draft ("Building this site & Updater-Kun") or cleanly hides the nav badge until you publish your first post.
8. **Hack Club Webring Slot (For Later)**:
   - Reserve a clean footer slot (`id="webring-slot"`) with a commented-out official embed from `references/hackclub-webring/CONTRIBUTING.md`:
     ```html
     <div id="webring-wrapper">
       <a href="https://webring.hackclub.com/" id="previousBtn" class="webring-anchor" title="Previous">‹</a>
       <a href="https://webring.hackclub.com/" class="webring-logo" title="Hack Club Webring" alt="Hack Club Webring"></a>
       <a href="https://webring.hackclub.com/" id="nextBtn" class="webring-anchor" title="Next">›</a>
       <script src="https://webring.hackclub.com/public/embed.min.js"></script>
     </div>
     ```
   - When ready, add your site to `members.json` in `hackclub/webring` via PR.
9. **Custom 404 Page**:
   - Playful draggable `404` sticker page ("You wandered off the sketchbook") inspired by `references/hackclub-stickers/404.html`.

---

## 5. Planned Folder Structure (Once We Build)

```text
Coderx/
├── agent.md
├── idea.txt
├── me.txt
├── PLAN.md                      # This plan
├── references/                  # Scraped references (gitignored!)
│   ├── hackclub-site/
│   ├── hackclub-stickers/
│   ├── itsketangupta/
│   ├── fusering/
│   ├── fusering-live/
│   └── hackclub-webring/
├── .github/
│   └── workflows/
│       └── updater-kun.yml      # Scheduled cron + auto-commit
├── scripts/
│   └── updater-kun.mjs          # Scans GitHub marker repos + READMEs → projects.json
├── public/
│   ├── stickers/                # Curated subset + your custom doodles (with credits)
│   └── fonts/                   # Open-licensed webfonts only (no wm.woff2!)
└── src/
    ├── layouts/
    │   └── BaseLayout.astro
    ├── styles/
    │   └── global.css           # Paper/ink tokens, dark mode, hard shadows, wavy borders
    ├── data/
    │   ├── profile.json         # Pulled from me.txt
    │   ├── projects.json        # Auto-generated by Updater-Kun
    │   ├── updater-meta.json    # Last sync status from Updater-Kun
    │   └── stickers.json        # Curated stickers + artist attribution
    ├── content/
    │   └── blog/                # MDX notebook posts
    ├── components/
    │   ├── Hero.astro
    │   ├── StickerLayer.tsx     # Draggable / optional WebGL peel stickers
    │   ├── StickyClock.tsx      # Live IST clock (Doto font)
    │   ├── MusicWidget.astro    # Spinning disc / playlist card
    │   ├── AboutDossier.astro   # Sketchbook character card + hover folder
    │   ├── ProjectsBoard.tsx    # Corkboard drag mode + Grid/Shelf filter mode
    │   ├── ProjectModal.tsx     # README preview modal
    │   ├── Mailbox.tsx          # Animated airmail envelope → inbox API
    │   ├── UpdaterBadge.astro   # "Last synced by Updater-Kun" status drawer
    │   ├── Footer.astro         # Hit counter + credits + webring slot
    │   └── ThemeToggle.tsx      # Cream paper ↔ Late-night desk dark mode
    └── pages/
        ├── index.astro
        ├── blog/
        │   ├── index.astro
        │   └── [slug].astro
        ├── api/                 # (If using SSR/Worker endpoints)
        │   ├── mailbox.ts
        │   └── visits.ts
        └── 404.astro
```

---

## 6. Build Roadmap (Phases)

- **Phase 0 — Lock Decisions** (5 mins)
  - Confirm framework (**Astro** vs Next.js), palette direction (warm sketchbook cream `#f1e5cf` vs cool stipple bench `#dfe3e8`, dark mode toggle), Updater-Kun runner (GitHub Actions cron vs external server), Mailbox destination (Discord webhook vs email), and Telemetry provider (GA4 / Umami / custom counter).
- **Phase 1 — Foundation & Design System**
  - Initialize project, set up `.gitignore` (ignoring `references/`), install fonts, define CSS tokens (paper texture/dot grid, ink borders, offset shadows, spring curves, dark mode, reduced-motion rules).
  - Create `src/data/profile.json` from `me.txt` and curate initial stickers + attribution list from `references/hackclub-stickers/stickers/manifest.json`.
- **Phase 2 — Hero & Interactive Desk**
  - Build rough die-cut `CODERX` hero, draggable sticker layer (+ optional WebGL peel shader on desktop), live IST sticky-note clock, spinning music disc widget, and theme toggle.
  - Design & wire the `AboutDossier` + hover-expanding folder.
- **Phase 3 — Updater-Kun + Projects Showcase**
  - Write `scripts/updater-kun.mjs` (fetches `Coderx838` repos with `updater-kun` topic, parses README title/description/image/metadata marker, writes `projects.json` + `updater-meta.json`).
  - Seed initial `projects.json` (using all non-fork `Coderx838` repos or selected ones until you add the `updater-kun` topic on GitHub).
  - Add `.github/workflows/updater-kun.yml` (6-hour cron + manual trigger + auto-commit).
  - Build `ProjectsBoard` (draggable corkboard + clean filterable sketchbook grid) and `ProjectModal`.
- **Phase 4 — Mailbox, Telemetry, Blog & 404**
  - Build animated airmail `Mailbox` widget + backend handler (validation, honeypot, rate-limit).
  - Add chosen telemetry + retro footer hit counter + reserved Hack Club Webring slot + artist credits.
  - Set up `blog/` notebook collection + custom draggable `404` page.
- **Phase 5 — Polish & Ship**
  - Mobile & touch audit (make sure scatter elements stack cleanly on small screens, zero horizontal overflow).
  - Accessibility & performance pass (reduced motion, keyboard focus rings, lazy-loaded stickers/WebGL peel).
  - Deploy (Cloudflare Pages or Vercel), test Updater-Kun live run, tag repos with `updater-kun`, and verify Mailbox end-to-end.

---

## 7. Quick Decisions Needed Before Coding

1. **Stack**: Astro + React islands + Tailwind v4 *(recommended)* or Next.js?
2. **Base Canvas Feel**: Warm cream sketchbook paper (`#f1e5cf` like Fusering V2) or cool dot-grid workbench (`#dfe3e8` like Stickers v3) — with dark mode toggle?
3. **Updater-Kun Host**: GitHub Actions scheduled cron *(free, zero-server)* or your own VPS?
4. **Updater-Kun Marker**: GitHub repo topic **`updater-kun`** *(cleanest)*, `#updater-kun` in description, or both?
5. **Mailbox Delivery**: Private Discord webhook (to your server/DM), email (Resend/Web3Forms), or both?
6. **Telemetry**: GA4, Umami/Plausible, and/or retro footer visitor counter?
