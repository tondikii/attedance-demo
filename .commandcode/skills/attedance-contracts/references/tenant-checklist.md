# Tenant Checklist — Before Merging Any Endpoint

- [ ] Route has `auth` + `tenant` guard except public: `health`, `auth/*`, landing.
- [ ] All Drizzle queries filter `company_id = ctx.user.companyId`.
- [ ] Admin-only routes guard `isAdmin` (company settings, employees, approvals, export, billing).
- [ ] No `any` — schemas from `@attedance/shared` (TypeBox). Constants from shared, not hardcoded.
- [ ] Time via server clock (UTC → Asia/Jakarta), not client `new Date()`.
- [ ] Error shape `{success, error:{code,message,details}}`.
- [ ] `bun run typecheck && bun run lint` green.
