# Database & Migrations

## Schema
19 core tables using UUID primary keys, timezone-aware UTC timestamps, and composite `(organization_id, id)` foreign keys preventing cross-tenant references.

## Applying Migrations
```powershell
npm run db:migrate
```

## Creating a New Migration
```powershell
cd backend
.\.venv\Scripts\alembic.exe revision --autogenerate -m "describe_change"
```

## Supabase Row Level Security
Apply `backend/migrations/rls_policies.sql` in the Supabase SQL Editor when deploying to hosted Supabase PostgreSQL.
