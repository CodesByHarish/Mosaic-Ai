# Shared Contracts

This directory holds the canonical API contracts and generated TypeScript types shared across:
- `backend/` (FastAPI Pydantic models -> OpenAPI JSON)
- `frontend/` (TypeScript types generated from OpenAPI)
- `extension/` (Chrome extension API client types)

Do not manually edit files in `shared/generated/`. Regenerate them with:

```powershell
npm run contracts:generate
```
