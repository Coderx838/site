---
title: "Starting the sketchbook desk & building Updater-Kun"
date: 2027-01-01
summary: "After putting my portfolio off since September 2026, I finally sat down on Jan 1 to build something tactile, hand-drawn, and self-updating."
tags: ["meta", "portfolio", "updater-kun"]
mood: "shipping at odd hours"
draft: false
---

I started planning this site back on **27 Sep 2026**, got distracted, left it sitting in a folder, and came back on **1 Jan 2027** to actually ship it.

I didn't want another clean corporate portfolio with three purple cards and a "passionate developer" bio. I wanted something that feels like my actual desk:

- **Warm sketchbook paper** by default, plus a **late-night desk dark mode** using Hack Club's charcoal & cream palette.
- **Stickers everywhere** — draggable, tilted, and peelable on desktop (with a WebGL page-curl shader inspired by `hackclub/stickers-v3`).
- **Updater-Kun** — my little anime-named GitHub Actions worker that wakes up every 6 hours, scans `Coderx838` for repos tagged `updater-kun` (or `#updater-kun` in the description), reads their `README.md`, and commits the updated project list right back here.
- **Airmail Mailbox** — drop a note in the envelope and it lands straight in my inbox.

To add a new project later, all I have to do is add the topic **`updater-kun`** or `#updater-kun` in the repo description — and optionally drop a comment at the top of the README:

```html
<!-- updater-kun: title=Custom Title; summary=One-liner; featured=true; tags=web,cool -->
```

That's it. More weird logs whenever I feel like writing them.
