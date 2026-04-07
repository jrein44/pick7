# Pick 7 — March Madness Pool App

A full-stack web app for running an annual March Madness pool with custom seed-based scoring. Built with Next.js, Supabase, and deployed on Vercel.

**Live app:** [pick7-2026.vercel.app](https://pick7-2026.vercel.app)

---

## How the pool works

Each participant picks 7 teams from the tournament field before the Round of 64 tips off (First Four games don't count). Points are awarded per win based on seed — a 12-seed earns 12 points per win, a 1-seed earns 1. The catch: you must include at least one Final Four team in your seven picks.

This creates real strategic tension between chalk picks (low seed, low upside) and Cinderella picks (high seed, high reward). A 15-seed that runs to the Elite Eight is worth more than a 1-seed that loses in the second round.

---

## Features

**Public-facing**
- `/` — Live leaderboard with each participant's picks and running point total. Names-only until the tournament tips off, then full picks reveal automatically
- `/picks` — Pick submission form. Validates the Final Four requirement and enforces the submission deadline (auto-closes at tournament tip-off)
- `/stats` — Pool-wide analytics: team popularity, seed distribution, pick overlap
- `/rules` — How to play

**Admin (`/admin`)**
- Pending submissions queue — review picks, edit if needed, confirm once payment is received. Only confirmed entries appear on the leaderboard
- Team management — record wins, mark eliminations, flag Final Four teams as the tournament progresses

**Pick 5 mini-pool**
- Mid-tournament add-on starting from the Sweet 16. Participants pick 5 remaining teams using the same scoring rules. Runs as a separate leaderboard alongside the main pool

---

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| Hosting | Vercel |

**Key schema tables:** `participants`, `picks`, `teams`

Notable decisions:
- `confirmed` boolean on participants keeps unverified/unpaid entries off the public leaderboard
- `play_in` flag on teams surfaces First Four pairs cleanly in the pick form
- `final_four` and `alive` flags on teams drive the leaderboard pill styling — gray (unplayed), green (active, has wins), orange (Final Four), strikethrough (eliminated)
- Scoring computed at query time from `teams.wins * teams.seed`, no stored score column

---

## Running locally

```bash
git clone https://github.com/jrein44/pick7
cd pick7
npm install
```

Create `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

```bash
npm run dev
```

---

## Other projects

- [WNBA Shot Analysis](https://github.com/jrein44/wnba-shot-analysis) — Python/pandas/matplotlib shot quality analysis for the NY Liberty 2025 season
- [WNBA Post-Game Report Generator](https://github.com/jrein44/liberty-postgame-report) — R/ggplot2/gt automated post-game reports using Second Spectrum tracking data
