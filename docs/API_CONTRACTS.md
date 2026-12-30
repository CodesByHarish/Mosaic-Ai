# API Contracts

All API endpoints are versioned under `/api/v1`.

## Core Contracts
- `POST /api/v1/evaluate`: Evaluates proposed content for a channel and recipient list.
- `POST /api/v1/extract`: Extracts candidate entities.
- `POST /api/v1/redact`: Generates redacted preview content.
- `POST /api/v1/disclosures`: Records a confirmed disclosure with idempotency.

## Generating TypeScript Types from OpenAPI
```powershell
npm run contracts:generate
```
This exports `shared/generated/openapi.json` and regenerates `frontend/src/types/api.generated.ts`.
