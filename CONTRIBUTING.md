# Contributing to Mosaic AI

## 1. Clone & Setup (Windows PowerShell)

```powershell
git clone <YOUR_GITHUB_REPO_URL>
cd mosaic-ai
git checkout develop
npm run setup
```

## 2. Create Your Module Feature Branch

```powershell
git checkout -b feature/twin    # Member 1
git checkout -b feature/mail    # Member 2
git checkout -b feature/browse  # Member 3
git checkout -b feature/meet    # Member 4
```

## 3. Daily Commands

- Start Database (Docker): `npm run db:up`
- Run Migrations: `npm run db:migrate`
- Seed Dev Data: `npm run db:seed`
- Start Frontend + Backend: `npm run dev`
- Build Extension: `npm --prefix extension run build`
- Run All Tests: `npm run test`
- Run Linters: `npm run lint`

## 4. Synchronizing with `develop` & Shared Contracts

```powershell
git fetch origin
git rebase origin/develop
```

If you modify backend Pydantic schemas, regenerate shared OpenAPI & TypeScript types:

```powershell
npm run contracts:generate
```

Prefer additive, backward-compatible API changes and coordinate shared edits via pull requests.
