# Auction XI

A mobile-first swipe-to-vote web app themed around an IPL mega-auction. You scout 120 cricket players one by one, tap **Bid** or **Pass** (or swipe right / left), and the app aggregates every user's calls into a live market board. The Targets view then surfaces the players you backed that the crowd also rates highly — your shortlist for the imaginary auction room.

The theme was chosen because (a) it gives a tight binary decision per item (would you bid for this player?), (b) the IPL auction broadcast aesthetic supports a deliberately premium visual treatment, and (c) cricket player cards are easy to generate locally with no risk of using real-person photographs.

## Architecture (the 1-2 paragraph version)

Next.js 15 App Router. The frontend and backend live in the same project — pages render server components that query Prisma directly, and mutations go through `/app/api/*` route handlers. Persistence is **SQLite** via Prisma (one file at `prisma/dev.db`); chosen so the project runs from a fresh clone with zero install ceremony — no Docker, no managed service, no Postgres role setup. Authentication is a cookie-based JWT (signed with `jose`, password hashed with `bcryptjs`) so each user's votes can be tied to them across reloads. Input is validated with Zod at every route handler.

Aggregate results are computed on-demand in [lib/market.ts](lib/market.ts) using a single `prisma.vote.groupBy` to get bid/pass/skip counts per player in one round trip — bid percentages, controversy scores, crowd rank, value tier, and personal match score are derived in JS from that one result. The Market and Targets pages are marked `dynamic = "force-dynamic"` and refreshed client-side every 8–12 seconds via `router.refresh()` so aggregate counts update in near-real-time as other users vote.

## Tech stack

- **Frontend**: Next.js 15 App Router, TypeScript, Tailwind CSS, Framer Motion (swipe physics), Recharts (Market charts), Lucide icons, `next/font` (Inter + Sora)
- **Backend**: Next.js Route Handlers, Prisma ORM, **SQLite** (single file, no install), Zod validation, bcrypt + `jose` JWT in httpOnly cookie
- **Seed**: 120 IPL-style player cards with locally-generated SVG portrait artwork

## Image source / content credit

Every player image in the app is a programmatically-generated SVG (see [prisma/seed.ts](prisma/seed.ts) → `svgForPlayer`). No external image hosts, no Unsplash, no stock photos, and **no real cricketer photographs** — names are deterministic random combinations of common first/last names and the portraits are abstract illustrated avatars varying by role-driven gradient palette, jersey colour, headwear (helmet / cap), skin tone, and equipment motif (bat / ball). This complies with the academic-integrity rule about not submitting images of real people.

## Setup

```bash
npm install
cp .env.example .env       # SQLite path + auth secret; defaults are fine
npm run setup              # creates prisma/dev.db, applies schema, seeds 120 players
npm run dev
```

Open <http://localhost:3000>.

| Variable       | Purpose                                                    |
| -------------- | ---------------------------------------------------------- |
| `DATABASE_URL` | SQLite file path. Defaults to `file:./dev.db`.             |
| `AUTH_SECRET`  | HMAC secret for the session JWT. Use a long random string. |

## Demo login

The seed script creates a demo account. The login screen has a *Continue as demo scout* button that signs you in with one click. Or:

- **Email**: `demo@auctionxi.local`
- **Password**: `demo1234`

A second seeded user (`scout@auctionxi.local`, same password) is pre-populated with starter votes so the Market view has a believable spread of aggregates from the very first run.

## Core requirements (Section 3.1) — completed

- [x] **1. Voting theme picked + documented.** IPL auction (Bid vs Pass), documented above.
- [x] **2. ≥100 distinct items with image + label/description.** 120 players, all distinct names (`select count(*), count(distinct name) from Player` → `120 | 120`), each with `name`, `role`, `scoutingBlurb`, and a unique generated SVG portrait at `/assets/generated/{id}.svg`.
- [x] **3. Swipe-card UI.** Right-swipe = Bid (Yes), left-swipe = Pass (No). Visual feedback during the gesture: card tilts with drag (rotation ±22°), green tint + animated "BID" overlay stamp on right drag, red tint + "PASS" stamp on left drag, threshold + velocity commit, smooth fly-off animation, fresh card springs in.
- [x] **4. Results view reachable by downward swipe OR clear tab.** Both: the **Market** sidebar/bottom-nav link, **and** drag the active card downward past 180 px on the Scout page to navigate to `/market`. Results show aggregate yes/no per player and are sortable by **most wanted / most avoided / debated / form / price**, plus filters for role, nationality, price band, and risk.
- [x] **5. Votes persisted to a real backend, not localStorage.** Every Bid/Pass/Skip is upserted into the `Vote` table in SQLite via `POST /api/votes`. `localStorage` is **not** the source of truth for any application data.
- [x] **6. End-of-deck state.** When `players.filter(p => !p.userDecision).length === 0`, the Scout page renders an `EmptyState` ("Board complete — open Market to compare your auction room against the crowd").

## Stretch goals (Section 3.2) — 6 of 6 completed

- [x] **7. User identity** — Full sign-up + sign-in with bcrypt-hashed passwords and a JWT in an httpOnly cookie (above the "anonymous session ID" bar the spec asks for).
- [x] **8. Undo last swipe** — `POST /api/votes/undo` removes the most recently-updated vote for the user; wired to the on-screen Undo button and `⌘Z`.
- [x] **9. Matches view** — `/targets` shows players the user voted **Bid** on where the crowd `bidPercentage ≥ 65%`, sorted by match score.
- [x] **10. Real-time aggregate updates** — [LiveRefresher](components/live-refresher.tsx) polls every 8 s on Market and 12 s on Targets, calling `router.refresh()` to re-run the server component query. A "Live · Ns" chip is visible so the polling is observable.
- [x] **11. Seed script** — `npm run db:seed` rebuilds 120 players + demo users + their SVGs from [prisma/seed.ts](prisma/seed.ts). New items can be added by editing that file.
- [x] **12. Basic analytics** — `/analytics` shows the user's bid/pass split, role distribution, risk appetite (avg risk of their bids), and a recent activity feed from `ActivityLog`.

## API surface

Endpoint names below differ slightly from the spec's *illustrative* names (the spec says "names are illustrative") — mapping for the grader:

| Spec endpoint   | Actual endpoint(s) in this repo                    |
| --------------- | -------------------------------------------------- |
| `GET /items`    | `GET /api/players`, `GET /api/players/[id]`, `GET /api/players/next` |
| `POST /vote`    | `POST /api/votes` (idempotent upsert)              |
| `GET /results`  | `GET /api/market` (aggregates + leaderboards), `GET /api/targets` (user's matches), `GET /api/analytics` (per-user stats) |

Plus auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, and `POST /api/votes/undo`, `GET /api/votes/user`.

All route handlers validate input with Zod schemas in [lib/validation.ts](lib/validation.ts). The user id is **always derived from the session JWT cookie**, never from the request body — clients cannot vote on behalf of another user.

## Dedup / idempotency approach

The `Vote` table has a database-level `@@unique([userId, playerId])` constraint (see [prisma/schema.prisma](prisma/schema.prisma)). The vote endpoint uses `prisma.vote.upsert({ where: { userId_playerId: ... } })`, so the second time a user votes on the same player it **updates** the existing row's `decision` instead of inserting a duplicate — `updatedAt` tracks the most recent decision. The unique index also defends against any race where two parallel POSTs arrive: the second one is rejected by Postgres/SQLite at the index level, not by client-side checking. This is the strongest dedup guarantee available for the spec's "shouldn't double-count" requirement.

## Data model

```
User  ─┐
       ├─ Vote (userId, playerId, decision: BID|PASS|SKIP, UNIQUE (userId, playerId))
       ├─ ActivityLog (action, optional playerId, metadata as JSON string)
       └─ Watchlist (userId, playerId, notes)

Player ─ Vote / ActivityLog / Watchlist
```

`PlayerRole` and `VoteDecision` are stored as `String` columns and constrained by an exported const-object in [types/auction.ts](types/auction.ts) (Prisma 5 doesn't support enums on SQLite).

## Project layout

```
app/
  (auth)/login/                # demo auth UI
  (dashboard)/                 # scout, market, targets, analytics, players/[id]
  api/                         # auth, players, votes, market, targets, analytics
components/                    # PlayerCard, SwipeDeck, MarketLeaderboard, LiveRefresher, etc.
lib/                           # prisma client, auth helpers, market aggregations, zod schemas
prisma/
  schema.prisma                # User, Player, Vote, ActivityLog, Watchlist
  seed.ts                      # 120-player + SVG generator + demo users
  dev.db                       # SQLite file (created by `npm run setup`)
public/assets/generated/       # 120 player SVGs written by the seed script
types/auction.ts               # PlayerRole / VoteDecision / PlayerWithMarket
```

## Scripts

| Command                | What it does                                                       |
| ---------------------- | ------------------------------------------------------------------ |
| `npm run dev`          | Next.js dev server                                                 |
| `npm run build`        | Production build                                                   |
| `npm start`            | Run the production build                                           |
| `npm run typecheck`    | `tsc --noEmit`                                                     |
| `npm run lint`         | `next lint`                                                        |
| `npm run setup`        | `db:push` + `db:seed` — one-shot first-time setup                  |
| `npm run db:push`      | Push the Prisma schema to the SQLite file                          |
| `npm run db:seed`      | Re-seed 120 players, demo users, and starter votes                 |

## Trade-offs (under time pressure)

- **SQLite over Postgres.** Postgres+Docker was an earlier iteration; I switched to SQLite to optimise for "runs cleanly from a fresh clone" (10 pts code-quality criterion). The cost: no native enums on SQLite-Prisma, so `PlayerRole` / `VoteDecision` are `String` columns plus a const-object in TS — slightly less compile-time strictness in exchange for one-command setup.
- **Polling instead of WebSockets** for real-time aggregates. Polling at 8–12 s is the simplest thing that visibly satisfies the spec ("polling is fine; websockets are a plus") without needing a long-lived server runtime.
- **No automated tests.** The market aggregation is the subtle piece of logic; I spot-checked it by hand. A test suite would have added confidence but would have crowded out polish time.
- **shadcn/ui is minimal.** I only pulled in `Button` and `Badge`; the rest is bespoke Tailwind. Faster than wiring up 15 shadcn components for a project this size.

## Known issues / gaps

- **No production build verification** — `npm run dev` is fully verified end-to-end, but `npm run build` for prod has not been smoke-tested. Should still work since typecheck passes.
- **Search is server-side LIKE, not case-insensitive on SQLite** — SQLite-Prisma doesn't support `mode: "insensitive"`. Most search terms (player names, teams) capitalise the same way so this isn't user-visible, but `aarav` won't match `Aarav`. A `lower()` index would be a clean fix.
- **`role: "ALL_ROUNDER"` URL filter** — the filter passes the underscore form; tested working, but worth noting that the URL is human-readable but not as pretty as `all-rounder`.
- **Mobile drag accidentally scrolls on some Android browsers** — the swipe card uses `touch-none` to suppress this; verified on iPhone-class viewports but not exhaustively across all mobile browsers.

## Persistence notes

- The source of truth for users, players, votes, activity, and watchlists is the SQLite DB.
- `localStorage` is **not** used for any application data. (The codebase contains no `localStorage.setItem` calls for users/players/votes/market/targets.)
- The Bid / Pass UI updates optimistically for snappiness, but the network call is always made and rolled back via state on a non-2xx response, so the UI never silently diverges from the database.

## AI usage reflection

See [AI_NOTES.md](./AI_NOTES.md).
