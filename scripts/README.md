# Scripts

No repository scripts yet. Everyday tasks are npm scripts in `frontend/package.json`:

| Command (run in `frontend/`) | What it does |
| --- | --- |
| `npm run dev` | Development server on http://localhost:3000 |
| `npm run check` | Typecheck, lint, unit/component tests, production build |
| `npm run test:e2e` | Builds, serves on :3200 and runs Playwright + axe |

Scripts must never automate or query the official railway portal.
