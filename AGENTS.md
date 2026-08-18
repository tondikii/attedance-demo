# AGENTS.md — Attedance — Aturan Operasional AI Agent

> Turunan dari: `PRD.md` (business) + `ARCHITECTURE.md` (teknis). Dokumen ini HANYA berisi instruksi operasional actionable untuk AI coding agent. Jangan ulang narasi arsitektur — rujuk file sumber jika butuh detail.

## 0. Wajib Baca Sebelum Kerja

1. Baca `PRD.md` untuk scope bisnis & acceptance criteria.
2. Baca `ARCHITECTURE.md` untuk stack, schema, flow, dan keputusan teknis.
3. Baca `TASKS.md` untuk fase & checklist yang sedang dikerjakan.
4. Jangan putuskan hal bisnis/teknis yang sudah diputuskan di PRD/ARCHITECTURE — jika ragu, tanya manusia, jangan asumsi.

## 1. Stack yang Dikunci (Jangan Ganti Tanpa Approval)

- Runtime & PM: **Bun (latest stable)** — `bun.lockb`, `bun install --frozen-lockfile` di CI.
- Monorepo: **Turborepo + Bun workspaces** — `apps/*`, `packages/*`.
- Backend: **Elysia + TypeBox** (validasi via `t` dari Elysia).
- DB: **Postgres 16 + Drizzle ORM + Drizzle Kit** untuk migrasi.
- Web: **SolidJS + Solid Router + Vite** — jangan pakai React/Svelte.
- Landing: **Astro + Tailwind** (app terpisah).
- Mobile: **Expo React Native (Android only)** — managed workflow, EAS Build.
- Storage: **R2/S3 presigned** — jangan proxy file besar lewat API.
- Email: **Resend**. Push: **Expo Push**. Payment: **Midtrans**.
- Semua deps **latest stable** (bukan canary/beta). Jika butuh downgrade, catat alasan.

## 2. Struktur Repo — Jangan Ubah Tanpa Diskusi

```
apps/api, apps/web, apps/mobile, apps/landing
packages/shared, packages/api-client, packages/eslint-config, packages/tsconfig
turbo.json, docker-compose.yml, .env.example
```

- `@attedance/shared` = single source of truth untuk DTO, enum, konstanta (radius, grace, status).
- `@attedance/api-client` = Eden Treaty client — web & mobile WAJIB pakai ini, jangan hardcode fetch manual ke `/api`.
- Jangan buat package baru tanpa alasan jelas; usulkan dulu.

## 3. Package Manager & Scripts

- WAJIB `bun` untuk install/run. Jangan pakai npm/yarn/pnpm.
- Root scripts via `turbo.json`: `dev`, `build`, `lint`, `typecheck`, `test`, `db:generate`, `db:migrate`, `db:seed`.
- Jalankan `bun run typecheck` & `bun run lint` sebelum anggap task selesai.
- Env: duplikasi dari `.env.example`; jangan commit `.env`. Secrets via VPS env.

## 4. Konvensi Kode

- Bahasa: **kode & komentar = Inggris**, docs/commit/PR = Indonesia (atau Inggris konsisten jika diminta reviewer).
- TypeScript strict `true`. Jangan pakai `any`; pakai `unknown` + narrow.
- Validasi input: di API pakai **TypeBox** dari `@attedance/shared`; di form web/mobile boleh Zod tapi schema harus re-export dari shared agar konsisten.
- Semua query tenant-scoped WAJIB filter `company_id = user.company_id` (middleware tenant) — jangan lupa.
- Waktu: pakai **jam server** (UTC → `Asia/Jakarta`); jangan pakai `new Date()` dari client sebagai kebenaran.
- Lokasi: hitung `haversine` di server; tolak jika `accuracy > 50m` atau `isFromMockProvider === true` (Android).
- Upload: presign → PUT ke R2 → simpan `key` saja. Validasi `ext`/`MIME` + max 5MB selfie / 10MB lampiran.
- Error shape konsisten: `{success:false, error:{code,message,details}}`.
- Jangan hardcode radius/grace/status string — ambil dari `@attedance/shared`.

## 5. Do / Don't

**Do:**
- Reuse schema/constant dari `@attedance/shared`.
- Tulis migrasi via `drizzle-kit generate` — jangan edit SQL manual tanpa migrasi.
- Tambah `attendance_audits` tiap koreksi approved (before/after jsonb).
- Pakai `Bun.password.hash` (argon2) untuk password.
- Rate limit route `auth` & `attendance`.

**Don't:**
- Jangan putuskan ulang stack/library di tengah task — rujuk ARCHITECTURE.
- Jangan simpan foto/lampiran sebagai base64 di DB/API body.
- Jangan bypass tenant check atau buat endpoint tanpa `auth`+`tenant` guard (kecuali public: landing, health, auth).
- Jangan ubah jadwal historis retroaktif — perubahan jadwal hanya untuk hari berikutnya (kecuali PRD diubah).
- Jangan commit `bun.lockb` conflict tanpa `bun install`.
- Jangan buat role baru (manager, super admin) di MVP — hanya `admin` & `employee`.

## 6. Testing

- Framework: **Vitest** untuk unit/integration (api, web, shared), **Playwright** untuk E2E (web & landing).
- Mobile: Vitest + Expo Jest preset secukupnya; E2E mobile manual di Fase 4 (jika perlu, tambah Maestro/Detox — usulkan dulu).
- Pattern: `*.test.ts` colocation atau `__tests__/`; mock R2/Resend/Midtrans.
- Coverage target tidak wajib 100% di MVP, tapi happy path PRD (F-01..F-15) harus ter-cover.
- Playwright: `playwright-cli install --skills` sudah di-setup — pakai skill tersebut untuk generate & run E2E.

## 7. Lint / Format / Typecheck

- **ESLint flat + Prettier** (shared di `packages/eslint-config`). Jangan pakai Biome tanpa approval.
- Pre-commit via `husky + lint-staged` (jika ada) — jangan `--no-verify` sembarangan.
- `bun run lint` & `bun run typecheck` harus hijau sebelum push.

## 8. Git & Commit

- Branch: `feat/*`, `fix/*`, `chore/*` dari `main`. Jangan push langsung ke `main` tanpa PR/review.
- Commit: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`) — bahasa Indonesia atau Inggris konsisten per PR.
- PR: sertakan checklist AC dari PRD yang dipenuhi + screenshot untuk UI.

## 9. Keamanan & Data

- Hash password, JWT access 15m + refresh 7d (httpOnly cookie web, SecureStore mobile), rotation & revoke.
- CORS hanya untuk origin web & landing. Rate limit auth/attendance.
- Jangan log PII/password/token. Mask di log.
- Presigned URL expiry 5m (upload) / 1 jam (read). Jangan expose R2 secret ke client.

## 10. Skills & Subagents

- Subagents ada di `.commandcode/agents/` — baca `AGENT.md` masing-masing sebelum pakai.
- Skills: `ui-ux-pro-max` (`uipro init --ai universal` untuk web/landing/mobile) & `playwright-cli` (`playwright-cli install --skills`) WAJIB dipakai sesuai relevansi — jangan duplikasi workflow yang sudah ada di skill.
- Jika butuh skill baru, buat via `/skill-builder` satu-satu; jangan bundel banyak job dalam satu skill.

## 11. Workflow Fase (Rujuk TASKS.md)

- Kerjakan per **Fase** sesuai `TASKS.md`; tiap fase ada `STOP — review checkpoint` — berhenti & tunggu approval manusia sebelum lanjut.
- Fase 1: scaffold & shared — belum ada business logic/UI.
- Fase 2: UI mock data saja — belum wiring API.
- Fase 3: API + wiring — ganti mock dengan Eden client.
- Fase 4: E2E + polish — jangan mulai sebelum Fase 3 approved.

## 12. Jika Menemukan Keputusan Lintas Dokumen

- Catat sebagai **Open Question** untuk dokumen pemiliknya (PRD/ARCHITECTURE), jangan diputuskan di sini.
- Jika blocker, tanya manusia via AskUserQuestion dengan opsi konkret.

---

**Intisari:** Ikuti PRD untuk *apa* yang dibangun, ARCHITECTURE untuk *bagaimana*, dan dokumen ini untuk *aturan main* setiap sesi. Konsisten, ringan, type-safe, tenant-isolated.
