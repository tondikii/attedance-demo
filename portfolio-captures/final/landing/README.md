# Landing — Final Portfolio (6 gambar)

> Listing freelance terpisah: **landing page saja**. Urutan naratif: hook → fitur → alur → harga → closing → bukti responsive. Capture dari `apps/landing/dist` (Astro SSG) di `1440×900` + satu `390×844`.

## Gambar terpilih

| # | File | Alasan dipilih (1 kalimat, kriteria) |
|---|------|--------------------------------------|
| 01 | `01-hero-dashboard-preview.png` | Kriteria 2 & 4 — hero dengan value prop "Selfie+GPS, Rekap Otomatis", CTA ganda & product mockup dashboard (kartu sudah/late/alpha + list karyawan) langsung menjual tanpa konteks platform lain. |
| 02 | `02-features-sembilan-fitur.png` | Kriteria 1 & 4 — grid 9 fitur menampilkan pembeda PRD F-06 (Selfie+GPS/radius), F-08 (grace otomatis), F-11 (rekap+ekspor) dalam satu frame yang padat dan teknis. |
| 03 | `03-cara-kerja-tiga-langkah.png` | Kriteria 2 & 6 — merangkai alur "Daftar → Atur lokasi & undang → Absen & rekap" yang bisa dipahami awam dalam 3 detik sebagai layanan landing konversi, bukan potongan acak. |
| 04 | `04-harga-tiga-paket.png` | Kriteria 6 & 1 — tiga paket Starter/Growth/Scale dari `@attedance/shared/pricing.ts` dengan badge "Paling Populer" dan CTA per paket, membuktikan kelengkapan monetisasi F-13 tanpa perlu dashboard. |
| 05 | `05-final-cta.png` | Kriteria 2 & 6 — closing CTA full-width "Siap Kelola Kehadiran Tim?" dengan kontras tinggi, berdiri sendiri sebagai penutup narasi landing untuk klien yang hanya butuh section konversi. |
| 06 | `06-responsive-mobile.png` | Kriteria 5 & 6 — full-page mobile viewport membuktikan responsive & performa landing (Astro SSG, Lighthouse ≥90) kepada klien yang hanya menilai layanan landing, tanpa bergantung pada screenshot dashboard/mobile. |

## Dipertimbangkan tapi tidak dipilih

- `landing-full-desktop.png` — full-page desktop duplikat dari gabungan 01–05 (kriteria 3, duplikasi). Lebih informatif memecah per section daripada satu gambar panjang yang mengecilkan detail.
- `landing-faq.png` — FAQ 6 pertanyaan memang menjelaskan F-06/F-10/F-11, tapi secara visual hanya accordion teks (kriteria 1 rendah) dan kurang menjual dibanding fitur/pricing untuk listing landing mandiri.
- `landing-hero.png` clip awal yang terpotong — diganti `01-hero-dashboard-preview.png` viewport penuh yang lebih stabil (kriteria 5, layout shift).
- Section `trust strip` (14 hari / ≤50 m / 3 langkah / 1 klik) — sudah tercakup di hero + features, tidak perlu frame terpisah (kriteria 3).

## Catatan capture

- Sumber: `apps/landing/src/pages/index.astro:1` + `apps/landing/dist/index.html`, serve statis `http://localhost:4321`, Playwright `playwright-core` 1.62.1, `networkidle` + `IntersectionObserver` reveal `is-visible`.
- Pricing konsisten dengan `packages/shared/pricing.ts`.
- Tidak perlu capture tambahan — semua section penting sudah ke-capture tanpa placeholder/debug.
