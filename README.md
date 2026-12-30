# Mosaic AI — The Information Exposure Firewall

> *"Every piece looks harmless. Together, they reveal everything."*

Mosaic AI is an enterprise AI cybersecurity and Data Loss Prevention (DLP) platform designed to prevent **cumulative information leakage** across websites, emails, browser activity, and live meetings.

## Problem Statement

Traditional DLP inspects isolated messages or files. Attackers and external observers, however, combine fragments disclosed across different channels over time:

- **Monday (Mosaic Twin)**: Company website reveals Rahul is the manager of Project NEBULA.
- **Tuesday (Mosaic Mail)**: An email reveals the manager of NEBULA has Employee ID `E101`.
- **Wednesday (Mosaic Browse)**: A portal submission reveals `E101` maps to reference code `X789`.
- **Thursday (Mosaic Meet)**: A shared dashboard reveals `X789` has a confidential medical condition.

Mosaic AI evaluates proposed disclosures against organization- and recipient-specific knowledge histories before delivery.

## Architecture

```mermaid
flowchart LR
  Twin["Mosaic Twin (Web)"] --> API["FastAPI /api/v1"]
  Mail["Mosaic Mail (Gmail)"] --> API
  Browse["Mosaic Browse (Chrome Ext)"] --> API
  Meet["Mosaic Meet (OCR)"] --> API
  WebUI["Next.js Dashboard"] --> API
  API --> Auth["Supabase Auth / Dev Auth"]
  API --> Engine["Shared Intelligence Contract"]
  API --> DB["PostgreSQL (Tenant Isolated)"]
  Engine --> Graph["Mosaic Graph (NetworkX / React Flow)"]
```

## Five Modules

1. **Mosaic Twin** (Member 1): Public organizational information intelligence.
2. **Mosaic Mail** (Member 2): Email and document protection using Gmail integration.
3. **Mosaic Browse** (Member 3): Chrome extension (Manifest V3) for browser-based protection.
4. **Mosaic Meet** (Member 4): Real-time screen-sharing protection using screen capture and OCR.
5. **Mosaic Graph** (All Members): Centralized relationship visualization and cybersecurity dashboard.

## Technology Stack

- **Frontend**: Next.js (App Router), TypeScript (strict), React, Tailwind CSS, Lucide React, Motion, TanStack Query, Zustand, React Hook Form, Zod, Recharts, React Flow.
- **Backend**: Python, FastAPI, Uvicorn, SQLAlchemy 2.x, Pydantic v2, Alembic, NetworkX, Psycopg, Pytest, HTTPX.
- **Database & Auth**: PostgreSQL (Docker Compose locally or Supabase PostgreSQL), Supabase Auth, Supabase Storage.
- **Extension**: Manifest V3, TypeScript, Vite, React.

## Quick Start (Windows PowerShell)

### Prerequisites
- Node.js 20+
- Python 3.11 or 3.12
- Docker Desktop (or local PostgreSQL / hosted Supabase PostgreSQL)

### Installation & Run

```powershell
npm run setup
npm run db:up        # Starts PostgreSQL via Docker (skip if using hosted Supabase/local PG)
npm run db:migrate   # Applies Alembic migrations
npm run db:seed      # Seeds NovaTech Solutions synthetic dev data
npm run dev          # Starts Frontend (http://localhost:3000) & Backend (http://localhost:8000)
```

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Swagger Docs (dev)**: http://localhost:8000/docs

### Chrome Extension (Load Unpacked)

```powershell
npm --prefix extension run build
```
1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select `extension/dist`.

## Testing & Linting

```powershell
npm run test   # Runs backend pytest, frontend vitest, and extension vitest
npm run lint   # Runs ESLint and Ruff
npm run build  # Builds Next.js production bundle and Chrome extension
```

## Team Ownership

See [docs/TEAM_OWNERSHIP.md](docs/TEAM_OWNERSHIP.md) for exact directory ownership across Members 1–4.

## Current Implementation Status

- **Completed in Foundation**: Monorepo, FastAPI core, 19-table PostgreSQL schema + Alembic migrations, Supabase/Dev Auth, RBAC, Organization & Invitation flow, Recipients CRUD, Alerts, Audit Logs, Policies, Deterministic Mock Intelligence Engine, Next.js Dark/Light Design System, Component Library, Module Placeholders, Chrome Extension MV3 Foundation, Automated Tests, and GitHub Actions CI.
- **Intentionally Unimplemented (Module Phase)**: Real AI/NLP extraction (`Presidio`/`Groq`), Gmail OAuth sync, active browser DOM monitoring, live OCR screen capture, and interactive React Flow graph queries.
