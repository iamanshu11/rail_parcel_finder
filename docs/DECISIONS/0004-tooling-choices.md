# ADR-0004: Tooling and repository layout

- Status: Accepted
- Date: 2026-12-16

## Decision

| Concern | Choice | Reason |
| --- | --- | --- |
| Layout | Repository root = monorepo root (`frontend/`, `backend/`, `docs/`, …) | The Git repo `rail_parcel_finder` already is the project; an extra `railway-parcel-tracker/` level adds nothing |
| Framework | Next.js 16 App Router, React 19, TypeScript strict | Requested; server components keep the client bundle small |
| Styling | Tailwind CSS 4 with semantic CSS-variable tokens | One source of truth for light and dark colours |
| Validation | Zod 4 | A schema the future backend can share |
| Unit/component tests | Vitest + React Testing Library | Requested; one runner, no Jest |
| E2E tests | Playwright (Chromium) + axe-core | Real browser, popup and clipboard support, accessibility scans |
| UI library | None | The app has very few components; native `<dialog>` and `<details>` cover modal and FAQ |
| Fonts | System font stacks | No third-party requests; no layout shift |
| Licence | MIT (placeholder) | Owner to confirm |

## Not added, deliberately

- A `LoadingState` component: nothing loads asynchronously in Phase 1.
- Analytics, error-reporting SDKs and external fonts: they would send data to third parties.
- Backend, database, Redis, Docker, Kubernetes: premature, as nothing needs them yet.

## Notes

- Next 16 bundles its documentation in `node_modules/next/dist/docs`. `frontend/AGENTS.md` asks contributors and agents to read it before relying on remembered APIs (for example `middleware` is now `proxy`).
- npm can omit Rolldown's native binding (npm/cli#4828). The fix is a clean reinstall; see `docs/SECURITY.md`.
