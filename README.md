# Uprank

*Rise. Train. Transform.*

An RPG-style fitness tracker. You log workouts, earn XP, level up, grow four
stats (Strength, Endurance, Agility, Vitality), set personal records, clear
quests, unlock achievements, and spend skill points in Skill Trees.
All names, art and UI are original.

## Stack

Next.js 14 (App Router) + TypeScript, Tailwind CSS, Prisma 5 + PostgreSQL,
NextAuth (email and password), Zod.

## Run it locally

You need Node 18+ and a PostgreSQL database (local Postgres, Docker, or a
free Supabase project; any Postgres works).

```bash
npm install
cp .env.example .env        # fill in the three values below
npx prisma migrate dev --name init
npm run db:seed
npm run dev                 # http://localhost:3000
```

`.env` values:

| Variable | What to put |
|---|---|
| `DATABASE_URL` | Postgres connection string, e.g. `postgresql://postgres:postgres@localhost:5432/arise`. For Supabase, use the connection string from Project Settings > Database. |
| `NEXTAUTH_URL` | `http://localhost:3000` locally. |
| `NEXTAUTH_SECRET` | Any long random string, e.g. from `openssl rand -base64 32`. |

If Prisma says `Environment variable not found: DATABASE_URL`, the `.env`
file is missing or not in the project root.

## Already have a database from an earlier version?

This version adds PR baselines, the user timezone, Skill Trees and skill XP
bonuses to the schema. Upgrade without losing data:

```bash
npx prisma migrate dev --name baselines-timezone-skill-trees
npm run db:seed       # adds the 4 skill trees; safe to re-run, never overwrites
npm run db:backfill   # marks old first-ever records as baselines, lowercases emails; safe to re-run
npm run db:check      # read-only consistency report; exits 1 on problems
```

## Pages

Dashboard, Workouts (builder, edit, delete), active workout with rest timer,
workout summary, History, Exercises (filter, detail), Records, Quests,
Achievements, Skill Trees, Profile (timezone, title, sign out).
Phones get a 5-item bottom tab bar; Skill Trees is reached from the
dashboard and profile there.

## Rules the app follows

- XP is a ledger; each source pays out once. Level is always worked out from lifetime XP.
- The first time you log an exercise it is a **baseline**, not a personal record.
- Streaks and daily/weekly quests use your timezone (default Asia/Kolkata).
- Clearing a weight or reps field saves it as empty, not 0.

## Skill Trees

- One tree per stat, 5 skills each: a root, a second step, a fork of two, and a capstone that needs both branches.
- You earn 1 skill point per level above 1. Points are never stored; they are worked out from your level minus what you have spent, so they can't drift.
- A skill needs its earlier skills, a stat value, a level and enough points. The page shows exactly what is missing.
- Unlocks can't be refunded. Double clicks and simultaneous requests can't spend twice.
- Each skill gives a title you can display and bonus workout XP for its stat: +5% for tiers 1 to 3, +10% for the capstone, so a full tree gives +30%.
- The bonus applies to each stat's share of a set. A deadlift that is 80% Strength gets 80% of your Strength bonus. Stats grow the same as before.
- The workout summary shows how much XP came from skills. Session XP caps still apply.

| Tier | Cost | Stat needed | Level needed | XP bonus |
|---|---|---|---|---|
| 1 | 1 | 5 | 1 | +5% |
| 2 | 1 | 20 | 3 | +5% |
| 3 (two branches) | 2 each | 50 | 6 | +5% each |
| 4 (capstone) | 3 | 120 | 10 | +10% |

## Checks

```bash
npm test          # 41 unit tests: XP, levels, stats, PRs, streaks, quests, skills and bonuses, validation
npm run typecheck
npm run lint
npm run build
npm run db:check
```

## What was tested

On Postgres 16 with a production build (`next build` + `next start`):

- Unit tests 41/41, typecheck, lint and build all clean. Seed, backfill and the consistency check pass.
- A headless Chrome run of 77 checks at desktop (1366×900) and phone (390×844) width, all passing: sign up, sign in with a different email case, sign out, every page with no horizontal overflow, exercise filter and detail with both back routes, building a workout, logging sets, rest timer, completing a workout (XP, level up, baselines, first achievement), a heavier second workout recorded as a real PR, clearing a field, discard and delete confirmations, timezone change, unlocking a skill, its XP bonus showing on the page and in the next workout's summary, equipping its title, and the skill API's refusals (locked, unknown, unearned title, signed out).
- A race test firing simultaneous unlocks: no double spend.

Not tested: hosting or a live Supabase database, real phones (only a phone-sized browser), Safari and Firefox, and use across midnight in different timezones beyond the unit tests.

## Hosting

Production runs on **Vercel** (project `arise`, functions in Singapore, `sin1`)
with **Neon Postgres** (project `arise-prod`, `aws-ap-southeast-1`).

- Every push to `main` deploys to production. The build command is
  `prisma generate && next build`.
- Environment variables live in Vercel → Project → Settings → Environment
  Variables: `DATABASE_URL` (Neon pooled connection string), `NEXTAUTH_SECRET`,
  `NEXTAUTH_URL` (the production URL).
- Schema history starts at `prisma/migrations/20261226000000_init`, which is
  already recorded as applied in the production database. For a schema change:
  edit `schema.prisma`, run `npx prisma migrate dev --name <change>` against a
  local or Neon branch database, commit the new migration folder, then apply it
  to production with `DATABASE_URL=<production url> npx prisma migrate deploy`.
- Seed data (stats, exercises, quests, achievements, skill trees) is already in
  production. `npm run db:seed` is safe to re-run: it upserts.
