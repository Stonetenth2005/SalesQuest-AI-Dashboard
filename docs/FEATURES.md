# SalesQuest Dashboard: Feature Document

> Status: describes the behavior of `main` @ `4682307` ("Added security").
> Purpose: the reference spec for the `refactor/clean-architecture` branch. The refactor
> must keep every feature in this file working, except the items marked **BUG**.

## 1. What the product is

SalesQuest is a live dashboard for a timed sales competition (the "Valentine's Sales Quest",
13–15 Feb). Teams buy stock from a vendor up front, sell it during the event, and upload
payment screenshots as proof. The system checks each proof with OCR, admins audit what
it can't verify, and a leaderboard ranks teams by **profit = approved revenue − committed
deal cost**.

**Stack:** Next.js 16 (App Router), React 19, Tailwind v4, framer-motion, lucide-react,
Supabase (Postgres, Auth with Google OAuth, Storage), tesseract.js for server-side OCR.

## 2. Roles

| Role | How it's determined | Home route |
|---|---|---|
| **Admin** | Email is in the `admins` table | `/admin` |
| **Leader** (team) | Email is in the `leaders` table | `/` |
| **Spectator** | Email is in the `spectators` table | `/spectator` |
| Unauthorized | None of the above | Signed out, sent to `/login?error=unauthorized` |

The role is resolved in this order: admin, then leader, then spectator. Everyone signs in with Google OAuth.

## 3. Features by role

### 3.1 Authentication (all roles)
- **F-AUTH-1** Google sign-in at `/login` and `/spectator/login`. Both redirect to `/auth/callback`.
- **F-AUTH-2** `/auth/callback` exchanges the OAuth code, looks up the role, and redirects to that role's home. Unknown emails are signed out.
- **F-AUTH-3** Login pages show error banners for `?error=unauthorized|auth_failed`.
- **F-AUTH-4** Each page guards itself on the client: pages that don't match the user's role redirect to the right home.
- **F-AUTH-5** Corrupted refresh tokens are detected and the user is signed out.
- **F-AUTH-6** Sign-out from the navbar, admin sidebar, spectator navbar, and blocked overlay.

### 3.2 Leader (team) features
- **F-L-1 Dashboard (`/`)**: a greeting with the team name, plus these widgets:
  - **Sales Status**: approved revenue as bars for each event day (Fr 13, Sa 14, Su 15 Feb), with a grand total.
  - **View Sales Status**: revenue totals split into approved, pending (pending + flagged), and rejected.
  - **Current Profit**: approved revenue minus deal cost. The cost counts only once the deal is **published**.
  - **Action Cards**: "Initialize Vendor Deal" (turned off once a deal exists) and "Submit Sales".
  - **Leaderboard widget**: top 5 teams, with the current team highlighted. Blurred while the leaderboard is hidden.
  - All widgets poll every 15 s.
- **F-L-2 Vendor deal (one-time)**: a modal with dynamic product rows (name, qty, unit cost) and notes. A confirm step shows the total committed cost, then a celebration screen. A team can have only one deal.
- **F-L-3 Submit sales**: a modal pre-filled from the team's remaining inventory. The leader enters qty and selling price per product and must attach **exactly one** screenshot. Overselling is blocked on the client. The screenshot is uploaded to the `proofs` bucket and a SHA-256 hash is computed. The submission is then created with `payment_type = digital`.
- **F-L-4 Inventory page (`/inventory`)**: remaining units per product and the total remaining.
- **F-L-5 Sales status page (`/sales-status`)**: a searchable list of the team's submissions, filterable by all, approved, pending, or rejected.
- **F-L-6 Vendor deals page (`/vendor-deals`)**: shows the committed deal (rows, total, date, published state), or a CTA to create one.
- **F-L-7 Leaderboard page (`/leaderboard`)**: the full ranking with search. Blurred until it's published.
- **F-L-8 Notifications**:
  - The admin's **warning message** to this team and the **global announcement** appear in a popup (`WarningPopup`) and in the navbar notification bell.
  - A message counts as "read" once its text is stored in localStorage (`last_read_warning` / `last_read_global`).
  - Status is polled every 5 s.
- **F-L-9 Blocked overlay**: when an admin blocks the team, a full-screen overlay covers the app and only sign-out is available.

### 3.3 Automated verification (server)
- **F-V-1 OCR pipeline** (`processScreenshot`) runs after each submission:
  1. **Duplicate check**: if the same SHA-256 hash appears on another submission, the submission is flagged and a `fraud_detected` audit log is written.
  2. Tesseract OCR with a 30 s timeout. A timeout flags the submission.
  3. The text is normalized (currency symbols and OCR look-alikes such as S→5 and O→0) and checked for the claimed amount in several formats (`1500`, `1,500`, `1500.00`, …).
  4. A match **auto-approves** the submission. Otherwise it's flagged with a reason. If a "digital" claim has no digital-receipt keywords, it's flagged as a type mismatch.
  5. The OCR amount and flag reason are written to `screenshots`, and the status and comment to `submissions`.
- **F-V-2 Re-sync pending**: an admin button re-runs OCR on every submission still `pending`. Submissions with no screenshot are flagged.

### 3.4 Admin features (`/admin/*`)
- **F-A-1 Command dashboard**: stats for total teams, deals created, submissions needing review (pending + flagged), and approved revenue, plus the last 5 submissions.
- **F-A-2 Publish all (irreversible)**: a confirm modal, then every deal is set to `published = true` and `leaderboard_visible = true`. Running it again does nothing.
- **F-A-3 Submissions audit**: filter by All, Pending/Flagged, Approved, or Rejected. A detail view shows the items, screenshots (zoomable), OCR result, and system comment. The admin can approve or reject with a comment, which records the reviewing admin and writes an audit log. Re-reviewing overrides an earlier auto-approval.
- **F-A-4 Teams management**: a searchable team list with deal, performance (revenue, cost, profit), and inventory. Admins can block or unblock a team and **edit a team's deal** (add, remove, or change product rows, which recomputes the cost and publishes the deal).
- **F-A-5 Inventory monitor**: a global view (committed, sold, and pending per product, across all teams) and a per-team view of remaining stock.
- **F-A-6 Live leaderboard**: auto-refreshes every 10 s and always shows the data, even while it's hidden from teams.
- **F-A-7 Comms center**:
  - Set or clear the global announcement.
  - Set or clear a warning message for each team.
  - Both are audit-logged.
- **F-A-8 Audit log**: the last 50 actions, searchable, with a detail drawer.
- Responsive sidebar with a mobile drawer.

### 3.5 Spectator features (`/spectator/*`)
- **F-S-1 Overview**: team count, a "total revenue" figure (actually the sum of profits; see BUG-12), the top team, aggregated inventory, and a per-team dashboard (`SpectatorDashboard`). Polls every 15 s.
- **F-S-2 Spectator leaderboard**: the full ranking with search. Polls every 15 s.
- **F-S-3 Spectator inventory**: a per-team inventory dashboard.

### 3.6 Cross-cutting UI
- Dark theme with glassmorphism (`.glass`), pink/red accents, the Outfit font, an animated `HeartBackground`, and ambient blur blobs.
- Currency is shown in INR with compact formatting (`₹1.5k`, `₹2.3L`).

## 4. Data model (actual, after the migrations)

| Table / View | Key columns | Notes |
|---|---|---|
| `leaders` | id, team_name, email, status (`pending/verified/blocked`), **warning_message** | `warning_message` comes from `add_warning_col.sql` |
| `admins` | id, email | |
| `spectators` | email | **Not in any SQL file.** It was created by hand in Supabase. |
| `deals` | id, leader_id (unique), committed_cost, creative_notes, published | The `productN_qty/cost` columns are legacy and no longer used |
| `deal_products` | deal_id, product_name, quantity, cost | from `dynamic_schema_update.sql` |
| `submissions` | leader_id, claimed_amount, payment_type, status (`pending/flagged/approved/rejected`), admin_comment, reviewed_by, reviewed_at | |
| `submission_items` | submission_id, **product_name**, quantity, selling_price | `product_type` is legacy |
| `screenshots` | submission_id, image_url, image_hash, ocr_amount, flag_reason | |
| `audit_logs` | admin_id, action, target_type, target_id | |
| `system_settings` | key, value (jsonb) | keys: `leaderboard_visible`, `global_announcement` |
| view `market_inventory` | leader_id, team_name, product_name, remaining_quantity, original_quantity | committed − (pending + flagged + approved) |
| view `leaderboard` | leader_id, team_name, total_approved_revenue, committed_cost, profit | cost counts only when the deal is published |
| Storage bucket `proofs` | public | |

## 5. API surface (current)

| Method & Route | Auth | Purpose |
|---|---|---|
| GET `/api/deal` | leader | Own deal and its products |
| POST `/api/deal/create` | **admin** (see BUG-1) | Create a deal |
| GET `/api/submissions` | leader | Own submissions with items and screenshots |
| POST `/api/submission/create` | leader | Create a submission and start OCR |
| GET `/api/inventory` | any authenticated user | `market_inventory` (leaders see only their own rows) |
| GET `/api/leaderboard` | any authenticated user | Ranking |
| GET `/api/settings` | any authenticated user | `system_settings` |
| POST `/api/upload` | any authenticated user | Upload a proof and return its hash |
| GET `/api/health` | public | Env sanity check |
| GET `/api/debug` | admin | Dumps sample rows |
| GET/PATCH `/api/admin/teams` | GET: any authenticated user (see BUG-3). PATCH: admin | Teams with deal, performance, and inventory; block/unblock |
| POST `/api/admin/deals/update` | admin | Replace a team's deal products |
| GET `/api/admin/stats` | admin | Dashboard stats |
| GET `/api/admin/submissions` | admin | Filtered submissions |
| POST `/api/admin/submission/review` | admin | Approve, reject, or flag |
| GET `/api/admin/sync-pendings` | admin | Re-run OCR |
| GET `/api/admin/inventory` | admin | Global and per-team inventory |
| POST `/api/admin/publish-all` | admin | Publish all deals and the leaderboard |
| GET/POST `/api/admin/comms` | admin | Announcements and warnings |
| GET `/api/admin/audit-logs` | admin | Last 50 logs |
| GET `/auth/callback` | public | OAuth exchange and role redirect |

## 6. Known bugs and risks found during the review

| # | Severity | Issue | Where |
|---|---|---|---|
| BUG-1 | **High** | Leaders **can't create vendor deals**. The leader's `VendorDealModal` calls `/api/deal/create`, which the last commit made admin-only. | `api/deal/create/route.ts` |
| BUG-2 | **High** | `authenticateUser()` treats **any signed-in Google user** as a spectator; it never checks the `spectators` table. Any Google account can call `/api/leaderboard`, `/api/settings`, `/api/inventory`, `/api/upload`, and `/api/admin/teams`. | `utils/auth.ts` |
| BUG-3 | **High** | `GET /api/admin/teams` only requires login, so leaders can read every team's email, deal, and performance. | `api/admin/teams/route.ts` |
| BUG-4 | **High** | The hidden leaderboard is only **blurred in the UI**. The real data is still returned to leaders. | `api/leaderboard`, `Leaderboard.tsx` |
| BUG-5 | **High** | Upload `path` comes from the client and uses `upsert: true`, so a user can overwrite another team's proof file. | `api/upload/route.ts` |
| BUG-6 | Med | No server-side validation on submissions: negative or zero qty and price are allowed, products are never checked against the deal, and overselling is checked only on the client. | `api/submission/create` |
| BUG-7 | Med | The duplicate check uses `.maybeSingle()`. With 2+ earlier duplicates it **errors, returns null, and the fraud check is skipped**. | `utils/ocr.ts` |
| BUG-8 | Med | OCR runs fire-and-forget after the response is sent. On serverless hosts the function may be killed, leaving the submission `pending` forever (which is why the "sync pendings" workaround exists). | `api/submission/create` |
| BUG-9 | Med | Creating a deal isn't atomic. If inserting the products fails, a deal header with no products is left behind, and the "one deal" rule then blocks a retry. | `api/deal/create` |
| BUG-10 | Med | The submissions page sends a hard-coded mock `admin_id`, and the review route has a `77777777-…` mock-admin special case. Both are dead or unsafe code. | `admin/submissions/page.tsx`, review route |
| BUG-11 | Med | The filter `.or(email.ilike.${email},…)` puts the raw email into a PostgREST filter. `ilike` treats `_` and `%` as wildcards, and commas break the filter. | `DealContext`, callback, pages |
| BUG-12 | Low | The spectator overview's "Total Revenue" sums **profit**, and "Items Sold" sums **committed** quantity. | `spectator/page.tsx` |
| BUG-13 | Low | Audit logs for comms, teams, deals, and publish don't record `admin_id`. | several admin routes |
| BUG-14 | Low | The global announcement is saved as `JSON.stringify(message)` into jsonb, so the string is double-encoded. | `api/admin/comms` |
| BUG-15 | Low | Errors are reported with `alert()`. `fetch` results aren't checked with `res.ok` in several places. `any` is used everywhere. | many |
| BUG-16 | Low | `schema.sql` is out of date compared with the real DB: it's missing `deal_products`, `spectators`, `warning_message`, and `submission_items.product_name`, and it creates the old `market_inventory`. Two SQL files are UTF-16 encoded. | root `*.sql` |
| BUG-17 | Low | Four widgets each poll `/api/submissions` every 15 s on their own. `DealContext` also polls every 5 s with 2 queries. | leader dashboard |
| BUG-18 | Low | Root debug scripts (`check_db.ts`, `diagnose.js`, `test_ocr.js`) and unused dependencies (`canvas`, `image-hash`, `crypto`, `shadcn-ui`). | root |
