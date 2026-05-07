# cgc-grader frontend

React 18 + TypeScript + Vite + Tailwind. Comic-book pre-grading UI.

## Run (Docker)

From the repo root:

```bash
docker compose up
```

Frontend on `http://localhost:5173`, backend on `http://localhost:8000`.

## Run (native, faster on macOS)

```bash
cd frontend
npm install
npm run dev
```

By default the FE talks to `http://localhost:8000`. Override with
`VITE_API_BASE_URL=http://example.com npm run dev`.

## Routes

- `/` — the grading flow (single file → cinematic overlay; ≥ 2 → staggered grid).
- `/styleguide` — visual review surface (palette, type, primitives at all breakpoints).

## Test

```bash
npm test
```

Vitest + msw cover `grade-mapping`, `useGrade`, and `useGradeQueue` (concurrency cap, failure isolation, retry).

## Architecture notes

- **Backend is authoritative** on `score`, `grade`, `label`, and `verdict`. The dial animates the *number* only; verdict text is rendered straight from the server response.
- `lib/grade-mapping.ts` is a display-only fallback used by tests and as a defensive shim if the server omits a field.
- `useGradeQueue` caps in-flight uploads at 4. Failures don't block siblings; cards expose retry + remove.
- All animations honor `prefers-reduced-motion`: single-file overlay collapses to a 200ms cross-fade; grid stagger collapses to 0; per-card animations cross-fade.
