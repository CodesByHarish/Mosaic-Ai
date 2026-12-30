# Setup Guide (Windows & Hosted Supabase)

## Option A: Local Development with Docker PostgreSQL
1. Run `npm run setup`.
2. Start PostgreSQL: `npm run db:up`.
3. Run migrations: `npm run db:migrate`.
4. Seed dev data: `npm run db:seed`.
5. Start app: `npm run dev`.

## Option B: Without Docker (Hosted Supabase or Local PostgreSQL)
1. Create a free Supabase project or install PostgreSQL locally.
2. Set `DATABASE_URL` in `backend/.env` to your PostgreSQL connection string.
3. Run `npm run db:migrate` and `npm run db:seed`.
4. Start app: `npm run dev`.
