# Garden Information System (gis-frontend) - Agent Guidelines

## 1. Project context

`gis-frontend` manages botanical-garden data: taxa, plant acquisitions, garden section placements, seed suppliers, inspections and conservation reports.

- **Frontend:** a Vite + React 19 + TypeScript single-page app. Its UI is built entirely from the Astryx design system (`@astryxdesign/*`, pinned at `0.7.17`), with Tailwind v4 through the Astryx bridge. Routing is React Router, data loading is TanStack Query, tests are Vitest + Testing Library.
- **Backend:** the local FastAPI backend in `/home/mesbahul/Documents/newest_wunikko/api` (port 8000, routes under `/api`). The app calls relative `/api/proxy/...` URLs, and the Vite dev server proxies them to `VITE_GARDEN_API_URL` (default `http://127.0.0.1:8000/api`). `openapi.yaml` is the API reference.
- **Authentication:** JWT stored in `localStorage` under `garden_token`, sent as `Authorization: Bearer <token>` on protected endpoints.
- **Path alias:** `@/` points at `src/`.
- **Migration plan:** this app is being migrated from Next.js following `docs/superpowers/plans/2026-12-02-astryx-vite-migration.md`. Read its Global Constraints (copied below) before any task.

## 2. API and backend rules

- **API client:** always use the centralized `apiFetch` helper from `@/lib/api/client` for network requests.
- **Primary keys on create (422 errors):** the backend validates Pydantic models strictly. In POST payloads that create records (for example `naytteen_nro`, `hankintaID`, `synonyymin_nro`), send primary-key fields as `0`, never `null` or `undefined`, or the backend returns `422 Unprocessable Entity`.
- **Missing HTTP methods (405 errors):** if a request returns `405 Method Not Allowed`, check that the FastAPI route file registers the needed `@router.post`, `@router.put` or `@router.delete` endpoint. Do not edit backend code yourself; report it.

## 3. Localization

- The app supports English (`en`) and Finnish (`fi`) through `useLanguage()` from `@/contexts/LanguageContext` and the dictionaries in `@/locales/`.
- Keep the default fallback text in English.
- Every visible string goes through `t()`. Add new keys to both `@/locales/en_*.ts` and `@/locales/fi_*.ts`.

## 4. Global Constraints (from the migration plan)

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
- **Test logins** come from `.env.test.local` (ignored by git). Never print them, commit them or write them into the plan.
- **Astryx packages are pinned exactly** at `0.7.17` (no `^`). Other new dependencies are pinned exactly to the version installed.
- **UI rules** come from the Astryx block below:
  - No `style={{…}}`, no custom CSS classes, and no raw hex or pixel values.
  - No layout `<div>`s; components handle layout.
  - Read props with `npx astryx component <Name>` before using a component.
- **Same URLs as today.** `/` redirects to `/home`.
- **Primary keys are sent as `0` on create.** The backend returns 422 otherwise.
- **Every visible string goes through `t()`.** New keys are added to both `src/locales/en_*.ts` and `src/locales/fi_*.ts`, with English as the fallback text.
- **Data is loaded with TanStack Query only,** with keys from `src/lib/queryKeys.ts`. No `useEffect` fetching.
- **Old page code is only a reference:** read it with `git show master:"<path>"`. Never copy its JSX or styling.

<!-- ASTRYX:START -->
Astryx v0.7.17 · 174 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then the xstyle prop / StyleX tokens. No raw hex/px.
- THEMES: palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app (`editor set <name> spacing tight`), never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page: `editor how "<ask>"` names the `set … --on <part>` line. No app yet: `astryx experimental theme preview app <dir>` makes a starter app that shows the theme. To make or change a theme (colors, fonts, corners, spacing, a look from a picture), prefer the experimental theme editor over hand-written theme files: `astryx experimental theme editor new <name> --like neutral`, then `editor set <name> <thing> <value>` or `editor how "<what you want>"`; wire it with `astryx theme add <name>`; after each change look at it with `astryx experimental theme editor show <name> --png` (takes pictures of real components) and open the PNGs it writes; a theme change is not done until you have looked at the pictures. In code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any className=, style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or the xstyle prop + a token.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
