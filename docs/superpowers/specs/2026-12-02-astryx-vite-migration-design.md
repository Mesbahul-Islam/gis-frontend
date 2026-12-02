# Design: Rebuild gis-frontend as a Vite + Astryx app

Date: 2026-12-02
Status: approved by the owner on 2026-12-02

## Why

- The owner dislikes how the current app looks. Every screen should be built from Astryx components, which look better and switch themes from one place.
- Next.js was chosen out of familiarity, not need. The app uses no server features:
  - 75 files are `"use client"`, and every page loads its data in the browser with `useEffect`.
  - The only Next.js parts in use are file routing, `next/link`, `next/navigation`, one Google font and the `/api/proxy` route.

  It has become a maintenance burden.
- A plain React single-page app is simpler to run, build and maintain.

## Goals

- A new React app, built with Vite, that replaces the Next.js app in this repo.
- **Same screens, new look:** all 42 current pages (listed below) keep the same URLs, navigation, features and data. Only the components and styling change.
- All UI is built from Astryx components and its theme. No custom CSS classes, no `style={{…}}`, and no raw hex or pixel values (see the Astryx rules in `AGENTS.md`).
- Theme changes happen in one place, the Astryx theme. Start with `theme-neutral`.
- English and Finnish keep working exactly as now, including the `app-lang` setting and the `Accept-Language` header sent to the API.
- A **living migration plan** in the repo says which pieces are done, in progress or not started. Several agents may work from it at the same time, so it must say who is working on what and keep each agent to its own files.

## Non-goals

- Reorganizing screens, merging pages or changing navigation. That comes after the migration, area by area.
- Any backend change. The new app uses the existing FastAPI API exactly as it is.
- Migrating the teammate's fork (`new-new-gis`). The owner coordinates that.
- Server-side rendering or SEO.
- Deploying the new app. It runs locally on the owner's machine, and the owner reviews it there. No new Vercel project.

## Anti-goals (would count as failure even if it runs)

- A page that looks like the old app because old `globals.css` classes, inline styles or hand-made layout `<div>`s were carried over.
- A page that loses a feature or a field the old page had.
- Any garden data leaving this machine. That rules out:
  - calls to the production API;
  - pointing the backend at a remote database;
  - sending records to outside services.
- Parallel agents overwriting each other's work, or the plan file drifting away from what is actually done.

## Constraints

- **Nothing is pushed to `master`.** Pushing to other branches is allowed.
- **The Next.js app can be removed completely.** It is not in production use; it is itself still in testing. Its code stays on `master` as the reference for what each page does.
- **No data leaves this machine.** The frontend talks only to the local backend. The production API (`https://web-database-six.vercel.app/api`) is never called during the migration. The Render deployment is retired; never reference it.
- **Local backend, local SQLite file only.** See "Local backend" below. The backend's database setup is not changed.
- **Auth:**
  - A JWT is stored in `localStorage` under `garden_token` and sent as `Authorization: Bearer`.
  - A 401 response logs out and sends the user to `/login`.
  - `GET /auth/users/me` returns `{ username, role_name }`. Roles are `admin`, `staff` and `user`.
  - The admin page shows only for admins.
- Some sidebar items are public (shown when logged out); others need login. Keep the same rules as the old `components/layout/Sidebar.tsx`.
- The backend's validation rules from the old `AGENTS.md` still apply: primary keys are sent as `0` on create (422 otherwise).
- Astryx is pre-1.0 (0.7.17). Pin the exact version and upgrade on purpose with `astryx upgrade`.
- npm 11 blocks package install scripts by default. Astryx's only ones print a reminder, so nothing needs approving.

## Approaches considered

1. **Build in this repo (chosen).**
   - First plan: a `web/` folder next to the old app.
   - Since the owner said the Next.js app can be removed, the new app replaces it at the repo root on the migration branch. `master` keeps the old app untouched as the reference.
   - Keeps one repo and its history, and the teammate keeps pulling the same repo.
2. **Separate new repo.** Cleanest start, but it loses history, moves the teammate to a new repo and means keeping two repos in sync.
3. **`web/` folder kept next to the old app until the end.** Needed only if the old app had to keep running. It doesn't, and this option adds config to stop the two apps clashing (type check, lint, two `package.json` files).

## Decisions made with the owner

- Drop Next.js for a plain React app built with Vite.
- Astryx components for all UI, starting with the neutral theme.
- Same screens, same URLs, new look. Reorganizing comes later.
- Build in this repo. The Next.js app may be removed completely.
- Keep a migration plan with progress in the repo, updated as work happens, so parallel agents can follow it.
- Never push to `master`. Other branches are fine.
- Test against the local backend, run with `fastapi dev`, using the local SQLite file. Never uncomment `DATABASE_URL` in the backend's `.env`, and never change how the backend picks its database.
- No data leaves this machine.
- The owner reviews the app locally. No Vercel project.

## Technical calls (made by Claude; the owner can override)

- **New app at the repo root, on the migration branch.** The foundation task deletes the Next.js app on `migration/astryx` and creates the Vite app in its place.
  - It removes `app/`, `components/`, `hooks/`, `next.config.ts`, `next-env.d.ts`, `.next/`, `globals.css` and the Next-specific dependencies.
  - It rebuilds `package.json`, `tsconfig.json` and `eslint.config.mjs` for Vite.
  - The old app stays readable on `master`: agents read old pages with `git show master:<path>`, or open a read-only worktree of `master` if they need to run the old app for comparison.
  - This replaces the earlier `web/` folder idea.
- **Routing:** React Router (data router, `createBrowserRouter`). Same URL paths as today, including `/` redirecting to `/home`.
- **Data loading:** TanStack Query.
  - Each area gets query and mutation hooks around the existing `lib/api/*` functions, replacing the per-page `useEffect` loading code.
  - Saving a record invalidates the related queries so lists refresh.
- **Styling setup:** Astryx's Vite + Tailwind setup (its `example-vite-tailwind` app is the reference).
  - `reset.css` and `astryx.css` are imported once.
  - The theme is connected with `npx astryx theme add neutral`.
  - Next.js links are replaced by Astryx's `LinkProvider`, wired to React Router's `Link`.
- **API access:** the app keeps calling relative `/api/proxy/...`, so `apiFetch` barely changes and no CORS change is needed.
  - Vite's dev server proxies `/api/proxy` to `VITE_GARDEN_API_URL`, defaulting to the local backend at `http://127.0.0.1:8000/api`.
  - No `.env` file in the frontend points at the production API.
- **Code carried over:** these stay and are cleaned of Next-only bits (`"use client"`, the `typeof window` server branches, `process.env.NEXT_PUBLIC_*`):
  - `lib/api/*`, `lib/types.ts`, `lib/reports/*`
  - `locales/*`
  - `contexts/LanguageContext.tsx`
- **Astryx's own text** (built-in labels such as "Close") follows the app language: when `LanguageContext` changes language, it also sets the Astryx locale (`astryx docs internationalization`).
- **Font:** use the theme's font. Poppins (currently loaded via `next/font`) is dropped unless the owner asks for it, because the theme owns typography.
- **Old shared components map to Astryx:**
  - `Modal` → `Dialog`.
  - `SearchableSelect` and `AutocompleteSearch` → `Selector`, or Astryx's search/combobox component.
  - Tables → `Table`.
  - `Pagination` → Astryx pagination.
  - Sidebar and the page frame → `AppShell`.
  - Date inputs → Astryx's date field.
  - Read-only detail cards → Astryx's description or list components.

  Each agent checks the exact component with `npx astryx component <Name>` before using it.
- **Agent rules:**
  - `AGENTS.md` is rewritten for the new app: the Astryx block plus the still-valid project rules (API client, `0` primary keys, translations, dates).
  - The old styling rules (`.btn-primary`, `.card`, `Modal`, `globals.css`) are removed.
  - `CLAUDE.md` keeps only `@AGENTS.md`.
  - `GEMINI.md` is deleted.
  - Exact Astryx versions are pinned in `package.json` (no `^`).
- **One git worktree per agent:** parallel agents on the same machine each work in their own git worktree on their own task branch, never in a shared checkout.
- **Checks per task:** these must pass:
  - `npm run build` (type check plus Vite build)
  - `npm run lint`
  - `npx astryx doctor --built dist`

  Each migrated page is also compared side by side with the old page in a browser: same fields, same actions, same data. No automated test suite exists today, and none is required for this migration.

## Local backend (decided with the owner)

- **Where:** `/home/mesbahul/Documents/newest_wunikko/api`, with its own `.venv` (Python 3.12). Start it with `fastapi dev` from that folder, on port 8000. All routes are under `/api`.
- **Database:** while `DATABASE_URL` stays commented out in the backend's `.env`, the backend uses the local SQLite file `sqlite-backup/puutarhakanta2005.sqlite`. That logic already exists in `app/core/config.py`.
  - Agents never uncomment `DATABASE_URL`, never set it in the environment, and never change the backend's code or config.
  - Agents always use this local file.
- **Writes during testing go to that file.** To keep it tidy:
  - Before testing starts, the foundation agent makes one backup copy of the file on this machine, next to the original, with a dated name. It is never committed or uploaded.
  - Agents name test records clearly (for example, starting with `TEST`) and delete them when finished.
- **Test logins:**
  - The file has 13 real users (1 admin, 2 staff, 10 users), whose passwords agents don't know.
  - The foundation agent adds two test accounts, one `admin` and one `user`, directly to the local file. It hashes their passwords with the backend's own password helper, so they log in through the normal `/auth/token` route.
  - The logins are written to `.env.test.local` in the frontend repo, which is ignored by git. Passwords are never committed, written into the plan or shown in chat.
- **Owner review:** run `fastapi dev` in the backend folder and `npm run dev` in the frontend repo, then open the local address.

## The migration plan and parallel work

The plan lives at `docs/superpowers/plans/2026-12-02-astryx-vite-migration.md`. It holds the task list and a **progress table**, one row per task, with these columns:
- status: `todo`, `in progress`, `done` or `blocked`
- who is working on it (the agent or session name)
- date
- notes

**Branches: nothing is ever pushed to `master`.**
- All migration work collects on one integration branch, `migration/astryx`, created from `master`. Only the owner merges it into `master`.
- Each task gets its own branch from `migration/astryx`, named `migration/<task-id>` (for example `migration/suppliers`). Code is committed and pushed there.
- When a task's checks pass, the agent pulls the latest `migration/astryx`, merges its task branch in, resolves any conflicts and pushes.

How agents use the plan:
1. **Claim before starting.** On `migration/astryx`, set your row to `in progress` with your name, then commit and push that one-line change before creating your task branch.
   - If someone else has already claimed the row, pick another one.
   - If the push is rejected, pull and check again: someone may have claimed it first.
2. **Only touch your area's files.** The foundation creates one folder per area under `src/features/<area>/` and one route file per area. A page task changes only its own area's folder, its route file and `locales/*_<area>.ts`.
   - Anything shared (the shell, the sidebar, shared components, the API client) belongs to the foundation, or to a task marked "shared" that one agent claims at a time.
3. **Update your row when finished.** Note any differences from the old page and any follow-ups. Commit the plan change on the task branch, so it lands in `migration/astryx` with the work.
4. **Edit only your own row,** so parallel edits to the plan rarely conflict. If they do, keep both changes.

### Phases

0. **Foundation** (one agent, in order; nothing else starts until it's done):
   - Back up the local SQLite file and add the two test logins (see "Local backend").
   - Remove the Next.js app and create the Vite app at the repo root.
   - Wire Astryx, the theme and Tailwind.
   - Set up:
     - the router, with one route module per area;
     - TanStack Query;
     - the kept `lib`, locales and language context;
     - the dev proxy.
   - Build login, the logout and 401 handling, and route guards for logged-in and admin-only pages.
   - Build `AppShell` with the full sidebar, including the taxon and acquisition sub-navigation.
   - Add any shared wrappers the areas need.
   - Rewrite `AGENTS.md` for the new app.
   - Every route starts as a placeholder page, so each area task only replaces its own placeholders.
1. **Areas** (can run in parallel, one agent per row):
   - Suppliers (4 pages).
   - Taxa A: list, new, detail and edit.
   - Taxa B: detail sub-pages, split into groups of about 4–6 pages.
   - Acquisitions A: list, new and detail.
   - Acquisitions B: sub-pages, including department/tarkastusmerkintä and inspections.
   - Placements (`osastolla`).
   - Reports.
   - Home, profile and admin.
2. **Finish** (owner involved):
   - Check every page against the old app on `master`.
   - Remove leftover test records from the local SQLite file.
   - The owner reviews the new app locally and approves it.
   - The owner merges `migration/astryx` into `master`.
   - Deployment is a separate later step, not part of this migration.

### Pages in scope (42)

- **Top level:** `/login`, `/home`, `/profile`, `/admin`, `/osastolla`, `/reports`
- **Suppliers:** `/suppliers`, `/suppliers/new`, `/suppliers/:id`, `/suppliers/:id/edit`
- **Taxa:**
  - `/taxa`, `/taxa/new`, `/taxa/:id`, `/taxa/:id/edit`
  - Sub-pages under `/taxa/:id/`:
    - `properties`, `cultivation`, `global-distribution`, `finland-distribution`
    - `original-habitat`, `finnish-habitat`, `planned-habitat`
    - `environmental-indicator`, `protections`, `agreements`, `plant-uses`
    - `other-names`, `synonyms`, `samples`
    - `acquisitions/new`, `acquisitions/:acqId/edit`
- **Acquisitions:**
  - `/acquisitions`, `/acquisitions/new`, `/acquisitions/:id`
  - Sub-pages under `/acquisitions/:id/`:
    - `actions`, `alkuperatiedot`, `cultivation-purpose`
    - `department`, `department/:deptId/tarkastusmerkinta`
    - `identifications`, `inspections`, `samples`, `seed-situation`

## Left to the builder

- Exact folder layout inside `src/` beyond `features/<area>/` and one route module per area.
- How Taxa B and Acquisitions B are split into tasks, as long as each task owns separate files.
- The exact Astryx component for each old widget, chosen after reading its props.
