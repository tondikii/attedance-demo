# ARCHITECTURE — Attedance — MVP

> Status: DRAFT untuk review | Versi: 0.1 | Tanggal: 2026-08-17
> Turunan dari: `attedance-prd.md` (PRD §15 Open Questions dijawab di sini)
> Boundary: Dokumen ini memutuskan SEMUA hal teknis. Jangan mengulang narasi bisnis PRD — refer saja.

## 1. Ringkasan & Prinsip

Arsitektur MVP Attedance: monorepo Turborepo + Bun workspaces, 4 apps (api, web, mobile, landing), 1 DB Postgres + Drizzle, storage S3/R2, auth JWT, deploy VPS Docker. Prioritas: ringan, type-safe end-to-end, SEO optimal untuk landing, dan siap scale multi-tenant.

Prinsip:
- **Type-safe contract first** — shared schema (TypeBox/Zod) jadi sumber kebenaran API.
- **Server sebagai sumber kebenaran** untuk waktu & lokasi.
- **Satu DB, isolasi per `company_id`** di semua tabel tenant-scoped.
- **Latest stable** untuk semua deps; jika belum stable pakai latest stable (bukan canary/beta).

## 2. Tech Stack Final

| Layer | Pilihan | Alasan / Catatan | Alternatif ditolak |
|-------|---------|------------------|-------------------|
| Runtime | **Bun (latest stable)** | Native untuk Elysia, cepat, workspaces | Node — lebih lambat, tidak perlu |
| Monorepo | **Turborepo + Bun workspaces** | Cache build, paralel tasks | Nx — overkill |
| Backend | **Elysia (latest stable)** | Eden client, TypeBox validation, Bun-native | Hono/Express — kehilangan Eden DX |
| DB | **Postgres 16 + Drizzle ORM** | Type-safe, ringan, migrasi SQL | Prisma — lebih berat, generate client |
| Validasi | **TypeBox (via Elysia)** + **Zod** di shared jika perlu | Elysia native TypeBox; Zod untuk mobile/web form | — |
| Web Dashboard | **SolidJS + Solid Router + Vite** | Performa ringan sesuai preferensi | Svelte/React — tidak sesuai preferensi ringan |
| Landing | **Astro (SSG) + Tailwind** | SEO optimal, SSG super ringan, app terpisah | Nebeng SolidStart — SSR lebih berat & coupling |
| Mobile | **Expo React Native (latest, Android only)** | Managed workflow, EAS Build untuk Android | Bare RN — kompleksitas tidak perlu |
| Storage | **S3-compatible (Cloudflare R2)** | Presigned upload, murah, CDN | Lokal — tidak scale; Cloudinary — biaya |
| Email | **Resend** | DX bagus, template React Email opsional | Sendgrid — lebih berat setup |
| Push | **Expo Push (Expo Notifications)** | Tanpa FCM manual; fallback in-app | FCM langsung — setup Firebase lebih kompleks |
| Payment | **Midtrans (Snap / Core API)** | Pasar Indonesia, banyak metode lokal | Xendit/Stripe — ditunda |
| Auth | **JWT access (15m) + refresh (7d) httpOnly** | Stateless, mudah untuk web & mobile SecureStore | Session DB — stateful, beban DB |
| Deploy | **VPS/VM + Docker Compose + Caddy/Nginx + GitHub Actions** | Murah, kontrol penuh | Serverless — cold start & biaya |
| Observability | **Pino (log) + Sentry + Uptime check** | — | — |

Versi: selalu `latest` stable per 2026-08-17; jika lib belum stable, pin ke latest stable (bukan next/canary). `package.json` pakai `^` + renovate/dependabot untuk bump.

## 3. Struktur Monorepo

```
/
├─ apps/
│  ├─ api/           # Elysia (Bun) — /api/*
│  ├─ web/           # SolidJS dashboard (Vite)
│  ├─ mobile/        # Expo RN Android
│  └─ landing/       # Astro SSG
├─ packages/
│  ├─ shared/        # @attedance/shared — types, TypeBox/Zod schemas, constants
│  ├─ api-client/    # @attedance/api-client — Eden + fetch wrapper untuk web/mobile
│  ├─ eslint-config/ # shared eslint
│  └─ tsconfig/      # shared tsconfig
├─ docker-compose.yml
├─ turbo.json
└─ package.json (workspaces: ["apps/*","packages/*"])
```

`@attedance/shared` adalah **single source of truth** untuk DTO, enum status, aturan grace, dan konstanta radius.

## 4. High-Level Architecture

```
[Landing Astro SSG] --CTA--> [Web SolidJS] --Eden--> [API Elysia]
                                                |-> Postgres (Drizzle)
[Mobile Expo RN] --Eden---------------------> [API Elysia] -> R2 (presigned)
                                                |-> Resend (email)
                                                |-> Expo Push
                                                |-> Midtrans webhook
                                                |-> Cron (Bun) untuk reminder & alpha
```

- Semua traffic via **Caddy/Nginx** reverse proxy (TLS, routing `/api` → api, `/` web, landing di domain/subdomain terpisah).
- `apps/api` expose `/api/*` + `/api/webhooks/midtrans`.
- `packages/api-client` dipakai web & mobile (Eden Treaty).

## 5. Flow Chart (Business → Teknis)

### 5.1 Registrasi Perusahaan & Trial
```
Landing CTA -> POST /api/auth/company/register {companyName, email, password}
  -> hash password (argon2/bun) -> tx: insert companies + users(admin) + subscriptions(trial 14d)
  -> sign access+refresh JWT -> Resend verification email (opsional, non-blocking)
  -> return {token} -> Web redirect /dashboard -> cron sets trial end banner
```

### 5.2 Undang Karyawan
```
Admin POST /api/companies/:id/invites {name,email} (auth: admin, tenant check)
  -> insert invites (token, expires 7d) -> Resend email with link `web/accept?token=`
  -> Mobile/Web accept: POST /api/invites/accept {token, password} -> create user (employee, active)
```

### 5.3 Clock-In/Out (Sumber waktu = server)
```
Mobile: get GPS + selfie (expo-location high accuracy, expo-image-picker)
  -> POST /api/attendance/clock-in {photoKey, lat, lng, accuracy}
     * photoKey didapat via presigned upload R2 (PUT langsung dari mobile) — tidak lewat API body
  -> API: verify JWT, load company location/radius/schedule, validate:
       - distance = haversine(lat,lng, company.lat/lng) <= radius
       - accuracy < 50m (config)
       - now = server time (UTC, convert ke WIB per company tz) — tolak jika jam perangkat selisih >5m dari server (opsional warn)
       - belum ada clock-in hari ini
       - dalam trial/subscription aktif
     -> hitung status: tepat waktu jika clock_in <= schedule.in + grace else terlambat
     -> insert attendance {selfieKey, lat/lng, status} -> return
  Clock-out mirip, wajib sudah clock-in hari itu.
```

### 5.4 Izin & Koreksi Approval
```
Employee POST /api/leaves {start,end,type,reason, attachmentKey?}
  -> validate overlap -> insert pending -> notify admin (in-app + push + email)
Admin PATCH /api/leaves/:id {action: approve|reject, note}
  -> update status, set approver_id -> recompute attendance status untuk rentang -> notify employee
Koreksi: POST /api/corrections {date, kind, reason, proofKey?} -> admin approve -> update attendance + insert attendance_audits (before/after)
```

### 5.5 Rekap & Ekspor
```
Admin GET /api/attendance/daily?date=&status=&q= -> SQL filter by company_id + date
     GET /api/attendance/monthly?month= -> agregasi
     GET /api/attendance/export?from=&to=&format=csv|xlsx -> stream file (csv via fast-csv, xlsx via exceljs) — limit 10k rows, paginate jika lebih
```

### 5.6 Cron Jobs (Bun cron / node-cron di api)
- `reminder-clock-in` tiap 5m: cari company dengan jadwal masuk -15m, kirim Expo push + in-app untuk employee yang belum in.
- `reminder-clock-out` serupa untuk pulang.
- `mark-alpha` tiap jam setelah pulang+grace+60m: tandai hari kerja tanpa clock-in & tanpa leave approved → status alpha.
- `trial-reminder` harian: H-3 & H-1 trial habis → email + in-app.
- `trial-expire` harian: set subscription expired, blokir operasional (middleware cek subscription).

## 6. Database Schema (Postgres + Drizzle)

> Semua tabel tenant-scoped punya `company_id` FK kecuali `companies`, `subscriptions`, `webhooks`. Index komposit `(company_id, date)` untuk attendance. Soft delete via `deleted_at` jika perlu; MVP pakai hard delete untuk invites saja.

```sql
companies(id pk, name, address, lat double, lng double, radius_m int check 50-500,
          schedule_in time, schedule_out time, grace_minutes int default 15,
          timezone text default 'Asia/Jakarta', created_at, updated_at)

users(id pk, company_id fk nullable for admin? -> companies, email unique, password_hash,
      name, role enum('admin','employee'), status enum('pending','active','inactive'),
      created_at, updated_at, deleted_at)
-- admin juga punya company_id; super tanpa company tidak ada di MVP
-- unique(email, company_id) untuk employee; admin email global unique

invites(id pk, company_id fk, email, token unique, expires_at, accepted_at, created_at)

subscriptions(id pk, company_id fk unique, status enum('trialing','active','past_due','canceled','expired'),
              trial_ends_at, current_period_ends_at, midtrans_order_id, midtrans_status, plan enum('starter','growth','scale'))

attendances(id pk, company_id fk, user_id fk, date date, clock_in_at timestamptz, clock_out_at timestamptz,
            clock_in_lat double, clock_in_lng double, clock_in_accuracy double, clock_in_selfie_key text,
            clock_out_lat double, clock_out_lng double, clock_out_accuracy double, clock_out_selfie_key text,
            status enum('on_time','late','alpha','leave','sick','corrected') , is_corrected bool default false,
            created_at, updated_at,
            unique(company_id, user_id, date))

attendance_audits(id pk, attendance_id fk, company_id fk, changed_by fk users, before jsonb, after jsonb, reason text, created_at)

leaves(id pk, company_id fk, user_id fk, start_date date, end_date date, type enum('leave','sick'), reason text,
       attachment_key text, status enum('pending','approved','rejected'), approver_id fk users nullable,
       approver_note text, created_at, updated_at)
-- constraint: end_date >= start_date, overlap check di app layer

corrections(id pk, company_id fk, user_id fk, attendance_id fk nullable, date date, kind enum('forgot_in','forgot_out','gps_fail','wrong_time','other'),
            reason text, proof_key text, status enum('pending','approved','rejected'), approver_id fk, approver_note text, created_at, updated_at)

notifications(id pk, company_id fk, user_id fk, type enum('reminder_in','reminder_out','leave_submitted','leave_result','correction_submitted','correction_result','trial_reminder'),
              title, body, data jsonb, is_read bool default false, created_at)

refresh_tokens(id pk, user_id fk, token_hash text, expires_at, revoked_at, created_at)
-- atau cukup JWT refresh tanpa DB; dipilih: simpan hash untuk revoke

webhook_events(id pk, source text, payload jsonb, processed bool, created_at)
```

**Relasi & Isolation:**
- Semua query API wajib filter `company_id = ctx.user.company_id` (middleware tenant). Admin tidak bisa akses company lain.
- Index: `attendances(company_id, date)`, `attendances(user_id, date)`, `leaves(company_id, status)`, `notifications(user_id, is_read, created_at)`.

**Migrasi:** Drizzle Kit `drizzle.config.ts` → `drizzle-kit generate/migrate`, seed untuk demo company.

## 7. API Design (Elysia)

- Base: `/api/*`, version `/api/v1` opsional (MVP tanpa version prefix, siapkan folder v1).
- Auth: `Authorization: Bearer <access>`; refresh via `POST /api/auth/refresh {refreshToken}` (httpOnly cookie untuk web, body untuk mobile SecureStore).
- Tenant middleware: `derive user -> load company + subscription -> block if expired & route != /billing`.
- Validation: TypeBox schemas dari `@attedance/shared`.
- Error shape: `{success:false, error:{code,message,details}}`, success: `{success:true, data}`.
- Rate limit: 60 req/menit per IP untuk auth, 120 untuk attendance (in-memory atau Redis jika ada; MVP in-memory via `elysia-rate-limit`).
- Upload: `POST /api/uploads/presign {purpose: 'selfie'|'leave'|'correction', ext}` → `{url, key, expiresAt}` (R2 presigned PUT, 5m).

**Endpoints MVP (ringkas):**

```
POST   /api/auth/company/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
GET    /api/me
PATCH  /api/companies/:id (admin)
PATCH  /api/companies/:id/location
PATCH  /api/companies/:id/schedule
GET    /api/employees              POST /api/employees/invite  PATCH /api/employees/:id
POST   /api/invites/accept
POST   /api/attendance/clock-in    POST /api/attendance/clock-out
GET    /api/attendance/me          GET /api/attendance/daily  GET /api/attendance/monthly GET /api/attendance/export
POST   /api/leaves   GET /api/leaves  PATCH /api/leaves/:id
POST   /api/corrections  GET /api/corrections  PATCH /api/corrections/:id
POST   /api/uploads/presign
GET    /api/notifications  PATCH /api/notifications/:id/read
GET    /api/subscription  POST /api/subscription/checkout  POST /api/webhooks/midtrans
GET    /api/health
```

## 8. Auth & Keamanan

- Hash: `Bun.password.hash` (argon2) atau `bcryptjs` jika portabilitas.
- Access JWT 15m (payload: userId, companyId, role), refresh 7d (httpOnly cookie untuk web, SecureStore untuk mobile). Refresh rotation: tiap refresh terbitkan pair baru, revoke old.
- Reset password: token random 32B, hash di DB, expiry 1 jam, one-time.
- RBAC: guard `isAdmin` untuk company settings, employee list, approvals, export.
- Upload: validasi `ext` & `content-type`, max 5MB selfie, 10MB lampiran, scan via ClamAV opsional (backlog).
- CORS: allow web & landing origin saja.

## 9. Storage (R2 Presigned)

- Bucket: `attedance-uploads` dengan prefix `selfie/{companyId}/{date}/{userId}.jpg`, `leave/{companyId}/{id}`, `correction/{companyId}/{id}`.
- Flow: mobile/web minta presign → PUT langsung ke R2 → simpan `key` ke DB. API tidak proxy file besar.
- Retensi: selfie 1 tahun (config), lampiran 2 tahun; lifecycle rule di R2.
- CDN: R2 public domain dengan signed URL expiry 1 jam untuk tampil foto.

## 10. Notifikasi & Pengingat

- **In-app:** tabel `notifications`, polling/websocket SSE (MVP polling 30s atau SWR); badge unread.
- **Push mobile:** Expo Push via `expo-server-sdk` di api, token disimpan di `users.push_token` (tambah kolom). Cron kirim.
- **Email:** Resend untuk: invite, reset password, trial H-3/H-1, leave/correction submitted & result (opsional, toggle per company).
- Jadwal pengingat: configurable `reminder_minutes_before` (default 15) per company; MVP hardcode 15.

## 11. Subscription & Midtrans

- Trial: `subscriptions.status='trialing'`, `trial_ends_at = created+14d`. Middleware blokir jika `now > trial_ends_at && status != active`.
- Checkout: `POST /api/subscription/checkout {plan}` → create Midtrans Snap token (server) → return `snapToken` → web redirect Snap. Webhook `POST /api/webhooks/midtrans` (verify signature) → update `subscriptions` → kirim notifikasi.
- Blokir saat expired: admin masih bisa akses `/billing` & `/subscription`, employee clock-in/out ditolak 402 dengan pesan trial habis.
- Invoice & siklus: Midtrans recurring ditunda; MVP manual renewal per bulan (admin klik bayar lagi). Abstraksi `BillingProvider` interface agar ganti gateway mudah.

## 12. Landing (Astro)

- App terpisah `apps/landing` (Astro + Tailwind), SSG, deploy ke sama VPS (static) atau Cloudflare Pages.
- Halaman: `/` (hero, fitur, cara kerja, harga, FAQ, CTA), `/privacy`, `/terms`.
- SEO: `<title>`/meta per halaman, OG, sitemap.xml, robots.txt, headings H1 tunggal, alt, schema.org `SoftwareApplication`, Core Web Vitals (Astro image optimization), canonical.
- Konversi: CTA link ke `web` `/register?ref=landing`, event analytics (Plausible/PostHog — backlog).
- Harga: data harga di `packages/shared/pricing.ts` agar landing & dashboard konsisten.

## 13. Web Dashboard (SolidJS) — Garis Besar

- Vite + Solid Router, store via `createSignal`/`createStore`, data fetching via `@tanstack/solid-query` (opsional) atau `createResource`.
- Pages: `/login`, `/register`, `/dashboard`, `/employees`, `/attendance/daily`, `/attendance/monthly`, `/leaves`, `/corrections`, `/settings/company`, `/settings/schedule`, `/billing`.
- Guards: redirect jika tidak auth, banner trial, block overlay jika expired.
- Peta lokasi: Leaflet/MapLibre (OSM) — pilih Leaflet (ringan).

## 14. Mobile (Expo RN Android) — Garis Besar

- Expo SDK latest, `expo-router` atau React Navigation, `expo-secure-store` untuk token, `expo-location` (high accuracy), `expo-image-picker`/`expo-camera`, `expo-notifications`.
- Screens: Login, Register via invite, Home (clock-in/out + status hari ini), History, Leave form, Correction form, Profile, Notifications.
- Offline: MVP **tidak full offline**; jika offline saat clock, antre di AsyncStorage + retry saat online (background task). Jika tetap gagal, arahkan ke koreksi. `netinfo` untuk deteksi.
- Build: EAS Build Android APK/AAB, env via `expo-constants`.

## 15. Deployment & DevOps

- `docker-compose.yml`: `api` (Bun), `postgres`, `caddy` (reverse proxy), `adminer` opsional.
- Env: `.env` per app, contoh `.env.example`; secrets via VPS env.
- CI: GitHub Actions — `bun install --frozen-lockfile` → `turbo run lint typecheck test build`.
- Backup: Postgres daily dump ke R2, retensi 7 hari.
- Logs: Pino JSON, `docker logs` + Sentry.

## 16. Jawaban Open Questions PRD §15

1. Foto selfie: R2, kompresi client (resize 1024px, JPEG 0.8) sebelum upload, retensi 1 tahun, consent via checkbox saat pertama absen + privacy policy di landing.
2. GPS: threshold akurasi <50m, tolak jika >100m; haversine + radius; anti-spoof mock location detection (Expo `isFromMockProvider` di Android) → tolak jika mock.
3. Waktu: server time (UTC → Asia/Jakarta) sebagai kebenaran; toleransi selisih jam perangkat 5 menit hanya warning, tidak blokir.
4. Undangan: email link + token (7 hari), bisa resend; kode manual ditunda.
5. Email: Resend, template React Email, token reset 1 jam, invite 7 hari.
6. Notifikasi: in-app + Expo push + email (trial/approval). Cron tiap 5m untuk reminder.
7. Ekspor: **CSV + XLSX** (exceljs), kolom: tanggal, nama, email, jam in/out, status, keterangan.
8. Payment: Midtrans Snap, siklus manual renewal MVP, webhook verify, abstraksi BillingProvider.
9. Landing: **app terpisah Astro SSG** (SEO optimal), bukan nebeng dashboard.
10. Offline: antre + retry ringan, tidak full offline; fallback ke koreksi.
11. Audit trail: `attendance_audits` jsonb before/after + `is_corrected` flag.
12. Batasan: radius 50–500m, grace 0–60m, jam pulang > jam masuk; validasi di client (UX) + server (enforce).
13. Keamanan: argon2 hash, JWT 15m/7d, rate limit, presigned upload, CORS ketat.
14. Observability: Pino + Sentry + health check `/api/health`.
15. Multi-tenant: isolasi via `company_id` di semua query + middleware tenant.
16. Lampiran: JPG/PNG/PDF, max 10MB, validasi MIME, virus scan backlog.

## 17. Risiko & Mitigasi Teknis

- GPS spoof → mock detection + selfie + audit.
- Jam perangkat curang → server time.
- Upload besar → presigned + kompresi client.
- Midtrans webhook gagal → idempotency via `webhook_events` + retry.

## 18. Keputusan yang Ditunda (Backlog, bukan MVP)

- Multi-cabang/shift, role bertingkat, saldo cuti, payroll sync, QR/NFC, iOS, offline penuh, recurring billing otomatis.

---

**Next:** AGENTS.md akan merangkum ini jadi aturan operasional actionable untuk AI agent.
