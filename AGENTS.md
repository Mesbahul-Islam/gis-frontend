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
- **Roles and security rules (backend branch `security/hardening`):**
  - Three roles. `admin` is the **garden owner** (always show it as "Owner": `t(roleLabelKey(role))`, keys `roles.*`). `staff` is garden staff. `user` is the public: they may log in and read, but **never change garden data**.
  - Every create, edit and delete needs `staff` or `admin`; the backend returns 403 for public users. Call `apiFetch` with `auth: true` for every write.
  - In the UI, show Add, Edit and Delete actions only when `canEdit(user)` from `@/features/auth/roles` is true (`const { data: user } = useCurrentUser()`). Create and edit pages already sit behind `RequireStaff` in the routes.
  - Owner-only: user management (`/admin`, `/auth/users`), the SQL report and `/cache-stats`. Use `isOwner(user)` to show them.
  - `/kayttajatiedot` (staff names) needs login.
  - The SQL report (`POST /raportit/sql`) accepts one `SELECT`/`WITH` statement, with no `;` inside, no comments and no `users` table. Show the backend's 400 `detail` through `ErrorState`.
  - The UI hiding something is not a security control. The backend decides; the UI just mustn't offer actions that will fail.
  - Never render HTML from data (`dangerouslySetInnerHTML`, `innerHTML`), never build URLs for `href` from record fields without checking they're relative paths, and never log tokens.

## 3. Localization

- The app supports English (`en`) and Finnish (`fi`) through `useLanguage()` from `@/contexts/LanguageContext` and the dictionaries in `@/locales/`.
- Keep the default fallback text in English.
- Every visible string goes through `t()`. Add new keys to both `@/locales/en_*.ts` and `@/locales/fi_*.ts`. During the migration, an area task adds keys only to its own object (see "Locale ownership" in section 5).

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
- **Test logins** are read from `/home/mesbahul/Documents/gis-frontend/.env.test.local` (ignored by git; a task worktree has no copy). Never copy, print, commit or regenerate them, and never write them into the plan.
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

## 5. Foundation contracts

The foundation (tasks F1–F5) fixed these rules. Every area task follows them; a change to one is a change to a shared file, so write it in your row's Notes instead of making it.

- **Padding.** `AppShell` (in `src/app/shell/AppLayout.tsx`) owns the page padding. Pages never add outer padding of their own.
- **Headings.** Each page renders one h1 with its title, through `PageHeader` (`@/components/PageHeader`, props `title`, `actions?`, `level?`). Inside the taxon and acquisition layouts, the layout shows the entity name as an h2 (`PageHeader level={2}`), and the tab page's own title is the h1.
- **Layouts.** `TaxonLayout` and `AcquisitionLayout` render the entity name, the link tabs and then `<Outlet />`. Their title falls back to the id. Tab pages don't repeat the entity name or the tabs.
- **Query keys** (`@/lib/queryKeys`): `all(area)`, `list(area, params?)`, `detail(area, id)`, `sub(area, id, name)`.
  - Key a query by the area of the API resource it fetches, not by the page that shows it. For example, a taxon's acquisitions are `queryKeys.list("acquisitions", { taxonId })`, even on a taxon page.
  - `detail(area, id)` holds only that area's single-record getter: `getTaksoni` for `taxa` and `getHankinta` for `acquisitions` (the getters the layouts use), `getLahettaja` for `suppliers`, and `getCurrentUser` for `detail("me", "current")`. The id is always a string, as `useParams` gives it: `queryKeys.detail("taxa", id)`, or `String(fkId)` for a number.
  - Anything else about one record (its child lists, counts, related rows) uses `sub(area, id, name)`, for example `queryKeys.sub("acquisitions", id, "inspections")`. Since `sub` keys start with the `detail` key, invalidating a detail also refreshes its subs.
- **Invalidation.** A mutation invalidates every area whose data it changes, with `invalidateAreas(queryClient, ...areas)` from `@/lib/queryKeys`. Creating, editing or deleting an acquisition invalidates `acquisitions` and `taxa`. Every save also invalidates `home` (the dashboard's recent changes). For example: `onSuccess: () => invalidateAreas(queryClient, "acquisitions", "taxa", "home")`.
- **Dialogs and forms.** Forms open in an Astryx `Dialog` with `purpose="form"`, where the old page used `Modal`. Deletes ask through `ConfirmDelete` (`@/components/ConfirmDelete`, an Astryx `AlertDialog`; props `open`, `onConfirm`, `onCancel`, `itemLabel`).
- **Pickers.** Foreign-key lookups use `EntityPicker` (`@/components/EntityPicker`, an Astryx `Typeahead`; props `label`, `value`, `onChange`, `search`, `getLabel`, `getKey`, `placeholder?`, `initialLabel?`). It searches with a 250 ms debounce and calls `search("")` on focus. `value` is the picked record `T` or `null`. It replaces `SearchableSelect` and `AutocompleteSearch`.
  - **Edit forms:** hold the picked record in state (`T | null`, initially `null`) alongside the foreign-key id, and pass that state as `value`. Pass `initialLabel` = the label of the record already referenced; it shows until the user picks or clears. Take the label from the record being edited when it carries it. Otherwise load it with `useQuery` under the referenced area's key (`queryKeys.detail(<its area>, String(fkId))` when that area has a single-record getter, else `sub` or `list`). In `onChange(record)` set both the record state and the id (a record sets its key, `null` clears both). Never pass `value={null}` after a pick: the field would show empty although the id is set.
- **Dates.** Date fields use Astryx's `DateInput` (`@astryxdesign/core/DateInput`; `value` and `onChange` use `YYYY-MM-DD` strings). Never a raw `<input type="date">`.
- **Tables.** Dense data is an Astryx `Table`. Child-record lists (synonyms, habitats, notes, …) are a `Table` or `List`/`Item`, not a grid of `Card`s.
- **Errors.** Load and save errors show through `ErrorState` (`@/components/ErrorState`, an Astryx `Banner status="error"`): the `ApiError.detail` from the backend, or `common.genericError` for anything else. A form keeps its values after a failed save. A page that throws while rendering is caught by the router's error element, which shows `ErrorState` inside the shell.
- **Dev proxy and trailing slashes.** The app calls `/api/proxy/...`; the Vite proxy forwards it to the backend and rewrites the backend's trailing-slash 307 `Location` back under `/api/proxy`. Keep every path in `src/lib/api` exactly as written, trailing slash or not.
- **Locale ownership.** Each area task adds keys only to its own object in both `en_*.ts` and `fi_*.ts`. Each object has an `_owner` marker; leave it in place.

  | Owner | Object (key prefix for `t()`) |
  |-------|-------------------------------|
  | TA | `taxa.pages.core` |
  | TB1, TB2, TB3 | `taxa.pages.tb1`, `taxa.pages.tb2`, `taxa.pages.tb3` |
  | AA | `acquisitions.pages.core` |
  | AB1, AB2, AB3 | `acquisitions.pages.ab1`, `acquisitions.pages.ab2`, `acquisitions.pages.ab3` |
  | SUP | `suppliers.pages` |
  | REP | `reports.pages` |
  | PL | `placements` (in `*_common.ts`) |
  | HPA | `home` (the existing object; keep `home.overview`, which the login page uses), `profile` and `admin` (in `*_common.ts`) |

  Existing keys outside these objects (`common`, `sidebar`, `data`, `taxa.tabs`, the older flat keys) may be read by anyone but belong to the foundation: don't rename or remove them.
- **Routes.** Every route element is a direct `<Page />` element, and areas never edit `routes.tsx`. Don't add lazy routes without updating `src/app/router.test.tsx`, which checks each path's page component by name. That test mocks `apiFetch` to stay pending forever, so it never depends on a page's data or headings.
- **Test logins** are read from `/home/mesbahul/Documents/gis-frontend/.env.test.local`. Never copy, print or regenerate them.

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
