# TASKS — Attedance MVP

> Sumber: PRD.md (F-01..F-15) + ARCHITECTURE.md + AGENTS.md
> Cara pakai: kerjakan per Fase berurutan. Jangan lanjut fase berikutnya sebelum `STOP` di-approve manusia.

---

## Fase 1: Foundation — Scaffold, Shared, DB (tanpa business logic/UI)

> Deliverable: repo monorepo jalan, DB migrate, shared schema siap, API health, web/mobile/landing scaffold kosong tapi build.

- [x] 1.1 Init monorepo: `package.json` workspaces `apps/*` `packages/*`, `turbo.json`, `bun.lockb`, `.gitignore`, `.editorconfig`
- [x] 1.2 `packages/tsconfig` + `packages/eslint-config` (flat + Prettier) + root `eslint` & `prettier` config
- [x] 1.3 `packages/shared`: `src/schemas/*` (TypeBox), `src/enums.ts` (role, status, leave type, correction kind), `src/constants.ts` (radius 50-500, grace 0-60, accuracy 50m), `src/pricing.ts`
- [x] 1.4 `packages/api-client`: Eden Treaty wrapper (`createClient`) untuk web & mobile
- [x] 1.5 `apps/api`: Elysia scaffold, `src/index.ts`, `GET /api/health`, Pino logger, CORS, error shape `{success}`, rate-limit placeholder
- [x] 1.6 Drizzle setup: `drizzle.config.ts`, `apps/api/src/db/schema.ts` (companies, users, invites, subscriptions, attendances, attendance_audits, leaves, corrections, notifications, refresh_tokens, webhook_events), `drizzle-kit generate` + `migrate`
- [x] 1.7 `docker-compose.yml` (api, postgres:16, caddy), `.env.example` (DATABASE_URL, JWT secrets, R2, RESEND, MIDTRANS, SENTRY), `apps/api/Dockerfile`
- [x] 1.8 Seed: demo company + admin + 2 employees, schedule 09:00-17:00 grace 15, radius 150m, trial 14d
- [x] 1.9 `apps/web`: SolidJS + Vite + Solid Router scaffold, path alias `@attedance/*`, `bun run dev` jalan
- [x] 1.10 `apps/mobile`: Expo init (Android only), `expo-router` atau React Navigation, SecureStore, expo-location/image-picker/notifications deps installed, `bun run dev` (expo start) jalan
- [x] 1.11 `apps/landing`: Astro + Tailwind scaffold, `src/pages/index.astro` kosong, build SSG jalan
- [x] 1.12 CI: `.github/workflows/ci.yml` (`bun install --frozen-lockfile` → `turbo run lint typecheck test build`)
- [x] 1.13 Verifikasi: `bun run lint`, `bun run typecheck`, `bun run build`, `docker compose up` health hijau

> **STOP — review checkpoint Fase 1** — jangan lanjut sebelum manusia approve. Demo: `docker compose up` + `GET /api/health` + `turbo run build` hijau.

---

## Fase 2: Frontend (Mock Data) — UI tanpa API asli

> Deliverable: semua screen/flow PRD bisa di-klik dengan dummy data lokal (belum Eden). Kepatuhan: pakai `uipro` skill untuk setiap screen.

### Fase 2A: Web Dashboard (SolidJS) — Mock

- [x] 2A.1 Setup `uipro` di web: jalankan `uipro init --ai universal` untuk web (jika belum), terapkan design token
- [x] 2A.2 Auth mock: `/login`, `/register` (company), `/forgot-password` — form + validasi + dummy submit
- [x] 2A.3 Layout dashboard: sidebar, header, banner trial `Sisa X hari`, guard mock
- [x] 2A.4 Dashboard ringkas (F-12): kartu total/sudah/belum/terlambat/izin/alpha + list belum absen & terlambat (mock)
- [x] 2A.5 Company settings (F-01..F-03): form profil perusahaan, peta Leaflet pin + radius slider 50-500m, jadwal in/out + grace (mock)
- [x] 2A.6 Employees (F-04): tabel, invite modal (nama+email), badge pending/aktif/nonaktif, search, nonaktifkan (mock)
- [x] 2A.7 Attendance — Daily (F-11): tabel per tanggal, filter tanggal/status/search, badge on_time/late/alpha/leave/sick/corrected (mock)
- [x] 2A.8 Attendance — Monthly (F-11): ringkasan per karyawan, agregat konsisten dengan daily mock, filter bulan
- [x] 2A.9 Ekspor mock: tombol CSV/XLSX → download dummy file dengan header benar
- [x] 2A.10 Leaves & Corrections (F-09..F-10): list pending/approved/rejected, detail + approve/reject + catatan (mock)
- [x] 2A.11 Billing (F-13): paket Starter/Growth/Scale dari `shared/pricing.ts`, status trial, CTA checkout (mock), block overlay jika expired mock
- [x] 2A.12 Notifikasi in-app mock: bell + badge unread, dropdown, polling 30s mock
- [x] 2A.13 Empty & error states untuk semua halaman + responsive

> **STOP — review checkpoint Fase 2A** — demo web mock click-through.

### Fase 2B: Mobile (Expo Android) — Mock

- [x] 2B.1 Setup `uipro` untuk mobile (design token yang konsisten dengan web)
- [x] 2B.2 Auth mock: Login, Accept Invite (token), Forgot Password — SecureStore mock
- [x] 2B.3 Home: kartu status hari ini, tombol Clock In/Out, state tepat waktu/terlambat/alpha (mock), permission prompt kamera & lokasi
- [x] 2B.4 Clock flow mock: selfie preview, GPS lat/lng/accuracy, mock success/error (di luar radius, accuracy jelek, mock location)
- [x] 2B.5 History: list riwayat pribadi, filter tanggal, thumbnail selfie (mock)
- [x] 2B.6 Leave form: rentang tanggal, jenis, alasan, lampiran picker (mock) + list status
- [x] 2B.7 Correction form: pilih tanggal, kind, alasan, bukti picker (mock) + list status
- [x] 2B.8 Profile & Notifications: profil, jadwal read-only, inbox notifikasi mock
- [x] 2B.9 Offline antre mock: AsyncStorage queue + retry indicator (UI only)

> **STOP — review checkpoint Fase 2B** — demo Expo Go / emulator click-through.

### Fase 2C: Landing (Astro) — Mock/Static

- [x] 2C.1 Setup `uipro` untuk landing, Tailwind token
- [x] 2C.2 Halaman `/`: hero, fitur (F-01..F-15 ringkas), cara kerja 3 langkah, harga dari `shared/pricing.ts`, FAQ, CTA `Coba Gratis 14 Hari` → `/register`
- [x] 2C.3 Halaman `/privacy`, `/terms` (placeholder copy)
- [x] 2C.4 SEO: title/meta/OG per halaman, H1 tunggal, alt, sitemap.xml, robots.txt, schema.org SoftwareApplication, canonical, image optimization
- [x] 2C.5 Verifikasi: Lighthouse SEO & Performance ≥90 mock, link CTA benar

> **STOP — review checkpoint Fase 2C** — demo `apps/landing` build + Lighthouse (Performance 94, SEO 100, A11y 95, BP 100).

> **STOP — review checkpoint Fase 2 (gabungan)** — semua UI mock selesai, belum ada wiring API. Jangan masuk Fase 3 sebelum approve.

---

## Fase 3: Backend & Wiring — API + Ganti Mock dengan Eden

> Deliverable: API real sesuai ARCHITECTURE §7 + wiring web/mobile ke API asli. Shared schema jadi enforcer.

### Fase 3A: Backend API (Elysia)

- [ ] 3A.1 Auth: `POST /api/auth/company/register` (tx companies+users+subscriptions trial 14d, argon2 hash), `POST /api/auth/login`, `POST /api/auth/refresh` (rotation), `POST /api/auth/forgot-password` + `reset-password` (Resend, token 1h hash)
- [ ] 3A.2 Me & Company: `GET /api/me`, `PATCH /api/companies/:id`, `PATCH /api/companies/:id/location` (validasi radius 50-500), `PATCH /api/companies/:id/schedule` (in < out, grace 0-60, tidak retroaktif)
- [ ] 3A.3 Employees & Invites: `POST /api/employees/invite` (token 7d, Resend), `GET /api/employees`, `PATCH /api/employees/:id` (nonaktifkan), `POST /api/invites/accept` (buat employee aktif)
- [ ] 3A.4 Upload: `POST /api/uploads/presign` (purpose selfie/leave/correction, validasi ext/MIME, R2 presigned 5m), signed read URL 1h
- [ ] 3A.5 Attendance: `POST /api/attendance/clock-in` & `clock-out` (haversine, accuracy <50m, mock detection, server-time Asia/Jakarta, cegah duplikat, hitung on_time/late, simpan selfieKey), `GET /api/attendance/me`, `GET /api/attendance/daily`, `GET /api/attendance/monthly`, `GET /api/attendance/export` (csv fast-csv + xlsx exceljs, limit 10k)
- [ ] 3A.6 Aturan alpha: cron `mark-alpha` tiap jam setelah pulang+grace+60m, status alpha jika tanpa clock-in & tanpa leave approved
- [ ] 3A.7 Leaves: `POST /api/leaves` (overlap check, attachmentKey), `GET /api/leaves`, `PATCH /api/leaves/:id` (approve/reject + recompute attendance, notify)
- [ ] 3A.8 Corrections: `POST /api/corrections`, `GET /api/corrections`, `PATCH /api/corrections/:id` (approve → update attendance + insert `attendance_audits` before/after + `is_corrected`)
- [ ] 3A.9 Notifications: `GET /api/notifications`, `PATCH /api/notifications/:id/read`, cron `reminder-clock-in/out` tiap 5m (Expo push + in-app), `trial-reminder` H-3/H-1 (Resend+in-app), `trial-expire` harian + middleware block 402 (kecuali `/billing`/`/subscription`)
- [ ] 3A.10 Subscription: `GET /api/subscription`, `POST /api/subscription/checkout` (Midtrans Snap token), `POST /api/webhooks/midtrans` (verify signature, idempotency `webhook_events`, update subscription)
- [ ] 3A.11 Middleware: auth (JWT 15m/7d), tenant (`company_id` filter), isAdmin guard, rate limit auth 60/menit & attendance 120/menit, CORS allow web+landing
- [ ] 3A.12 Tests backend (Vitest): unit haversine, grace, overlap, presign; integration register→invite→clock→leave→correction→export→billing (mock R2/Resend/Midtrans)

### Fase 3B: Wiring — Ganti Mock dengan API Asli

- [ ] 3B.1 Web wiring: ganti semua mock 2A dengan `@attedance/api-client` (Eden) — auth, company, employees, attendance daily/monthly/export, leaves/corrections, billing, notifications (polling 30s), peta & jadwal real
- [ ] 3B.2 Mobile wiring: ganti mock 2B dengan Eden — login/SecureStore refresh, presign→R2 PUT→clock, history, leave/correction, push token register, offline queue retry real
- [ ] 3B.3 Landing wiring: harga dari `shared/pricing.ts` real, CTA ke `web/register?ref=landing`, sitemap/robots final
- [ ] 3B.4 Penanganan error: toast/message untuk di luar radius, accuracy jelek, mock location, trial expired 402, validasi field per AGENTS.md
- [ ] 3B.5 Verifikasi: `bun run lint && bun run typecheck`, flow manual: register→set lokasi→invite→accept→clock-in/out→izin→koreksi→rekap→ekspor→trial block

> **STOP — review checkpoint Fase 3** — demo end-to-end real (bukan mock). Jangan masuk Fase 4 sebelum approve.

---

## Fase 4: Testing & Polish — E2E + Finalisasi

> Deliverable: E2E hijau untuk flow utama PRD, polish, siap deploy VPS.

- [ ] 4.1 Setup Playwright: `playwright-cli install --skills` + `npx playwright install`, `playwright.config.ts` untuk web & landing, `apps/web/tests/e2e/*`, `apps/landing/tests/e2e/*`
- [ ] 4.2 E2E Web — Onboarding: landing CTA → register company → set lokasi+jadwal → invite employee → accept (via token) → login
- [ ] 4.3 E2E Web — Attendance: daily/monthly tampil benar, filter & search, status on_time/late/alpha/leave/sick/corrected sesuai grace
- [ ] 4.4 E2E Web — Leaves & Corrections: ajukan (via API seed) → admin approve/reject → rekap berubah + audit trail
- [ ] 4.5 E2E Web — Ekspor: export CSV & XLSX header & baris benar, data kosong tetap header
- [ ] 4.6 E2E Web — Billing: banner trial, H-3/H-1 reminder (seed), expired block 402, checkout Snap mock, webhook Midtrans mock → active
- [ ] 4.7 E2E Landing: SEO (title/meta/H1/sitemap/robots), CTA konversi, harga konsisten dengan `shared/pricing.ts`
- [ ] 4.8 E2E Mobile (manual + Vitest): clock-in/out selfie+GPS happy path & error cases (di luar radius, accuracy, mock, duplikat), history, leave/correction
- [ ] 4.9 Polish: empty states, error messages Indonesia ramah, loading skeletons, responsive, Leaflet UX, kompresi selfie, audit trail UI
- [ ] 4.10 Observability: Pino + Sentry wiring, `/api/health`, uptime check
- [ ] 4.11 Deploy dry-run: `docker compose up --build` di VPS staging, env real (R2/Resend/Midtrans sandbox), backup dump ke R2
- [ ] 4.12 Verifikasi akhir: `turbo run lint typecheck test build` hijau, Playwright `npx playwright test` hijau, checklist AC PRD F-01..F-15 centang

> **STOP — review checkpoint Fase 4 (FINAL)** — MVP siap rilis. Tag `v0.1.0-mvp`.

---

## Verifikasi Global

- [ ] `bun run lint` & `bun run typecheck` hijau di semua apps/packages
- [ ] `turbo run build` hijau
- [ ] Playwright E2E hijau untuk web+landing
- [ ] AC PRD F-01..F-15 terpenuhi (checklist di PRD)
- [ ] Tenant isolation diaudit (reviewer-agent)
