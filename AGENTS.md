# Botanical Garden Management System (gis-frontend) - Agent Guidelines

## 1. Project Context & Architecture
`gis-frontend` is a Next.js 16 (App Router) web application designed for managing botanical garden data (taxa, plant acquisitions, garden section placements, seed suppliers, inspections, and conservation reports).
- **Frontend Stack**: Next.js 16.2, React 19, TypeScript, Tailwind CSS v4, Lucide React, Fuse.js (search), Recharts (data visualization).
- **Backend Architecture**: FastAPI REST API (`puutarhakanta-api.onrender.com`), routed through Next.js proxy route `/api/proxy/[...path]`.
- **Authentication**: JWT authentication stored in `localStorage` under `garden_token`. Header `Authorization: Bearer <token>` is required for protected endpoints.
- **Localization**: Dual-language support (`en` and `fi`) managed via `@/contexts/LanguageContext` and dictionaries in `@/locales/`.

## 2. Layout & Styling System
The application relies on custom CSS design tokens and utility classes defined in `app/globals.css`. **Prefer using these established utility classes over inline styles or raw Tailwind classes** to ensure UI consistency:
- **Buttons**: Use `.btn-primary`, `.btn-secondary`, `.btn-destructive`, `.btn-sm`, or `.btn-icon`.
- **Containers**: Wrap content areas in `.card` and page containers in `.page-wrapper`.
- **Headers**: Page titles and actions must use `.page-header`, `.page-header__title`, and `.page-header__actions`.
- **Grid Layouts**: Avoid hardcoding static inline `gridTemplateColumns`. `globals.css` enforces `[style*="grid-template-columns"]` override to `1fr` on mobile viewports (`<= 768px`) to preserve responsiveness.
- **Tables**: Wrap data tables inside `.table-scroll` for overflow handling.

## 3. Component & Data Display Conventions
- **Read-Only Data Display**: Use `<dl>` (description lists) styled inside `.card` containers for single entity details, or mapped card grids / tables for one-to-many child records (e.g., cultivation notes, habitats, synonyms).
- **Forms & Data Entry**: Forms for adding or editing data MUST NOT be fully inline on detail pages unless specified. Always encapsulate forms inside the `@/components/ui/Modal` component, triggered by an "Add" or "Edit" button in the page header or section actions.
- **Date Inputs**: Standardize all date selections across the UI using `<input type="date" />`.
    - **Dropdowns & Searches**: Use `@/components/ui/SearchableSelect` or `@/components/ui/AutocompleteSearch` for foreign key lookups (e.g., selecting taxa, suppliers, or references).
## 4. API & Backend Interaction Rules
- **API Client**: Always use the centralized `apiFetch` helper in `@/lib/api/client.ts` for network requests.
- **Creation Payload Primary Keys (422 Errors)**: The FastAPI backend strictly validates Pydantic models. When sending POST payloads to create new records (e.g. `naytteen_nro`, `hankintaID`, `synonyymin_nro`), primary key fields must be passed as `0` instead of `null` or `undefined` to avoid `422 Unprocessable Entity` errors.
- **Missing HTTP Methods (405 Errors)**: If an API request returns `405 Method Not Allowed`, verify that the FastAPI route file has the requisite `@router.post`, `@router.put`, or `@router.delete` endpoints registered.

## 5. Localization & Language Best Practices
- Keep default fallback text in English.
- Use `useLanguage()` from `@/contexts/LanguageContext` to retrieve active translations. Add missing UI string keys to both `@/locales/en_*.ts` and `@/locales/fi_*.ts`.
