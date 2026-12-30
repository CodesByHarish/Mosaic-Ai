# Module Integration Guide

Each module (`twin`, `mail`, `browse`, `meet`, `graph`) already has:
- Registered FastAPI router at `/api/v1/<module>`
- Registered Next.js route at `/<module>`
- Module directory in `backend/app/modules/<module>/` and `frontend/src/modules/<module>/`

Developers can add routes, components, hooks, and services inside their owned module directories without editing `backend/app/main.py` or `frontend/src/app/(dashboard)/layout.tsx`.
