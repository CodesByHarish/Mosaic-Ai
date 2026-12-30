# Testing Guide

Run all automated test suites:
```powershell
npm run test
```

Individual suites:
- Backend (Pytest): `npm run test:api`
- Frontend (Vitest): `npm run test:web`
- Extension (Vitest): `npm run test:extension`

Backend tests default to an isolated in-memory SQLite database when `TEST_DATABASE_URL` is unset, and run against PostgreSQL in CI. Never run tests against a production database.
