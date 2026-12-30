# Architecture Overview

Mosaic AI uses a modular monolith architecture with a unified FastAPI backend, a single PostgreSQL database, a Next.js App Router frontend, and a Manifest V3 Chrome extension.

## Key Design Principles
1. **Single Shared Intelligence Contract**: All channels (`twin`, `mail`, `browse`, `meet`) call `/api/v1/evaluate` and `/api/v1/disclosures`.
2. **Draft vs. Confirmed History Separation**: Evaluating a draft (`POST /api/v1/evaluate`) never mutates confirmed recipient disclosure history. Only `POST /api/v1/disclosures` with verified `evaluation_id`, matching `content_hash`, and `idempotency_key` records a confirmed disclosure.
3. **Strict Tenant Isolation**: Every query and foreign key on tenant-scoped tables is bound to `organization_id`.
