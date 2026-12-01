# Reuse Inventory & Refactor Plan

Branch: `refactor/clean-architecture`. Feature spec: [FEATURES.md](./FEATURES.md).

Rule: **anything that works is moved and cleaned up, not rewritten.** The UI markup and
Tailwind styling stay pixel-identical unless a bug requires a change.

## 1. What can be reused

Legend: ✅ reuse as is · ♻️ reuse after a refactor (extract, type, dedupe) · 🗑️ remove

### 1.1 Backend / server
| Item | Verdict | Notes |
|---|---|---|
| `utils/supabase/admin.ts`, `server.ts`, `client.ts` | ✅ | Move to `lib/supabase/*`. Add `import "server-only"` to admin.ts. |
| `utils/auth.ts` (`requireAuth/Admin/Leader`) | ♻️ | Keep the API. Add a real spectator check (BUG-2), one shared role resolver, and a `withRole()` route wrapper that removes ~20 copies of the auth and try/catch boilerplate. |
| `utils/ocr.ts` amount-matching logic | ♻️ | Split it into a **pure** `matchAmount(text, amount)` and `detectDigitalReceipt(text)` (unit-testable) and a `verifySubmission()` that does the DB work. Fix the duplicate query (BUG-7). |
| Each API route's business logic | ♻️ | Move it into `server/services/*` (deals, submissions, inventory, leaderboard, teams, comms, settings, audit). Routes become thin. |
| Audit-log inserts (about 9 copies) | ♻️ | One `audit.log({adminId, action, targetType, targetId})`. |
| `leaderboard_visible` lookups (4 copies) | ♻️ | One `settings.isLeaderboardVisible()`. |
| Revenue math `qty * selling_price` (6 copies) | ♻️ | One `lib/domain/money.ts` (`submissionTotal`, `dealCost`). |
| `/api/debug` | 🗑️ | Exposes data. Replaced by `/api/health`. |
| Root `check_db.ts`, `diagnose.js`, `test_ocr.js` | 🗑️ | Ad-hoc scripts. |

### 1.2 Client state / data
| Item | Verdict | Notes |
|---|---|---|
| `DealContext` | ♻️ | Split into `SessionProvider` (role, leader profile, block/warn/announcement polling) and a `useDeal()` hook. Remove the inline `.or(email.ilike…)` filter (BUG-11). Map the deal DTO in one function instead of two. |
| Repeated `fetch → json → if !error` pattern (about 25 places) | ♻️ | One `apiFetch<T>()` that checks `res.ok` and throws a typed error. |
| `/api/submissions` fetched by 4 widgets | ♻️ | One `useMySubmissions()` hook with a single poll. The widgets read from it (BUG-17). |
| Polling `setInterval` in about 10 components | ♻️ | One `usePolling(fn, ms)` hook. |
| Client role checks copied into 6 pages | ♻️ | One `useRoleGuard('admin' \| 'leader' \| 'spectator')` that uses a server `/api/me` endpoint instead of client-side table queries. |
| `formatCurrency` (5 slightly different copies) | ♻️ | `lib/format.ts`: `formatINR(value, {compact, signed})`. |

### 1.3 UI components
| Component | Verdict | Notes |
|---|---|---|
| `HeartBackground`, `BlockedOverlay`, `WarningPopup` | ✅ | Keep the markup. WarningPopup and Navbar share the "read" logic through a `useReadReceipt()` hook. |
| `Navbar`, `AdminSidebar`, `SpectatorNavbar`, `AdminNavbar` | ♻️ | Keep the markup and share a `SignOutButton`. `AdminNavbar` is unused (`AdminSidebar` replaced it), so 🗑️ after checking. |
| `SalesStatus`, `ViewSalesStatus`, `CurrentProfit`, `ActionCards` | ✅ | Keep the markup. The data comes from the shared hook. Event days become a config constant. |
| `Leaderboard` (widget) and the 3 leaderboard pages | ♻️ | Shared `useLeaderboard()`. Keep each page's UI. |
| `VendorDealModal`, `SubmitSalesModal` | ✅ | Keep the UI and move the API calls into hooks or services. Add validation feedback. |
| Admin pages (dashboard, submissions, teams, inventory, leaderboard, comms, audit log) | ✅ | Keep the UI. Swap the inline fetches for typed API helpers. Replace `alert()` with an inline error. |
| Spectator pages and `SpectatorDashboard` | ✅ | Fix the wrong aggregates (BUG-12) and the guard. |
| Login pages (2 near-identical copies) | ♻️ | One `<GoogleLoginCard variant>` component. |
| `globals.css` theme tokens and utilities | ✅ | |

### 1.4 Database
| Item | Verdict | Notes |
|---|---|---|
| `schema.sql` + 7 patch files | ♻️ | Consolidate into `supabase/migrations/0001_init.sql` (a full, current schema that includes `spectators`, `deal_products`, `warning_message`, and the latest views) plus `0002_create_deal_rpc.sql` (an atomic deal-creation function for BUG-9). Keep `seed.sql`. Archive the old files in `supabase/legacy/`. |

## 2. Target structure

```
src/
  app/                      # routes only: thin pages + thin API handlers
    (leader)/ …             # same URLs as today
    admin/ …
    spectator/ …
    api/ …                  # each handler = withRole(...) + service call
  components/
    leader/  admin/  spectator/  shared/   # same components, grouped by role
  hooks/                    # usePolling, useMySubmissions, useLeaderboard, useRoleGuard, useReadReceipt
  context/SessionContext.tsx
  lib/
    supabase/{admin,server,client}.ts
    api-client.ts           # apiFetch<T>
    format.ts               # formatINR
    domain/{types.ts,money.ts,constants.ts}
  server/
    auth.ts                 # resolveRole, withRole
    http.ts                 # json/error helpers, request validation
    services/{deals,submissions,inventory,leaderboard,teams,comms,settings,audit,storage}.ts
    ocr/{matcher.ts (pure), verify.ts}
supabase/migrations/…
docs/…
```

URLs, request and response shapes, and DB tables stay **compatible**, so the branch can deploy
against the existing Supabase project. The one required DB change is the optional
`create_deal` RPC, which falls back to a compensating delete if the RPC is missing.

## 3. Bug-fix plan (mapped to FEATURES.md §6)

| Bug | Fix |
|---|---|
| BUG-1 | `/api/deal/create` lets a leader create **their own** deal (the leader_id comes from the session). Admin edits stay on `/api/admin/deals/update`. |
| BUG-2 | `resolveRole()` checks `admins` → `leaders` → `spectators`, using case-insensitive exact email equality. An unknown user gets a 403. |
| BUG-3 | `/api/admin/teams` GET: admin full data. A new `/api/spectator/teams` (admin + spectator) returns the same shape **without emails**. Leaders get a 403. |
| BUG-4 | `/api/leaderboard` returns `{visible:false, rows:[]}` to leaders while the leaderboard is hidden (admins and spectators always see it). The UI keeps the blurred placeholder. |
| BUG-5 | The server builds the upload path itself: `${leaderId}/${uuid}.${ext}`, with no upsert. It also enforces an image MIME type and a size limit. |
| BUG-6 | Server validation: qty > 0, price ≥ 0, product must be in the leader's deal, qty ≤ remaining. |
| BUG-7 | Duplicate lookup uses `.limit(1)` instead of `maybeSingle`. |
| BUG-8 | OCR is awaited, with its own timeout, before the response returns (or uses `after()` from `next/server`). Sync-pendings stays as a safety net. |
| BUG-9 | Use the RPC, or delete the header if inserting the products fails. |
| BUG-10 | Remove the mock admin ID and the special case. |
| BUG-11 | Role lookup happens server-side only, with `.ilike('email', escaped)` or lower-cased equality. |
| BUG-12 | Spectator stats use the real approved revenue and sold quantities. |
| BUG-13 | `audit.log` always takes the session's admin id. |
| BUG-14 | Store the raw string. When reading, accept both the legacy double-encoded value and the new one. |
| BUG-15 | `apiFetch` + typed DTOs + an inline error UI. |
| BUG-16 | Consolidated migration. |
| BUG-17 | One shared submissions poll. DealContext polls once every 10 s through `/api/me`. |
| BUG-18 | Delete the scripts and unused dependencies. |

## 4. Execution phases (one commit each, build + lint green after each)

1. **Foundation**: `lib/` (supabase, format, domain types, api-client) and `server/` (auth, http, audit). No behavior change.
2. **API layer**: services and thin routes. Fixes BUG-1–11 and BUG-13–14.
3. **Client state**: SessionContext and hooks. Pages and components switch to them (BUG-15, BUG-17).
4. **Components/pages**: regroup by role, dedupe the login pages and sign-out, fix the spectator stats (BUG-12).
5. **DB & cleanup**: consolidated migrations, delete dead files and dependencies, update the README.
6. **Verify**: `npm run build`, `npm run lint`, unit tests for the OCR matcher and the money/format helpers, and a manual smoke test of each role's flows against FEATURES.md.

## 5. Open questions for the owner
1. Should leaders still create their own deals (pre-security behavior), or is it now meant to be admin-only? (The plan assumes **leaders create their own deal**.)
2. Can spectators see team emails? (The plan says **no**.)
3. Is a new Supabase migration (the `create_deal` RPC) acceptable, or must the branch work with zero DB changes? (The plan has a fallback either way.)
4. Should the hard-coded event days (13–15 Feb) become a configurable setting?
