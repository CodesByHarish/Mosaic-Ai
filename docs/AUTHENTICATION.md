# Authentication & Authorization

## Modes
1. **Development Mode (`DEV_AUTH_ENABLED=true`, `APP_ENV=development`)**: Allows `Bearer dev:<email>` tokens for local testing without Supabase keys. Automatically rejected if `APP_ENV=production`.
2. **Configured Mode (Supabase Auth)**: Verifies Supabase JWTs via `SUPABASE_JWT_SECRET` (HS256) or `SUPABASE_URL/auth/v1/.well-known/jwks.json` (RS256/ES256).

## Roles
- `ADMIN`: Full organization, member, invitation, policy, and integration management.
- `SECURITY_ANALYST`: Review alerts, view authorized relationships, access audit logs.
- `EMPLOYEE`: Access protection modules, manage personal integrations, submit drafts for evaluation.
