<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:application-design-rules -->
# Application Design & Structure Guidelines

## Layout and Styling
1. **Globals CSS Framework:** The app relies heavily on custom CSS utility classes defined in `app/globals.css`. Prefer using these over bare Tailwind where applicable to maintain consistency:
   - `.btn-primary`, `.btn-secondary`, `.btn-destructive`, `.btn-icon` for buttons.
   - `.card` for container areas.
   - `.page-header` and `.page-header__title` for top-level page headers.
2. **Responsive Grids:** Avoid hardcoding inline grid styles (e.g., `style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}`). If used, be aware that `globals.css` overrides `[style*="grid-template-columns"]` to force `1fr` on mobile view (`max-width: 768px`) to prevent broken layouts.
3. **Data Display Pattern:** Sub-pages (like Properties, Cultivation, Global Dist) should display their data in a read-only format directly on the page, using a `<dl>` (description list) inside a `.card` for one-to-one records, or a mapped list of cards for one-to-many records.
4. **Forms and Modals:** Forms for Adding and Editing data should NOT be fully inline on the page unless absolutely necessary. Instead, use the `@/components/ui/Modal` component to encapsulate the form, triggered by an "Add" or "Edit" button in the page header. 

## API & Backend Caveats
1. **Validation Errors (422):** The FastAPI backend relies on Pydantic models. Sometimes primary keys for newly created items (e.g. `naytteen_nro` for samples) are strictly typed as `int`. You MUST pass `0` in the payload for creation instead of omitting it or passing `null`, otherwise the backend returns a `422 Unprocessable Entity` error.
2. **Method Not Allowed (405):** Some backend endpoint files (e.g. `kasvin_kayttotarkoitus.py`) might have originally been written as read-only. If a frontend form fails with a `405 Method Not Allowed`, ensure the backend explicitly has `@router.post`, `@router.put`, and `@router.delete` endpoints defined.

## Best Practices
- Every date field across the app should be implemented using a standard `<input type="date" />`.
- All default application text must be in English. Finnish versions will be added later if needed.
<!-- END:application-design-rules -->
