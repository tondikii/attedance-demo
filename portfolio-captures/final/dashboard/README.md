# Dashboard (Web SolidJS) — Final Portfolio (6 gambar)

> Listing freelance terpisah: **dashboard web saja** (SolidJS + Vite). Urutan naratif: ringkasan hari ini → bukti rekap inti → bukti kelengkapan workflow → konfigurasi → monetisasi. Capture dari `apps/web/dist` di `1440×900`, auth via `localStorage["attedance.session"]`.

## Gambar terpilih

| # | File | Alasan dipilih (1 kalimat, kriteria) |
|---|------|--------------------------------------|
| 01 | `01-dashboard-ringkas-hari-ini.png` | Kriteria 2 & 1 — kartu total/sudah/belum/terlambat/izin/alpha + list "belum absen & terlambat" (F-12) memberi gambaran umum dalam 3 detik sebelum masuk ke tabel detail. |
| 02 | `02-rekap-harian-status-variatif.png` | Kriteria 1, 4 & 5 — tabel Daily (`apps/web/src/pages/Daily.tsx:1`) dengan filter tanggal/status/search dan badge on_time/late/alpha/leave/sick/corrected yang bervariasi, menonjolkan aturan otomatis F-08 + data mock wajar (kriteria 5). |
| 03 | `03-koreksi-audit-trail.png` | Kriteria 4 & 1 — halaman Corrections (`Corrections.tsx`) dengan status pending/approved/rejected, catatan approver, serta penanda "dikoreksi" + jejak `attendance_audits` jsonb before/after (F-10) — pembeda utama vs CRUD generik. |
| 04 | `04-izin-sakit-approval.png` | Kriteria 1 & 2 — Leaves (`Leaves.tsx`) menampilkan rentang tanggal, jenis izin/sakit, lampiran, dan aksi approve/reject + notifikasi (F-09), alur yang berdiri sendiri tanpa perlu konteks mobile. |
| 05 | `05-pengaturan-lokasi-jadwal.png` | Kriteria 1 & 4 — CompanySettings (`CompanySettings.tsx`) dengan peta Leaflet pin + slider radius 50–500 m + jam masuk/pulang + grace 0–60 m (F-02/F-03, `ARCHITECTURE.md:137-138`) — bukti kompleksitas validasi lokasi. |
| 06 | `06-billing-trial-paket.png` | Kriteria 6 & 4 — Billing (`Billing.tsx`) menampilkan status trial 14 hari, paket Starter/Growth/Scale dari `@attedance/shared/pricing.ts`, dan paywall, membuktikan F-13 tanpa bergantung pada screenshot landing/mobile. |

## Dipertimbangkan tapi tidak dipilih

- `dashboard-monthly.png` — ringkasan bulanan per karyawan (hadir/terlambat/alpha/izin/sakit konsisten dengan daily, F-11 AC). Tidak dipilih karena **duplikasi pola tabel** dengan `02-rekap-harian` (kriteria 3); daily lebih variatif badge, sehingga monthly di-drop agar tidak mengulang kemampuan yang sama.
- `dashboard-employees.png` + `dashboard-employees-invite-modal.png` — tabel karyawan & modal undang via email (F-04) memang rapi, tapi **CRUD generik** (kriteria 4 rendah) dibanding pembeda koreksi/audit atau validasi radius; klien dashboard-only lebih terkesan dengan rekap & audit daripada daftar karyawan polos.
- `dashboard-login.png` / `register` / `forgot` — layar auth statis (kriteria 1 rendah, kriteria 2 kurang menjual); freelancer yang cari dashboard absensi menilai fitur inti (rekap/koreksi/peta) lebih tinggi daripada form login.
- `dashboard-monthly` atau `employees` bisa ditambahkan jika butuh 8 gambar, tapi 6 saat ini sudah paling representatif tanpa duplikasi (sesuai rentang 4–8, tidak dipaksa rata).

## Catatan capture

- Route Solid Router `apps/web/src/index.tsx:18-35`: `/`, `/attendance/daily`, `/leaves`, `/corrections`, `/settings/company`, `/billing` (guard `getSession()`).
- Data mock `apps/web/src/mock/data.ts` — PRNG seeded sehingga Daily & Monthly konsisten (F-11), status on_time/late dihitung `clock_in ≤ schedule.in + grace` (F-08).
- Tidak ada layout shift/render setengah jadi; map Leaflet menunggu 800 ms sebelum screenshot.
- Tidak perlu capture tambahan — kandidat kuat sudah ≥6, tidak perlu diisi paksa dengan gambar lemah.
