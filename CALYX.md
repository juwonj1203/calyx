@AGENTS.md

# Calyx Project Brief

Calyx is a front-end demo of a secure idea marketplace built as a STEM proposal.
The product uses tiered disclosure so young innovators can share only the amount
of detail that each trust step warrants: Tier 0 is public, Tier 1 requires an
NDA, and Tier 2 requires formal interest.

## Current Design System

The app now follows the warm "Vanilla" mockup direction:

- Backgrounds: warm cream (`#faf6ec`) and off-white (`#f1ece0`)
- Primary text: near-black warm brown (`#1c1810`)
- Muted text: `#6f685a` and `#9b9282`
- Primary accent: green (`#1a7f4a`, hover `#22a05e`)
- Secondary accent: violet (`#6244e8`)
- Cards: white panels, subtle warm borders, 16px radius, soft warm shadows
- Buttons: green filled primary actions with rounded 12px corners and soft green shadow
- Fonts: Space Grotesk for logo/headings/buttons, Hanken Grotesk for body, Space Mono for small labels and hashes

The legacy navy/gold look and Playfair/Geist font pairing should not be reintroduced.

## Architecture Notes

- Framework: Next.js 16 App Router
- Language: JavaScript only
- Styling: Tailwind CSS v4 using `@theme inline` in `app/globals.css`
- Auth: Clerk v7 through `@clerk/nextjs`
- Database target: Supabase via `@supabase/supabase-js`
- Server-only Supabase access: `SUPABASE_SERVICE_ROLE_KEY`
- Public Supabase env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Fallback mode: in-memory demo store from `lib/ideas.js` when Supabase keys are not configured
- Authorship proof: server-side SHA-256 in `app/submit/actions.js`

## Supabase Schema

SQL files live in `supabase/`:

- `schema.sql` creates `ideas`, `ndas`, `access_requests`, and `mod_emails`
- `seed.sql` inserts all 8 demo ideas with CLX-2026 certificate IDs, SHA-256 hashes, and early 2026 timestamps
- `mod_emails` is seeded with `juwonjeong@gmail.com`

The `ideas` table stores public idea fields plus `tier1_content` and
`tier2_content` JSON. Browser code must never query Supabase directly for idea
rows. All browser reads go through Next.js API routes so private tier fields stay
server-side.

## Security Model

- `/api/ideas` returns sanitized public idea fields only
- `/api/ideas/[id]` returns Tier 0 fields plus viewer request status only
- `/api/ideas/[id]/tier1` returns Tier 1 content only when the signed-in Clerk user has an approved NDA row for that idea
- `/api/ideas/[id]/tier2` returns Tier 2 content only when the signed-in Clerk user has an approved access request row for that idea
- `/api/ledger` and `/mod` are restricted to moderator emails from `mod_emails`, plus the hardcoded first mod in `lib/modConfig.js`
- `/api/ideas/[id]/nda` creates pending NDA requests
- `/api/ideas/[id]/access-request` creates pending Tier 2 access requests
- `/api/dashboard` shows pending founder-review requests and posted ideas for signed-in innovators
- `/api/requests/[kind]/[id]` approves or declines pending NDA/access records

Tier content is no longer CSS-blurred in the initial page. It is not present in
the HTML or JavaScript payload before the relevant server route authorizes access.

## Submission Flow

`/submit` runs its screening animation client-side, then calls the server action
in `app/submit/actions.js`. The server action:

- calculates the quality score from hook length, numeric market size,
  how-it-works length, full-detail length, and contact email format
- assigns verdicts: Approved (85+), Pending Review (60-84), Needs Work (<60)
- generates a server-side SHA-256 hash
- creates a CLX certificate ID
- records ISO and human-readable timestamps
- inserts the idea into Supabase when configured, or the in-memory fallback store in local development

## Current Setup Status

- Supabase dependency installed
- Schema and seed SQL created
- Server-side tier API routes created
- NDA/access request workflow created
- Mod panel and mod-only ledger created
- Server-side submission hashing/certificate created
- `npm run lint` passes
- `npm run build` passes
- Manual route smoke test passed for `/`, `/feed`, `/ideas/calyx-001`, `/submit`, `/dashboard`, `/ledger`, `/mod`, `/sign-up`, `/sign-in`, `/onboarding`
- Unauthenticated tier content checks return 401 and do not expose Tier 1/Tier 2 text
- Unauthenticated ledger/mod checks return access denied
- Production build client assets were scanned; private tier phrases are absent from `.next/static` and only appear in server chunks
- Vercel CLI 54.14.0 is installed

## Pending User Input

To switch from fallback mode to real Supabase, fill `.env.local` with:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Then run `supabase/schema.sql` and `supabase/seed.sql` in the Supabase SQL
editor for the project.

Vercel deployment is not complete yet. After Supabase credentials are available,
deploy with the same Supabase and Clerk environment variables and record the live
URL here.
