---
name: attedance-contracts
description: Enforce shared TypeBox schemas and company_id tenant isolation for Elysia routes. Use when adding or changing any API endpoint, Drizzle query, or shared DTO.
---

# Attedance Contracts — Shared Schema & Tenant Guard

Single capability: keep type-safe contracts and tenant isolation consistent across `packages/shared` and `apps/api`.

## When to Activate
- Adding or changing any `apps/api` route or Drizzle query.
- Changing DTOs, enums, or constants in `packages/shared`.

## Steps (imperative)

1. **Read source of truth first:** `packages/shared/src/schemas/**`, `packages/shared/src/enums.ts`, `packages/shared/src/constants.ts`, `packages/shared/src/pricing.ts`.
2. **Change shared first:** add/update TypeBox schema and enum/constant in `@attedance/shared`. Do not define inline schemas in `apps/api`.
3. **Import in API:** in `apps/api` import from `@attedance/shared`, use `t` (Elysia TypeBox) wrapper if needed. Re-export Zod for web/mobile forms from shared when necessary.
4. **Tenant isolation:** every tenant-scoped Drizzle query MUST filter `company_id = ctx.user.companyId` (from tenant middleware). See `references/tenant-checklist.md`.
5. **Validate business constants from shared:** radius 50–500, grace 0–60, accuracy 50m, time `Asia/Jakarta`. Never hardcode.
6. **Error shape:** `{success:false, error:{code,message,details}}` on failure, `{success:true, data}` on success. Rate limit auth & attendance.

## Supporting Files
- `references/tenant-checklist.md` — checklist before merging any endpoint.

## Example
Add `PATCH /api/leaves/:id`:
- Update `packages/shared/src/schemas/leaves.ts` (TypeBox), export status enum.
- In `apps/api/src/routes/leaves.ts` import schema, add `guard { auth, tenant, isAdmin }`, query `where(eq(leaves.companyId, ctx.user.companyId))`, recompute attendance, return shared DTO.
