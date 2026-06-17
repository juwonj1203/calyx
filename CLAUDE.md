# Calyx — Idea Marketplace

Next.js 15 (App Router, JS only), Tailwind v4, Clerk auth, Supabase (postgres).
Root: `OneDrive/바탕 화면/vs code/project 1/`

---

## Design system

Warm cream/green "Vanilla" palette. Tailwind `@theme inline` in `globals.css` drives all tokens.

| Token | Value | Usage |
|-------|-------|-------|
| `navy` | `#faf6ec` | Page background (cream, not dark) |
| `gold` | `#1a7f4a` | Primary accent (green) |
| `accent2` | `#6244e8` | Secondary accent (purple) |
| Footer bg | `#211d15` | Explicit hex — not a token |

Fonts: Space Grotesk (`--font-display`), Hanken Grotesk (`--font-body`), Space Mono (`--font-mono`).

> Token names are inverted from their original meaning (e.g. `navy` = cream background). Don't rename them — existing Tailwind classes depend on these names.

---

## Database (Supabase)

Schema lives in `supabase/schema.sql`. Run it in the Supabase SQL editor to apply.

**Tables:**

| Table | Purpose |
|-------|---------|
| `ideas` | Student idea submissions |
| `ndas` | Tier 1 NDA requests from investors |
| `access_requests` | Tier 2 full-access requests from investors |
| `mod_emails` | Moderator email allowlist |
| `email_verifications` | School + investor email verification codes; `kind` = `'school'` or `'investor'` |
| `site_visits` | Daily visit counter (one row per date) |

**RPC:** `increment_site_visit(visit_date date)` — upserts today's row, incrementing `count`.

---

## Key files

```
app/
  layout.js          — RootLayout: ClerkProvider, fonts, VisitTracker, TosGate, Nav, Footer
  page.js            — Homepage (async server component, fetches live stats)
  dashboard/
    layout.js        — Dashboard shell
    page.js          — Student/investor dashboard
  onboarding/page.js — Role selection after sign-up
  sign-up/page.js    — Sign-up page
  submit/page.js     — Idea submission form (students only)
  api/
    dashboard/route.js          — Dashboard API
    requests/[kind]/[id]/route.js — Approve/decline NDA or access requests
    track-visit/route.js        — POST → increments site_visits via Supabase RPC

components/
  Nav.jsx            — Top navigation
  VisitTracker.jsx   — Client component, fires POST /api/track-visit once per page load

lib/
  serverIdeas.js     — DB helpers for ideas (listPublicIdeas, getIdeaRow, insertIdeaRow, countIdeas, …)
  serverVerification.js — DB helpers for email_verifications (getVerification, isVerified, countVerified, …)
  serverVisits.js    — countMonthlyVisits() — sums site_visits.count for last 30 days

supabase/schema.sql  — Full DB schema + RPC + seed mod email
```

---

## Homepage live stats

`app/page.js` is an async server component that fetches three numbers in parallel on every render:

| Stat label | Source |
|------------|--------|
| IDEAS POSTED | `countIdeas()` — COUNT(*) on `ideas` |
| VISITORS THIS MONTH | `countMonthlyVisits()` — rolling 30-day sum of `site_visits.count` |
| INNOVATORS & INVESTORS | `countVerified("school") + countVerified("investor")` |

Visit tracking: `VisitTracker.jsx` (client component in root layout) fires `POST /api/track-visit` once per browser page load → calls `increment_site_visit(today)` RPC.

---

## User roles & terminology

Two roles, set during onboarding. Internal code uses `"innovator"` as the role identifier for students — **do not rename internal identifiers**.

| Internal identifier | UI label |
|--------------------|----------|
| `role === "innovator"` | Student |
| `role === "investor"` | Investor |

All user-facing strings use "Student" (not "Innovator", not "Young Innovator").

---

## Access model

- **Students** — must verify a school email (`.edu` or equivalent via `email_verifications` `kind='school'`) before submitting ideas.
- **Investors** — open browsing after accepting 18+ ToS (no account needed). Can optionally verify (`kind='investor'`) to appear as "Verified" to creators.
- **Ideas** — public listing shows hook, sector, market size, stage. Full pitch (contact info, detailed content) is always visible per the open-browsing model.
- **Requests** — investors can send NDA requests (Tier 1) or full-access requests (Tier 2); students approve/decline from the dashboard.

---

## Auth

Clerk handles auth. `getSupabaseAdmin()` (in `lib/supabase/server.js`) returns a Supabase admin client or `null` if env vars are absent — all server libs fall back to an in-memory `globalThis` store so the app runs without Supabase configured.

Moderator access is checked against the `mod_emails` table.

---

## Environment variables needed

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
CLERK_SECRET_KEY
NEXT_PUBLIC_SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
```
