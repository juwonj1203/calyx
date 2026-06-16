@AGENTS.md

# Calyx — Project Context

## What Calyx Is

Calyx is a front-end demo of a secure idea marketplace built as a STEM proposal.
The name comes from the calyx — the protective outer layer of a flower bud that
shields new growth until it's ready to bloom. Tagline: **"Where ideas bloom on
your terms."**

The core concept is **tiered disclosure**: innovators post ideas and reveal only
as much detail as trust warrants — Tier 0 is public, Tier 1 requires an NDA,
Tier 2 requires formal interest. Every idea gets a cryptographic authorship hash
at submission time. Investors browse, filter, and request access tier by tier.
Innovators manage access from a personal dashboard.

Authentication is handled by **Clerk** (`@clerk/nextjs` v7). Sign-up includes a
custom role-selection screen; the chosen role is persisted to Clerk public
metadata so it survives sign-out and new devices. Idea persistence, NDA records,
access requests, and moderator emails are designed for Supabase, with an
in-memory fallback store used only when Supabase environment variables are not
configured locally.

---

## Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 16 (Turbopack) | App Router only — no Pages Router |
| Language | JavaScript only | No TypeScript anywhere |
| Styling | Tailwind CSS v4 | `@theme inline` in `globals.css`, no `tailwind.config.js` |
| Fonts | `next/font/google` | Space Grotesk (headings/logo), Hanken Grotesk (body), Space Mono (labels/hashes) |
| Auth | Clerk `@clerk/nextjs` v7.5.2 | `ClerkProvider` in layout, `proxy.js` middleware |
| Persistence | Supabase | Fallback demo store when Supabase env vars are missing |
| Crypto | Node crypto | Server-side SHA-256 in `app/submit/actions.js` |
| Animations | IntersectionObserver | `RevealOnScroll` component + CSS keyframes |

---

## File Map

```
app/
  layout.js                      Root layout — ClerkProvider, fonts, Nav, Footer
  page.js                        Landing page (server component)
  providers.jsx                  RoleProvider wrapper (client)
  globals.css                    Tailwind @theme tokens + calyx-fade-in keyframe
  sign-in/[[...sign-in]]/
    page.jsx                     Clerk sign-in form on warm cream background
  sign-up/
    page.js                      Custom role-selection → Clerk <SignUp>
  onboarding/
    page.js                      Post-sign-up: sets role, calls /api/set-role, redirects
  feed/
    page.js                      Filterable idea grid
    layout.js                    metadata: "Browse Ideas — Calyx"
  ideas/[id]/
    page.js                      Three-tier idea detail page
    layout.js                    metadata: "Idea — Calyx"
  submit/
    page.js                      Idea submission form
    layout.js                    metadata: "Post an Idea — Calyx"
  ledger/
    page.js                      Full idea table
    layout.js                    metadata: "Ledger — Calyx"
  verify/
    page.js                      Investor verification form
    layout.js                    metadata: "Get Verified — Calyx"
  dashboard/
    page.js                      Innovator dashboard
    layout.js                    metadata: "Innovator Dashboard — Calyx"
  api/
    ideas/
      route.js                   GET public ideas
      [id]/
        route.js                 GET public idea + viewer access status
        tier1/route.js           GET Tier 1 content after approved NDA
        tier2/route.js           GET Tier 2 content after approved access request
        nda/route.js             POST pending NDA request
        access-request/route.js  POST pending Tier 2 access request
    dashboard/
      route.js                   GET innovator ideas + pending access requests
    ledger/
      route.js                   GET mod-only authorship table
    mod/
      status/route.js            GET current user's mod status
    mods/
      route.js                   GET/POST/DELETE mod emails
    requests/[kind]/[id]/
      route.js                   PATCH approve/decline NDA/access request
    set-role/
      route.js                   POST — writes role to Clerk publicMetadata

components/
  Nav.jsx                        Sticky nav — logo, links, role pill, Clerk auth
  Footer.jsx                     Footer — columns, tagline, copyright
  IdeaCard.jsx                   Feed card with stagger animation
  RevealOnScroll.jsx             IntersectionObserver fade-up wrapper

lib/
  RoleContext.jsx                Role state — reads Clerk metadata, falls back to localStorage
  ideas.js                       Seed data (8 ideas) + public/private mapping helpers
  serverIdeas.js                 Supabase/fallback idea, NDA, access request queries
  supabase/server.js             Server-only Supabase admin client
  modConfig.js                   First moderator email
  serverMods.js                  Mod list and access helpers
  serverAuth.js                  Clerk user helper for API routes
  authorship.js                  Legacy client helper, not used for submission hashing
  qualityGate.js                 Legacy client scoring helper; server action is authoritative

proxy.js                         Clerk middleware (Next.js 16 name for middleware.js)
.env.local                       Clerk keys + routing env vars
README.md                        Project context and implementation notes
CALYX.md                         Short canonical project brief
```

---

## Pages

| Route | Description |
|---|---|
| `/` | Server component — hero, problem/solution, tier explainer, "who it's for" split, CTA |
| `/sign-in/[[...sign-in]]` | Clerk sign-in form centered on warm cream background |
| `/sign-up` | Two-step: (1) role cards (Young Innovator / Investor Company), (2) Clerk `<SignUp>` form |
| `/onboarding` | Reads `calyx_pending_role`, calls `setRole()`, fires `POST /api/set-role`, redirects after 1.5 s |
| `/feed` | Filterable idea grid — type + sector filters, 6-card loading skeleton, staggered fade-in |
| `/ideas/[id]` | Three-tier detail — Tier 0 public only at first render; Tier 1/Tier 2 content fetched from server routes after approved access |
| `/submit` | Multi-section form — screening animation, server-side SHA-256 submission action, authorship certificate overlay; investors are blocked with a redirect prompt |
| `/ledger` | Mod-only authorship table — cert ID, hook, sector, type, shortened hash, timestamp |
| `/mod` | Mod-only email management panel backed by Supabase `mod_emails` |
| `/verify` | Investor verification form — name, org, role, sectors; 2 s animation; updates `isVerified` in RoleContext |
| `/dashboard` | Innovator-only — stat strip (ideas/T1 requests/T2 requests), posted idea rows, pending access request rows with Approve/Decline |
| `/api/set-role` | POST API route — writes `role` to Clerk `publicMetadata` for the authenticated user |

---

## Authentication (Clerk)

### Setup

- Package: `@clerk/nextjs` v7.5.2
- App ID: `app_3F9y1iHrRX7k6gbbUpI5YylgRNy`
- `<ClerkProvider>` wraps the full app in `app/layout.js`
- Middleware: `proxy.js` — exports `clerkMiddleware()` from `@clerk/nextjs/server`

### Sign-up flow

```
/sign-up — step 1 (role selection)
  user clicks "Sign up as Innovator" or "Sign up as Investor"
  → localStorage.setItem("calyx_pending_role", "innovator" | "investor")
  → step state = "clerk"

/sign-up — step 2 (Clerk form)
  <SignUp forceRedirectUrl="/onboarding" />
  Clerk creates account → redirects to /onboarding

/onboarding
  1. reads calyx_pending_role from localStorage
  2. resolvedRole = pending === "innovator" ? "innovator" : "investor"
  3. setRole(resolvedRole)           → updates RoleContext in memory
  4. localStorage.removeItem("calyx_pending_role")
  5. fetch("POST /api/set-role", { role })   → writes to Clerk publicMetadata
  6. setTimeout(1500ms) → router.push(
       role === "innovator" ? "/submit" : "/feed"
     )
```

Step 5 is fire-and-forget — a network failure is non-fatal. The role is already
set locally from step 3, so the user lands correctly regardless.

### Sign-in flow (returning user)

Clerk redirects to `/feed` (via `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`).
`RoleContext` detects `user.publicMetadata.role` via `useUser()` and applies it,
overriding any stale localStorage value. The user's original role is restored
automatically without any extra redirect.

### Role persistence architecture

`lib/RoleContext.jsx` uses `useUser()` from Clerk:

```js
const { user, isLoaded } = useUser();

useEffect(() => {
  if (!isLoaded) return;
  if (user) {
    const clerkRole = user.publicMetadata?.role;
    const local = loadFromStorage();
    setState({
      ...local,           // preserves isVerified, verifiedName, etc.
      role: (clerkRole === "innovator" || clerkRole === "investor")
        ? clerkRole
        : local.role,     // fallback to localStorage if metadata missing
    });
  } else {
    setState(loadFromStorage());   // signed out — localStorage only
  }
}, [isLoaded, user]);
```

Priority: **Clerk metadata > localStorage > default ("investor").**
Non-role fields (`isVerified`, `verifiedName`, `verifiedOrg`, `interestedSectors`)
always come from localStorage.

### `POST /api/set-role` route

File: `app/api/set-role/route.js`

```js
import { auth, clerkClient } from "@clerk/nextjs/server";

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { role } = await request.json();
  if (role !== "innovator" && role !== "investor")
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });

  const client = await clerkClient();
  await client.users.updateUserMetadata(userId, { publicMetadata: { role } });
  return NextResponse.json({ success: true });
}
```

Returns 401 if no session, 400 if role value is unexpected, 200 on success.

### Nav auth controls (`components/Nav.jsx`)

Uses `useAuth()` — **not** `<SignedIn>` / `<SignedOut>` (removed in Clerk v7):

```jsx
const { isSignedIn, isLoaded } = useAuth();

{isLoaded && !isSignedIn && (
  <>
    <SignInButton mode="modal"><button>Sign In</button></SignInButton>
    <SignUpButton mode="redirect"><button>Sign Up</button></SignUpButton>
  </>
)}
{isLoaded && isSignedIn && <UserButton afterSignOutUrl="/" />}
```

Do **not** pass `redirectUrl` to `<SignUpButton>` — it leaks to the DOM.
Routing is handled by `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up` in `.env.local`.

### Roles

| Value | UI label | Can post | Can unlock tiers |
|---|---|---|---|
| `"innovator"` | "Young Innovator" | Yes | No — sees lock message in place of NDA/Interest |
| `"investor"` | "Investor / Company" | No — blocked at `/submit` | Yes |

The nav role toggle pill switches roles locally (does not re-write Clerk metadata).
It is a demo shortcut; sign-up is the canonical role-setting path.

### Clerk v7 API reference

| Need | What to use |
|---|---|
| Auth state in client component | `useAuth()` → `{ isSignedIn, isLoaded }` |
| User object + metadata | `useUser()` → `{ user, isLoaded }` |
| Sign-in / sign-up buttons | `SignInButton`, `SignUpButton`, `UserButton` |
| Server-side auth | `auth()` from `@clerk/nextjs/server` |
| Server-side user update | `clerkClient()` from `@clerk/nextjs/server` |
| `SignedIn` / `SignedOut` | **Do not exist in v7** — use `useAuth()` instead |

---

## Three-Tier Disclosure System

| Tier | Gate | What it reveals |
|---|---|---|
| **Tier 0** — Public | None | Type, sector, hook, market size, stage |
| **Tier 1** — NDA | Investor signs NDA modal | How it works, why existing solutions fail, innovator background & credentials, early evidence |
| **Tier 2** — Interest | Investor expresses formal interest | Full technical/business detail, asking terms, roadmap, direct contact |

State machine per idea detail page: `"locked" → "pending" → "approved"` for each
tier, held in component state (resets on page reload — intentional for demo).
Tier 2 approved shows a diagonal watermark with the viewer's verified name + date.
