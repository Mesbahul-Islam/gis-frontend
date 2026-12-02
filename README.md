# Garden Information System (gis-frontend)

A Vite + React single-page app for managing botanical-garden data, built with the Astryx design system. It talks to the local FastAPI backend.

## Run it locally

1. Start the backend (port 8000, routes under `/api`):

   ```bash
   cd /home/mesbahul/Documents/newest_wunikko/api
   .venv/bin/fastapi dev app/main.py
   ```

2. Start the frontend:

   ```bash
   npm install
   npm run dev
   ```

   Open http://localhost:5173. The dev server proxies `/api/proxy/*` to `VITE_GARDEN_API_URL`, which defaults to `http://127.0.0.1:8000/api`.

## Scripts

| Command           | What it does                                  |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Start the Vite dev server                     |
| `npm run build`   | Type-check and build to `dist/`               |
| `npm run preview` | Serve the built `dist/` locally               |
| `npm run lint`    | Run ESLint                                    |
| `npm test`        | Run the Vitest suite once                     |

After a build, `npx astryx doctor --built dist` checks the Astryx setup.

## Test logins

Test logins live in `.env.test.local` (ignored by git), created by `scripts/add_test_users.py`. Never print, copy or commit their values.
