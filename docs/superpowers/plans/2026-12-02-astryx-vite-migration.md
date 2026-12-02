# Vite + Astryx Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **This is a living plan shared by several agents working in parallel.** Read "How to work on this plan" and the "Foundation contracts" section of `AGENTS.md` before touching anything, claim your row in the Progress table first, and update your row when you finish.

**Goal:** Replace the Next.js app in this repo with a Vite + React Router + TanStack Query single-page app whose every screen is built from Astryx components. Keep the same 42 pages, URLs, features and data.

**Architecture:**
- The Next.js app is deleted on branch `migration/astryx`, and a Vite app takes its place at the repo root. The old app stays on `master` as the reference.
- The kept API client (`src/lib/api/*`) is wrapped in TanStack Query hooks, one area folder at a time under `src/features/<area>/`.
- The app shell, routes, auth guards and shared pieces are built first, by one agent. After that, area tasks run in parallel. Each area task only replaces its own placeholder page files.

**Tech Stack:**
- Vite and React 19.
- React Router (`createBrowserRouter`) and TanStack Query v5.
- Astryx 0.7.17: `@astryxdesign/core`, `@astryxdesign/theme-neutral`, `@astryxdesign/cli`, `@stylexjs/stylex`.
- Tailwind v4 through the Astryx bridge, plus `@stylexjs/unplugin` for template StyleX.
- Vitest with Testing Library.
- Local FastAPI backend (`fastapi dev`) on the local SQLite file.

**Spec:** `docs/superpowers/specs/2026-12-02-astryx-vite-migration-design.md`. Read it before your task.

## Global Constraints

- **Never push to `master`.** Push only `migration/astryx` and `migration/<task-id>` branches.
- **No data leaves this machine.**
  - Never call `https://web-database-six.vercel.app` or any remote database.
  - Never reference the retired Render API.
- **Backend runs from `/home/mesbahul/Documents/newest_wunikko/api`:**
  - Start it with `.venv/bin/fastapi dev app/main.py` (port 8000; routes under `/api`).
  - Never uncomment or set `DATABASE_URL`.
  - Never edit backend code or config.
  - It always uses `sqlite-backup/puutarhakanta2005.sqlite`.
- **Test records** are named starting with `TEST`, and you delete what you create before marking your row done.
- **Test logins** are read from `/home/mesbahul/Documents/gis-frontend/.env.test.local` (ignored by git). Never copy, print or regenerate them, and never commit them or write them into this plan.
- **Astryx packages are pinned exactly** at `0.7.17` (no `^`). Other new dependencies are pinned exactly to the version installed.
- **UI rules** come from the Astryx block in `AGENTS.md`:
  - No `style={{…}}`, no custom CSS classes, and no raw hex or pixel values.
  - No layout `<div>`s; components handle layout.
  - Read props with `npx astryx component <Name>` before using a component.
- **Same URLs as today.** `/` redirects to `/home`.
- **Primary keys are sent as `0` on create.** The backend returns 422 otherwise.
- **Every visible string goes through `t()`.** New keys are added to both `src/locales/en_*.ts` and `src/locales/fi_*.ts`, with English as the fallback text.
- **Data is loaded with TanStack Query only,** with keys from `src/lib/queryKeys.ts`. No `useEffect` fetching.
- **Old page code is only a reference:** read it with `git show master:"<path>"`. Never copy its JSX or styling.

## Review Focus

These failure modes have no task test. Each line names the task that adds a check for it.

1. **Expired or missing token on a guarded page.** The user should end up on `/login`, with no blank screen and no loop. Task F4 tests this.
2. **Switching between English and Finnish.** Every string should change, including Astryx's own labels, and the choice should survive a reload. Task F3 tests this.
3. **Saving a record.** The list and the detail view should show the change without a manual reload. Checklist item 4 checks this for every area task.
4. **422 or 409 from the backend on save.** The API's `detail` message should show in the form, and the form should stay filled. Checklist item 5 checks this, and Task F5's `ErrorState` test covers how the message is rendered.
5. **Opening a deep link directly or refreshing on it** (for example `/acquisitions/12/department/3/tarkastusmerkinta`). The page should load. Task F4's route test covers every path.

---

## Progress

Edit **only your own row**. Status is one of `todo`, `in progress`, `done` or `blocked`. "Depends on" must be `done` before you claim a row.

| ID | Task | Depends on | Status | Agent | Date | Notes |
|----|------|-----------|--------|-------|------|-------|
| F1 | Local backend test setup | none | done | foundation-sdd | 2026-12-02 | Backup at sqlite-backup/puutarhakanta2005.backup-2026-12-02.sqlite. Test users test_admin and test_user (ids 15, 16); logins in .env.test.local. ORM insert fails on users.id, so the script uses a Core insert. |
| F2 | Replace Next.js with the Vite + Astryx skeleton | F1 | done | foundation-sdd | 2026-12-02 | Next.js removed. react-router 7.18.7 (v8 needs React >=19.2.7; React pinned 19.2.4). npm override pins @babel/plugin-transform-runtime so @vitejs/plugin-react installs. Theme loads via generated src/astryx-themes.ts. StyleX plugin wrapped to src/ only (vite.config.ts) — re-check on StyleX upgrade. |
| F3 | Carry over lib, locales, language | F2 | done | foundation-sdd | 2026-12-02 | queryKeys: all=[area], list=[area,"list",params?], detail=[area,"detail",id], sub=[area,"detail",id,name], so invalidating detail also refreshes its subs. Astryx locales: en and fi-FI. Providers (Query, Language) are wired in main.tsx. |
| F4 | Routes, placeholders, auth guards, login | F3 | done | foundation-sdd | 2026-12-02 | /reports stays public (the old page had no guard). Non-admins on /admin go to /home. Login honours ?next= (single-slash paths only). One pathless root: /login (no shell) plus id "app" (gets AppLayout in F5). router.test checks each path renders its contracted page component; keep direct <Page /> elements (no lazy routes) or update that test. |
| F5 | App shell, entity layouts, shared components | F4 | done | foundation-sdd | 2026-12-02 | Padding: Pages never add outer padding; AppShell owns it (contentPadding 6). Headings: Inside taxon/acquisition layouts, the page's own title is the h1; the entity name is h2 (PageHeader level={2}). Elsewhere PageHeader is the h1. Query keys: Detail keys use the string id from useParams: `queryKeys.detail(area, id)` with `id` as a string. Shell: AppShell + SideNav (collapsible); nav icons from lucide (no Astryx glyphs). Layouts: TaxonLayout/AcquisitionLayout render PageHeader + TabList link tabs + Outlet; title falls back to the id. Dialogs/forms: Astryx Dialog (purpose="form"); deletes: ConfirmDelete = AlertDialog (open, onConfirm, onCancel, itemLabel). Pickers: EntityPicker = Typeahead (Selector has no async search), 250 ms debounce, search("") on focus, value is the record T or null. Banners/errors: ErrorState = Banner status=error (ApiError.detail, else common.genericError). Tables: Table (dense rows); child-record lists: Table or List/Item, not Card grids. Proxy: the dev proxy rewrites the backend's trailing-slash 307 Location back to /api/proxy, so a missing slash no longer escapes the proxy. Tests: src/test/setup.ts polyfills HTMLDialogElement.showModal for jsdom. New keys: common.genericError/confirmDeleteTitle/confirmDeleteDescription, sidebar.appName/menu/account. (see AGENTS.md Foundation contracts) |
| SUP | Suppliers | F5 | todo | | | |
| TA | Taxa core | F5 | todo | | | |
| TB1 | Taxa tabs 1 | F5 | todo | | | |
| TB2 | Taxa tabs 2 | F5 | todo | | | |
| TB3 | Taxa tabs 3 | F5 | todo | | | |
| AA | Acquisitions core | F5 | todo | | | |
| AB1 | Acquisition tabs 1 | F5 | todo | | | |
| AB2 | Acquisition tabs 2 | F5 | todo | | | |
| AB3 | Departments | F5 | todo | | | |
| PL | Placements | F5 | todo | | | |
| REP | Reports | F5 | todo | | | |
| HPA | Home, profile, admin | F5 | todo | | | |
| FIN | Final check and handover | all above | todo | | | |

## How to work on this plan

- **Never work in `/home/mesbahul/Documents/gis-frontend` (the owner's checkout).** Never check out `migration/astryx` anywhere; use the worktrees below. `../` below is `/home/mesbahul/Documents/`.
- **Never push to `master`.**
- **Follow the "Foundation contracts" in `AGENTS.md`** (padding, headings, query keys and invalidation, dialogs, pickers, dates, tables, errors, the proxy, locale ownership, routes, test logins).

1. **Claim your row.**
   - Pick a `todo` row whose "Depends on" rows are all `done`.
   - Run from outside any worktree. Read-only or ref-only git commands against the main repo via `-C` are allowed (working in its checkout is not): `git -C /home/mesbahul/Documents/gis-frontend fetch`, then `git -C /home/mesbahul/Documents/gis-frontend worktree add --detach /home/mesbahul/Documents/gis-frontend-claim-<id> origin/migration/astryx`, and `cd /home/mesbahul/Documents/gis-frontend-claim-<id>`.
   - In this file, edit only your row: `in progress`, your agent or session name, today's date. Commit with `git commit -am "plan: claim <ID>"`.
   - `git push origin HEAD:migration/astryx`. If the push is rejected (adjacent table rows conflict on rebase, so do not rebase): `cd` out, remove the claim worktree, recreate it from a fresh `origin/migration/astryx` (fetch first), re-check the row, and retry. If someone else claimed it first, pick another row.
   - `cd` out of the claim worktree, then remove it: `git -C /home/mesbahul/Documents/gis-frontend worktree remove /home/mesbahul/Documents/gis-frontend-claim-<id>`.
2. **Work in your own worktree.** `git -C /home/mesbahul/Documents/gis-frontend worktree add /home/mesbahul/Documents/gis-frontend-<id> -b migration/<id> origin/migration/astryx`, then `cd /home/mesbahul/Documents/gis-frontend-<id>` and run `npm install`. Never work in another agent's checkout.
3. **Only touch the files listed in your task.**
   - If you need a change in a file you don't own (shared components, the shell, `src/lib/*`, another area), don't make it. Write it in your row's Notes and set the row to `blocked` if you can't continue without it.
   - F-tasks own shared files until FIN.
4. **Finish**, in your task worktree.
   - Set your row to `done` in your branch's copy of this file, with notes: differences from the old page, follow-ups, test records left (should be none). Commit.
   - `git fetch && git merge origin/migration/astryx`. Resolve conflicts; in this file, keep both sides' rows.
   - Run the area checklist below (or your task's own checks) on the merged result, and commit any fixes.
   - `git push origin HEAD:migration/astryx` (a fast-forward). If it is rejected, `git fetch && git merge origin/migration/astryx` again, re-run the checks, and retry.
   - `git push origin migration/<id>`.
5. **Clean up.** `git worktree remove ../gis-frontend-<id>`.

### Running things locally

- **Backend:** `cd /home/mesbahul/Documents/newest_wunikko/api && .venv/bin/fastapi dev app/main.py`.
- **Frontend:** `npm run dev`, then open http://localhost:5173.
- **Several agents at once:** use `npm run dev -- --port 51xx` with a free port. All agents share the one backend on 8000. Start it if it isn't running; don't start a second one.
- **Old app for comparison (optional):**
  - `git worktree add ../gis-frontend-master master`.
  - In that folder, run `npm install && npm run dev -- -p 3001`. Its `.env.local` already points at `http://127.0.0.1:8000/api`; copy it over from the main checkout.
  - Use it read-only, and never commit in that worktree.

### Area checklist (every area task, every page)

1. `npm run build`, `npm run lint` and `npm test` pass, and `npx astryx doctor --built .` reports `fail: 0`. It reads the source as well as `dist`. The only accepted warning is `built-astryx-purity` for `src/main.tsx` importing `./globals.css` (the app's single stylesheet); any other warning is yours to fix.
2. The page is at the same URL and shows the same fields, columns, filters and actions as the old page on `master`. Compare in a browser, logged in as the test `user` and, where it matters, the test `admin`.
3. It works in both English and Finnish, with no hard-coded text.
4. **Create, edit and delete work** against the local backend, using `TEST`-named records. After each save, the list or detail shows the change without a reload. Delete the records afterwards.
5. **Errors show in the form.** Force a 422 (for example by leaving a required field empty, if the backend rejects it). The `detail` message appears through `ErrorState` and the form keeps its values.
6. The self-check from the Astryx block in `AGENTS.md`: no `style={{`, no `<div>` or `<span>`, no `className`, no raw hex colors or pixel values.
   - `grep -rnE 'style=\{\{|<div|<span|className=|#[0-9a-fA-F]{3,6}\b|[0-9]+px' src/features/<area>` returns nothing for your files. (The foundation's `src/` returns nothing either.)

## File structure (after F5)

```
index.html
vite.config.ts               dev proxy, React, Tailwind, StyleX plugins
vitest.config.ts
package.json                 exact pins; scripts: dev, build, lint, test, preview
tsconfig.json                "@/*" → "src/*"
eslint.config.mjs
AGENTS.md                    new-app rules + Astryx block (CLAUDE.md = "@AGENTS.md")
scripts/add_test_users.py    F1: backup + test logins (run with backend venv)
src/
  main.tsx                   providers: Query, Language, i18n, LinkProvider, Router
  globals.css                Astryx + Tailwind layer imports (only CSS file)
  app/router.tsx             createBrowserRouter from the area route modules; error elements
  app/RouteError.tsx         route error element: ErrorState inside the shell
  app/guards.tsx             RequireAuth, RequireAdmin
  app/shell/AppLayout.tsx    AppShell + collapsible SideNav (nav, entity tabs, account, language switch)
  app/shell/nav.ts           nav items per auth state
  app/queryClient.ts
  lib/api/*.ts               carried over (client.ts adjusted)
  lib/types.ts, lib/reports/*  carried over unchanged
  lib/queryKeys.ts
  locales/*                  carried over
  contexts/LanguageContext.tsx
  components/                shared: ErrorState, EntityPicker, PageHeader, ConfirmDelete, EntityLayout, EntityTabs, PlaceholderPage
  features/<area>/routes.tsx   route objects for the area (F4; areas don't edit)
  features/<area>/pages/*.tsx  one file per page (F4 placeholders; areas replace)
  features/<area>/components/  area-owned components
```

Areas: `auth` (login), `home`, `profile`, `admin`, `placements`, `reports`, `suppliers`, `taxa`, `acquisitions`.

---

### Task F1: Local backend test setup

**Files:**
- Create: `scripts/add_test_users.py`
- Create (ignored by git, not committed): `.env.test.local`

**Interfaces:**
- Produces: `.env.test.local` with `TEST_ADMIN_USERNAME`, `TEST_ADMIN_PASSWORD`, `TEST_USER_USERNAME` and `TEST_USER_PASSWORD`. Later tasks log in with these.

- [ ] **Step 1: Back up the local database.** With the backend stopped, copy `sqlite-backup/puutarhakanta2005.sqlite` (and its `-wal` and `-shm` files if present) to `sqlite-backup/puutarhakanta2005.backup-2026-12-02.sqlite` (and the same suffix for those files). This copy stays on this machine and is never committed.
- [ ] **Step 2: Write `scripts/add_test_users.py`.**
  - It imports the backend's own `app.database.SessionLocal`, `app.models.user.User` and `RoleEnum`, and `app.security.utils.get_password_hash`. That way it uses the backend's database choice, unchanged.
  - It creates `test_admin` (`RoleEnum.ADMIN`) and `test_user` (`RoleEnum.USER`) if they don't exist, each with a random password from `secrets.token_urlsafe(16)`.
  - It writes the four variables to the `.env.test.local` path given as its first argument, without printing the passwords.
  - If a user already exists, it leaves the user and the file alone.
- [ ] **Step 3: Run it.** From `/home/mesbahul/Documents/newest_wunikko/api`, run `PYTHONPATH=. .venv/bin/python /home/mesbahul/Documents/gis-frontend/scripts/add_test_users.py /home/mesbahul/Documents/gis-frontend/.env.test.local`.
- [ ] **Step 4: Verify.**
  - `git check-ignore .env.test.local` prints the path.
  - With the backend running, log in through `POST http://127.0.0.1:8000/api/auth/token` (form fields `username` and `password`) for both users, and expect 200 with an `access_token`.
  - `GET /api/auth/users/me` returns `role_name` values `admin` and `user`.
- [ ] **Step 5: Commit** `scripts/add_test_users.py` only.

### Task F2: Replace Next.js with the Vite + Astryx skeleton

**Files:**
- Delete: `app/`, `components/`, `hooks/`, `next.config.ts`, `next-env.d.ts`, `postcss.config.mjs`, `public/` (only Next.js starter SVGs; no page uses them), `GEMINI.md`, and `.next/` (not tracked).
- Keep for F3: `lib/`, `locales/`, `contexts/`. Keep `openapi.yaml` as the API reference.
- Create: `index.html`, `vite.config.ts`, `vitest.config.ts`, `src/main.tsx`, `src/App.tsx` (temporary), `src/globals.css`, `src/test/setup.ts`, `src/App.test.tsx`
- Rewrite: `package.json`, `tsconfig.json`, `eslint.config.mjs`, `AGENTS.md`, `CLAUDE.md` (single line `@AGENTS.md`), `README.md` (how to run backend and frontend locally)

**Interfaces:**
- Produces:
  - `npm run dev | build | lint | test | preview`.
  - Path alias `@/` → `src/`.
  - The dev proxy: `/api/proxy/*` → `${VITE_GARDEN_API_URL}/*`. `VITE_GARDEN_API_URL` defaults to `http://127.0.0.1:8000/api`.

- [ ] **Step 1: Write the failing smoke test.** In `src/App.test.tsx`, `renders the app root`: render `<App />` and expect `screen.getByText("Garden Information System")`.
- [ ] **Step 2: Rebuild `package.json`.**
  - Drop `next`, `eslint-config-next` and `@tailwindcss/postcss`.
  - Keep `react` and `react-dom` 19.2.4, `fuse.js`, `recharts` and `lucide-react` (Astryx icons come first; lucide stays only if a ported page needs a glyph Astryx lacks).
  - Add: `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `tailwindcss` v4, `@stylexjs/unplugin`, `react-router`, `@tanstack/react-query`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, and `typescript-eslint` with `eslint-plugin-react-hooks`.
  - The four Astryx and StyleX packages are pinned at `0.7.17` (StyleX at its installed version).
  - Run `npm install`, then rewrite every `^`/`~` in the new entries to the exact installed version.
- [ ] **Step 3: Write `vite.config.ts`.**
  - Plugins: React, `@tailwindcss/vite`, and `stylex.vite()` from `@stylexjs/unplugin`, pointed at `src/` only and never at `node_modules/@astryxdesign`.
  - `resolve.alias['@']` points at `src`.
  - Proxy: `server.proxy['/api/proxy']`. Its `target` is the origin of `VITE_GARDEN_API_URL`, and its `rewrite` swaps the `/api/proxy` prefix for that URL's path (`/api`). Read the variable with `loadEnv`.
- [ ] **Step 4: Write `src/globals.css`** with exactly the Tailwind path from `npx astryx docs styling-overview`: the `@layer` line, Tailwind theme and preflight, Astryx `reset.css` and `astryx.css`, theme-neutral `theme.css`, `tailwind-theme.css`, and Tailwind utilities. Then run `npx astryx theme add neutral` and wire the module it generates in `src/main.tsx` as its output says.
- [ ] **Step 5: Write `src/main.tsx` and a temporary `src/App.tsx`.** `App` renders an Astryx `Heading` with "Garden Information System". `index.html` has `<title>Garden Information System</title>` and `lang="en"`.
- [ ] **Step 6: Rewrite `AGENTS.md`.**
  - Run `npx astryx init --features agents --agent codex` to regenerate the Astryx block.
  - Above the block, keep: project context (Vite SPA, local FastAPI backend), the API client rule, the `0` primary-key rule, the 405 note, the localization rules, the Global Constraints of this plan, and a pointer to this plan.
  - Remove all old styling rules (`.btn-*`, `.card`, `.page-wrapper`, `Modal`, `SearchableSelect`, `globals.css` classes, grid notes).
  - Set `CLAUDE.md` to the single line `@AGENTS.md`.
- [ ] **Step 7: Verify.** `npm test` passes the smoke test. `npm run build` succeeds. `npm run lint` is clean. `npx astryx doctor --built dist` has no failures, and the `core-stylesheets` and `themes` warnings from before are gone. `npm run dev` shows the heading styled.
- [ ] **Step 8: Commit** the deletions and new files.

### Task F3: Carry over lib, locales and language

**Files:**
- Move: `lib/` → `src/lib/`, `locales/` → `src/locales/`, `contexts/` → `src/contexts/`
- Modify: `src/lib/api/client.ts`, `src/contexts/LanguageContext.tsx`
- Create: `src/lib/queryKeys.ts`, `src/app/queryClient.ts`, `src/lib/api/client.test.ts`, `src/contexts/LanguageContext.test.tsx`

**Interfaces:**
- Produces:
  - `apiFetch<T>(path, { method?, body?, auth?, formData? }): Promise<T>`, with the same behaviour as today. Base is always `/api/proxy`.
  - `ApiError { status; detail }`.
  - `login`, `logout`, `isAuthenticated`, `getUsername`, `getCurrentUser(): Promise<{ username; role_name } | null>`, `updateCurrentUser`.
  - `useLanguage(): { language: "en" | "fi"; setLanguage; t(key, optionsOrFallback?) }`.
  - `queryClient` and `queryKeys`:
    - `all(area)`
    - `list(area, params?)`
    - `detail(area, id)`
    - `sub(area, id, name)`

    `area` is `"taxa" | "acquisitions" | "suppliers" | "placements" | "reports" | "admin" | "home" | "me"`. Each returns a readonly tuple that starts with `area`, so `invalidateQueries({ queryKey: queryKeys.all(area) })` refreshes every query in that area.

- [ ] **Step 1: Write the failing tests** in `client.test.ts` (mock `fetch`):
  - `sends bearer token when auth is true`: `localStorage.garden_token = "abc"`, so the request header `Authorization` is `Bearer abc`.
  - `sends Accept-Language from app-lang`: `localStorage["app-lang"] = "fi"`, so the header is `fi`.
  - `calls /api/proxy prefix`: `apiFetch("/taxa")` requests `/api/proxy/taxa`.
  - `401 clears token and goes to /login`: the token is removed and `window.location.assign` (or `href`) is set to `/login`.
  - `422 array detail joins messages`: `{detail:[{msg:"a"},{msg:"b"}]}` throws an `ApiError` with status 422 and detail `"a, b"`.
- [ ] **Step 2:** Run `npm test` and expect it to fail (the module isn't moved yet).
- [ ] **Step 3: Move the folders and clean up.**
  - Remove `"use client"` and every `typeof window === "undefined"` server branch.
  - `getBaseUrl()` returns `"/api/proxy"`.
  - Remove `process.env` use.
  - Keep every other behaviour.
  - `lib/types.ts`, `lib/reports/*` and `lib/api/*` other than the client change only in imports.
- [ ] **Step 4: Language sync.** `LanguageProvider` reads `app-lang` synchronously in its `useState` initializer, so there's no flash of English. It sets `document.documentElement.lang`, and wraps children in Astryx's `InternationalizationProvider` (`@astryxdesign/core/i18n`; check props with `npx astryx component InternationalizationProvider`) with the matching locale.
- [ ] **Step 5: Write the failing tests** in `LanguageContext.test.tsx`:
  - `t returns Finnish after setLanguage("fi")`: pick a key present in both `en_common` and `fi_common`, and expect the Finnish value.
  - `language persists across remount`: after `setLanguage("fi")`, unmounting and mounting gives `language === "fi"`.
  - `missing key returns fallback`: `t("no.such.key", "Fallback")` returns `"Fallback"`.
- [ ] **Step 6:** Write `queryKeys.ts` and `queryClient.ts` (`staleTime` 30s; `retry` 1, but never retry on `ApiError` with status 401, 403 or 404).
- [ ] **Step 7:** `npm test`, `npm run build` and `npm run lint` pass.
- [ ] **Step 8: Commit.**

### Task F4: Routes, placeholders, auth guards and login

**Files:**
- Create: `src/app/router.tsx`, `src/app/guards.tsx`, `src/app/router.test.tsx`, `src/features/<area>/routes.tsx` for every area, `src/features/<area>/pages/*.tsx` (one placeholder per page, named in the table below), `src/features/auth/pages/LoginPage.tsx` (real), `src/features/auth/useCurrentUser.ts`
- Modify: `src/main.tsx` (`RouterProvider`, `QueryClientProvider`, `LinkProvider` with a React Router `Link` adapter)

**Interfaces:**
- Produces:
  - `RequireAuth` and `RequireAdmin`, used as layout route elements.
  - `useCurrentUser(): UseQueryResult<{ username; role_name } | null>`, with key `queryKeys.detail("me", "current")`.
  - `routes` from each area module.
  - `PlaceholderPage({ title })`.
  - The page component names below. **Area tasks replace the body of these files and keep the file name and default export.**

| Path | Guard | Page file |
|------|-------|-----------|
| `/` | none | redirects to `/home` |
| `/login` | none | `auth/pages/LoginPage.tsx` |
| `/home` | none | `home/pages/HomePage.tsx` |
| `/profile` | auth | `profile/pages/ProfilePage.tsx` |
| `/admin` | admin | `admin/pages/AdminPage.tsx` |
| `/osastolla` | none | `placements/pages/PlacementsPage.tsx` |
| `/reports` | none | `reports/pages/ReportsPage.tsx` |
| `/suppliers`, `/suppliers/new`, `/suppliers/:id`, `/suppliers/:id/edit` | none, auth, none, auth | `suppliers/pages/SupplierListPage`, `SupplierNewPage`, `SupplierDetailPage`, `SupplierEditPage` |
| `/taxa`, `/taxa/new` | auth | `taxa/pages/TaxonListPage`, `TaxonNewPage` |
| `/taxa/:id` (layout `TaxonLayout`, F5) and index | auth | `taxa/pages/TaxonOverviewPage` |
| `/taxa/:id/edit` | auth | `taxa/pages/TaxonEditPage` |
| `/taxa/:id/<tab>` for the 14 tabs | auth | `taxa/pages/Taxon<Tab>Page`, PascalCase of the tab, e.g. `TaxonGlobalDistributionPage` |
| `/taxa/:id/acquisitions/new`, `/taxa/:id/acquisitions/:acqId/edit` | auth | `acquisitions/pages/TaxonAcquisitionNewPage`, `TaxonAcquisitionEditPage` (owned by AA) |
| `/acquisitions`, `/acquisitions/new` | none, auth | `acquisitions/pages/AcquisitionListPage`, `AcquisitionNewPage` |
| `/acquisitions/:id` (layout `AcquisitionLayout`, F5) and index | none | `acquisitions/pages/AcquisitionOverviewPage` |
| `/acquisitions/:id/<tab>` for the 8 tabs, plus `department/:deptId/tarkastusmerkinta` | none | `acquisitions/pages/Acquisition<Tab>Page`, and `AcquisitionTarkastusmerkintaPage` |

Guard notes:
- The guard column copies today's rules: the sidebar's public and authed groups, `/admin` for admins only, and create/edit pages needing login.
- Before finishing, check each old page on `master` for its own `isAuthenticated()` redirect and match it. Write any change in your row's Notes.

- [ ] **Step 1: Write the failing tests** in `router.test.tsx`, using `createMemoryRouter` over the real route objects:
  - `every path resolves to a page`: for each of the 42 paths (concrete ids, e.g. `/acquisitions/12/department/3/tarkastusmerkinta`), logged in as admin (mock `useCurrentUser`), the router renders no error element.
  - `guarded path redirects to /login when logged out`: `/taxa` ends at `/login`.
  - `admin path redirects non-admin to /home`: `role_name: "user"` on `/admin` ends at `/home`.
  - `public path renders logged out`: `/suppliers` renders `SupplierListPage`.
  - `/ redirects to /home`.
- [ ] **Step 2:** Run `npm test` and expect failures.
- [ ] **Step 3:** Write the guards, the area route modules, the placeholders (an Astryx `Heading` with the page's `t()` title plus a "Not migrated yet" `Text`) and `router.tsx`.
- [ ] **Step 4: Build `LoginPage` with Astryx.**
  - Use an Astryx login/auth template if one fits (`npx astryx build "login page"`).
  - Username and password fields call `login()`.
  - On success, invalidate `queryKeys.all("me")` and go to `/home`.
  - On `ApiError`, show `detail` in the form.
- [ ] **Step 5:**
  - `npm test`, `npm run build` and `npm run lint` pass.
  - In the browser, with the backend running, log in with the test user from `.env.test.local`.
  - Remove the token in devtools and reload `/taxa`: you land on `/login`.
- [ ] **Step 6: Commit.**

### Task F5: App shell, entity layouts and shared components

**Files:**
- Create:
  - `src/app/shell/AppLayout.tsx`, `src/app/shell/nav.ts`, `src/app/shell/nav.test.ts`
  - `src/features/taxa/components/TaxonLayout.tsx`, `src/features/acquisitions/components/AcquisitionLayout.tsx`
  - `src/features/acquisitions/components/DepartmentsPanel.tsx` (placeholder, owned by AB3 afterwards)
  - `src/components/ErrorState.tsx`, `src/components/ErrorState.test.tsx`
  - `src/components/EntityPicker.tsx`, `src/components/PageHeader.tsx`, `src/components/ConfirmDelete.tsx`
- Modify: `src/app/router.tsx` (wrap the routes in `AppLayout`, and use the two layouts as the `:id` layout routes)

**Interfaces:**
- `navItems({ authed, isAdmin }): { to: string; labelKey: string; icon: string }[]`
  - Public: home, acquisitions, suppliers, placements.
  - Logged in: also taxa and reports.
  - Admin: also admin.
  - Order and label keys match the old sidebar (`sidebar.dashboard`, `sidebar.acquisitions`, …).
- `taxonTabs(id)` and `acquisitionTabs(id)`: `{ to; labelKey; end? }[]`, with the same tabs, order and label keys as the old `TaxonNav` and `AcquisitionNav` (read them on `master`).
- `TaxonLayout` loads `getTaxon(id)` (`queryKeys.detail("taxa", id)`), shows the name with `PageHeader` and the tabs, then `<Outlet />`. `AcquisitionLayout` does the same with the acquisition getter.
- `ErrorState({ error }: { error: unknown })`: an Astryx banner or alert showing `ApiError.detail`, or a generic `t()` message for other errors.
- `EntityPicker<T>({ label, value, onChange, search: (q: string) => Promise<T[]>, getLabel: (t: T) => string, getKey: (t: T) => string | number, placeholder?, initialLabel? })`: an Astryx `Typeahead` with async search (`Selector` has no async search). It replaces `SearchableSelect` and `AutocompleteSearch`. `initialLabel` shows an edit form's existing reference until the user picks or clears; the form holds the picked record in state (`T | null`, initially `null`) next to the id, passes it as `value`, and sets both in `onChange(record)`.
- `PageHeader({ title, actions?, level? })`.
- `ConfirmDelete({ open, onConfirm, onCancel, itemLabel })`: an Astryx `AlertDialog`.

- [ ] **Step 1: Write the failing tests.**
  - `nav.test.ts`:
    - `public items when logged out`: exactly `/home`, `/acquisitions`, `/suppliers` and `/osastolla`, in that order.
    - `adds taxa and reports when logged in`.
    - `adds admin only for admin`.
  - `ErrorState.test.tsx`:
    - `shows ApiError detail`: `new ApiError(422, "Name required")` shows the text "Name required".
    - `shows generic message for other errors`.
- [ ] **Step 2:** Run `npm test` and expect failures.
- [ ] **Step 3: Build `AppLayout`.**
  - Astryx `AppShell`, with `SideNav` built from `navItems` and the active item from the router location.
  - When on `/taxa/:id/*` or `/acquisitions/:id/*`, it shows the matching tabs as a sub-list, like the old sidebar.
  - It has an English/Finnish switch, plus the username, profile link and logout for logged-in users.
  - Use `npx astryx build "app with side navigation"` to pick the template, and keep its frame.
- [ ] **Step 4:** Build the two entity layouts and the shared components. Read each Astryx component's props first.
- [ ] **Step 5:**
  - `npm test`, `npm run build`, `npm run lint` and `npx astryx doctor --built dist` pass.
  - In the browser, logged out and then logged in as the test user and the test admin, the sidebar matches the old one's items.
  - The taxon and acquisition tabs navigate between placeholders.
  - Both languages switch every visible label.
- [ ] **Step 6: Commit.** Then add a Notes line to this plan listing anything areas must know (for example, the Astryx components chosen for tables and forms).

---

## Area tasks

Each area task follows the same steps. Only the files and page lists differ.

- [ ] **Step 1:** Read the old pages and components on `master` (paths below), and the API functions they call in `src/lib/api/`.
- [ ] **Step 2:** For each page, run `npx astryx build "<what the page does>"`, and read the props of each component you'll use.
- [ ] **Step 3:** Replace each placeholder page with the real page.
  - Follow the "Foundation contracts" in `AGENTS.md`.
  - Loading goes through `useQuery`, keyed by the area of the API resource. Saving goes through `useMutation`, calling `invalidateAreas(queryClient, ...)` on success for every area the save changes, `home` included.
  - Errors go through `ErrorState`, deletes through `ConfirmDelete`, lookups through `EntityPicker` (edit forms hold the picked record in state next to the id, pass it as `value`, and pass `initialLabel` for the existing record until the user picks), and dates through `DateInput`.
  - Forms open in an Astryx `Dialog` (`purpose="form"`) where the old page used `Modal`.
- [ ] **Step 4:** Add any missing translation keys to your own locale object (the table's last column) in both `en_*.ts` and `fi_*.ts`, and nowhere else. Keep its `_owner` marker.
- [ ] **Step 5:** Run the area checklist (above) for every page.
- [ ] **Step 6:** Commit, finish as described in "How to work on this plan", and update your row.

Every area task may also create files under `src/features/<area>/components/` for its own pages. It must not edit `routes.tsx`, the shell, the layouts, `src/components/` or `src/lib/`. List any changes needed there in Notes.

| ID | Pages (files in `src/features/…/pages/`) | Old reference on `master` | Locale object you own (en and fi) |
|----|------------------------------------------|---------------------------|--------------|
| SUP | `suppliers/`: `SupplierListPage`, `SupplierNewPage`, `SupplierDetailPage`, `SupplierEditPage` | `app/(app)/suppliers/**`, `components/ui/SupplierForm.tsx`, `SearchBar`, `Pagination` | `suppliers.pages` in `*_suppliers.ts` |
| TA | `taxa/`: `TaxonListPage`, `TaxonNewPage`, `TaxonOverviewPage`, `TaxonEditPage` | `app/(app)/taxa/page.tsx`, `taxa/new`, `taxa/[id]/page.tsx`, `taxa/[id]/edit`, `components/ui/TaxonForm.tsx`, `ReferenceBadge`, `SupplierBadge` | `taxa.pages.core` in `*_taxa.ts` |
| TB1 | `taxa/`: `TaxonPropertiesPage`, `TaxonCultivationPage`, `TaxonEnvironmentalIndicatorPage`, `TaxonProtectionsPage`, `TaxonAgreementsPage` | `app/(app)/taxa/[id]/{properties,cultivation,environmental-indicator,protections,agreements}` | `taxa.pages.tb1` in `*_taxa.ts` |
| TB2 | `taxa/`: `TaxonGlobalDistributionPage`, `TaxonFinlandDistributionPage`, `TaxonOriginalHabitatPage`, `TaxonFinnishHabitatPage`, `TaxonPlannedHabitatPage` | `app/(app)/taxa/[id]/{global-distribution,finland-distribution,original-habitat,finnish-habitat,planned-habitat}` | `taxa.pages.tb2` in `*_taxa.ts` |
| TB3 | `taxa/`: `TaxonPlantUsesPage`, `TaxonOtherNamesPage`, `TaxonSynonymsPage`, `TaxonSamplesPage` | `app/(app)/taxa/[id]/{plant-uses,other-names,synonyms,samples}` | `taxa.pages.tb3` in `*_taxa.ts` |
| AA | `acquisitions/`: `AcquisitionListPage`, `AcquisitionNewPage`, `AcquisitionOverviewPage` (renders `<DepartmentsPanel acquisitionId={id} />` where the old page showed `SidebarDepartments`), `TaxonAcquisitionNewPage`, `TaxonAcquisitionEditPage` | `app/(app)/acquisitions/page.tsx`, `acquisitions/new`, `acquisitions/[id]/page.tsx`, `taxa/[id]/acquisitions/**`, `components/ui/AcquisitionForm.tsx` | `acquisitions.pages.core` in `*_acquisitions.ts` |
| AB1 | `acquisitions/`: `AcquisitionActionsPage`, `AcquisitionAlkuperatiedotPage`, `AcquisitionCultivationPurposePage`, `AcquisitionSeedSituationPage` | `app/(app)/acquisitions/[id]/{actions,alkuperatiedot,cultivation-purpose,seed-situation}` | `acquisitions.pages.ab1` in `*_acquisitions.ts` |
| AB2 | `acquisitions/`: `AcquisitionIdentificationsPage`, `AcquisitionInspectionsPage`, `AcquisitionSamplesPage` | `app/(app)/acquisitions/[id]/{identifications,inspections,samples}` | `acquisitions.pages.ab2` in `*_acquisitions.ts` |
| AB3 | `acquisitions/`: `AcquisitionDepartmentPage`, `AcquisitionTarkastusmerkintaPage`, plus `components/DepartmentsPanel.tsx` (replaces the F5 placeholder; keep its props) | `app/(app)/acquisitions/[id]/department/**` (incl. `DepartmentRow`, `DepartmentCard`), `components/SidebarDepartments.tsx`, `components/TarkastusmerkintaModal.tsx`, `lib/api/tarkastusmerkinta.ts` | `acquisitions.pages.ab3` in `*_acquisitions.ts` |
| PL | `placements/`: `PlacementsPage` | `app/(app)/osastolla/page.tsx` | `placements` in `*_common.ts` |
| REP | `reports/`: `ReportsPage` plus one component per report form in `reports/components/` (13 forms) | `app/(app)/reports/**`, `lib/reports/*` | `reports.pages` in `*_reports.ts` |
| HPA | `home/`: `HomePage` (with recent changes table and charts); `profile/`: `ProfilePage`; `admin/`: `AdminPage` | `app/(app)/home`, `profile`, `admin`, `components/RecentChangesTable.tsx`, `lib/api/admin.ts` | `home` (existing; keep `home.overview`), `profile` and `admin` in `*_common.ts` |

Notes for specific areas:
- **Shared locale files.** TA and TB1–TB3 all edit `*_taxa.ts`, AA and AB1–AB3 all edit `*_acquisitions.ts`, and PL and HPA both edit `*_common.ts`. Add keys only inside your own object (the table's last column; its `_owner` marker names you), so `t("taxa.pages.tb1.someKey")` style keys never collide. Merge conflicts there are easy to resolve by keeping both sides. Keys outside these objects belong to the foundation: read them, don't rename or remove them.
- **REP:** the SQL report form is owner-only (see AGENTS.md "Roles and security rules"); other reports stay public. The report output formatting in `lib/reports/formatters.ts` is carried over as is. Only the forms and the page are rebuilt. Check every report's output (download or print) against the old app with the same inputs.
- **HPA:** the admin page lists and creates users with the roles Owner (`admin`), Staff and Public user (see AGENTS.md "Roles and security rules"). Charts keep `recharts`. Set chart colors from Astryx's data-visualization tokens (`npx astryx docs tokens`), not hex values.

---

### Task FIN: Final check and handover

**Files:**
- Modify: this plan, `README.md`
- Delete: any leftover placeholder text

- [ ] **Step 1:** `grep -rn "Not migrated yet" src` returns nothing, and every Progress row except FIN is `done`.
- [ ] **Step 2:** `npm test`, `npm run build`, `npm run lint` and `npx astryx doctor --built .` pass on `migration/astryx`.
- [ ] **Step 3:** Walk all 42 pages in both languages, logged out, as the test user and as the test admin. Write any gaps in Notes and fix or file them.
- [ ] **Step 4:** Use the local backend to find leftover records whose names start with `TEST` (via each area's list search) and delete them. The two test logins stay unless the owner asks to remove them.
- [ ] **Step 5:** Check that `README.md` explains how to start the backend (`fastapi dev`) and the frontend, and how to recreate test logins.
- [ ] **Step 6:** Mark FIN `done` and push `migration/astryx`. Tell the owner the branch is ready for their local review. **Do not merge into `master`; the owner does that.**
