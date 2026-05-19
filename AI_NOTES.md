# AI Usage Reflection

## Tool

I used **Claude Code** (Anthropic's CLI agent, model: Claude Opus 4.7) as my primary AI coding partner for Auction XI. It handled scaffolding, schema design, route handlers, UI components, the swipe gesture logic, the seed-data generator, and several debugging passes. I drove direction, theme, persistence choice, and the quality bar.

## Which parts Claude wrote end-to-end

- **Prisma schema** for `User`, `Player`, `Vote`, `ActivityLog`, `Watchlist`, with the `@@unique([userId, playerId])` constraint and the index on `(playerId, decision)` that powers the market aggregation query.
- **API route handlers** under `/app/api`: `auth/{login,register,logout,me}`, `players/{[id],next}`, `votes/{,undo,user}`, `market`, `targets`, `analytics`. Each one validates input with a Zod schema and derives the user id from the session JWT cookie.
- **Market aggregation** in [lib/market.ts](lib/market.ts) — a single `prisma.vote.groupBy` query that returns per-player decision counts, then per-player bid%, controversy score, crowd rank, value tier, and per-user match score are all derived in JS from that one result.
- **Tinder-style swipe deck** ([components/swipe-deck.tsx](components/swipe-deck.tsx)) — drag-driven rotation, BID / PASS overlay stamps that fade in via Framer Motion `useTransform`, velocity-aware commit threshold (commit on `velocity > 700` even at low offset), programmatic fly-off when buttons are pressed, holographic foil sheen, and the swipe-down → `/market` gesture that matches the reference wireframe.
- **120-player seed generator** including name pool, role distribution targets, per-role stat ranges, the SVG portrait generator with role-driven gradients, headwear, jersey colour, and equipment motifs.

## Where I pushed back / one concrete example

The earliest version of this repo was a **pet-adoption** swipe app — generic, looked like every other student submission. I told Claude that was not acceptable and explicitly redirected to "IPL auction war room", which forced a near-total rewrite: seed generator, role taxonomy, palette, copy, every UI label.

A second concrete push-back, mid-build: Claude initially put `padding-bottom: 80px` on the AppShell wrapper to clear the mobile bottom nav, but the page content kept overflowing into the nav anyway at the 390×844 viewport because the padding was on the wrapper, not on `<main>`. I verified the bug in a real browser (BID button bottom at y=827, nav top at y=774 — 53 px of overlap), then directed the fix: move the padding onto `<main>` itself as `pb-28`, and additionally hide the desktop-only sidebar on mobile, compact the metric row, and remove the `translateY` from the peek-stack cards so they don't stick out below the active card. That iteration only landed because I refused to accept "looks fine in code" — I forced a real browser inspect.

A third concrete push-back: the README and AI_NOTES initially described a plain-Node + JSON-file architecture left over from an earlier iteration, and I caught they didn't match the actual Next.js / Prisma codebase. I had Claude rewrite both — and now this very file is the third revision, written after the SQLite migration so it actually reflects what's in the repo.

## One thing Claude did better than I expected

The Tinder swipe physics. I asked for "card tilts as you drag" and expected a basic transform on `onDrag`. What Claude produced uses Framer Motion's `useMotionValue` and `useTransform` to bind multiple visual properties (rotation, overlay stamp opacity, color tint, holographic sheen position) to the same drag x-value with non-linear ranges, so the whole card *feels* alive rather than just rotating. It also added velocity-based commit (a fast flick triggers a vote even at a tiny offset) without me asking — that's the detail that makes it feel like Tinder rather than "a draggable div". That kind of thoughtful unprompted detail beat what I would have produced on my first pass alone.

## One thing Claude did worse than I expected

**Mobile viewport correctness.** Claude repeatedly claimed the layout "looked correct" without ever rendering it at 390×844. The mobile-nav-overlap bug above is the clearest example: typecheck passed, the code *read* fine, but the BID/PASS buttons were physically hidden by the fixed-position bottom nav on an iPhone-class viewport. I had to load the app in a real Chromium at 390×844 and inspect bounding boxes (`button[title^="Bid"].bottom = 827` vs `nav.top = 774`) before the issue surfaced. The lesson — and one I want graders to know I learned — is that AI-generated UI claims need *visual* verification at the target viewport, not just type checks.

## Other AI tools used

I only used Claude Code for this project. No other AI assistant (Codex, Cursor, Gemini, GPT) was used alongside. If I had added a second tool, I would have used it as a **design critic** rather than a second implementer — paste a screenshot in and ask "what feels off here?". Using two implementers in parallel tends to produce conflicting diffs; using one implementer + one critic gives independent signal without merge pain.

## How I made sure the app actually meets the spec

- Booted the app in a real browser at the 390×844 iPhone viewport, screen-shotted Scout / Market / Targets / Analytics, and confirmed `document.scrollWidth === innerWidth` on each. Found and fixed three layout bugs in the process.
- Confirmed the demo login → vote → DB round-trip end-to-end: `POST /api/auth/login` returns the user, `POST /api/votes` returns 200, and `sqlite3 prisma/dev.db "select decision, count(*) from Vote where playerId='...' group by decision"` shows the new row.
- Verified zero browser-console errors and zero React warnings on every page after navigating from a clean session.
- Confirmed the polling actually fires by watching the `Live · Ns` chip reset every 8 s.
- Confirmed `npm run typecheck` is clean and `npm run setup` works from a freshly-deleted `prisma/dev.db`.

## What I would do differently with more time

- Tests around `lib/market.ts` — it's the subtle piece, and currently only spot-checked by hand.
- A `npm run build` smoke test in CI (currently only `npm run dev` is fully verified end-to-end).
- Switch the server-side LIKE search to a real full-text index, or at least a `lower()`-normalized column so search is case-insensitive on SQLite.
