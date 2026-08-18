# PRD — Attedance (Placeholder Name) — MVP

> Status: DRAFT untuk review | Versi: 0.1 | Tanggal: 2026-08-17
> Boundary: Dokumen ini HANYA membahas level product/business. Semua keputusan teknis dicatat sebagai **Open Question untuk ARCHITECTURE.md**.

## 1. Ringkasan Eksekutif

Attedance adalah aplikasi absensi karyawan untuk perusahaan/organisasi yang ingin mengelola kehadiran secara tertib, transparan, dan dapat diolah menjadi informasi berguna. MVP terdiri dari tiga surface produk:
- **Web dashboard** untuk perusahaan/admin (HR/owner)
- **Aplikasi mobile Android** untuk karyawan melakukan absensi
- **Landing page** yang SEO-friendly untuk memperkenalkan aplikasi dan mengonversi pengunjung menjadi pendaftar perusahaan

Tujuan MVP: membuktikan bahwa alur self-service perusahaan → undang karyawan → absensi selfie+GPS+jam → rekap & ekspor sudah memberikan nilai operasional nyata, dengan model monetisasi **subscription + free trial 14 hari full fitur**.

## 2. Masalah yang Diselesaikan

- Pencatatan kehadiran manual (buku, chat, spreadsheet) rawan manipulasi, tercecer, dan sulit direkap.
- HR/owner kesulitan memantau siapa terlambat/alpha/izin secara real-time dan historis.
- Karyawan butuh cara absen yang simpel, jelas aturannya, dan ada mekanisme koreksi jika lupa/gagal.
- Perusahaan butuh bukti kehadiran (foto + lokasi + waktu) yang dapat dipertanggungjawabkan.
- Perusahaan butuh rekap bulanan untuk payroll/evaluasi tanpa olah manual.
- Calon pelanggan butuh landing yang meyakinkan untuk mencoba/mendaftar.

## 3. Target Pengguna & Persona

### 3.1 Perusahaan/Organisasi
Entitas yang mendaftar. Atribut: nama perusahaan, alamat, satu titik lokasi kantor (MVP), jadwal kerja tetap.

### 3.2 Admin / HR / Owner (Web Dashboard)
- Mendaftarkan perusahaan, mengatur profil perusahaan, lokasi & radius, jadwal & grace period, mengundang & mengelola karyawan, memantau kehadiran harian, menyetujui izin & koreksi, melihat rekap & ekspor, mengelola subscription.
- Asumsi MVP: **satu role admin saja** (tidak ada pembagian role bertingkat di MVP). Jika butuh, dicatat sebagai backlog.

### 3.3 Karyawan (Mobile Android)
- Menerima undangan, daftar/login, melakukan clock-in/out dengan selfie+GPS+jam, melihat riwayat pribadi, mengajukan izin/koreksi, menerima pengingat & notifikasi.

## 4. Asumsi & Batasan MVP

- Satu perusahaan = **satu lokasi** (satu pin GPS + radius). Multi-cabang ditunda.
- Satu **jadwal tetap** untuk semua karyawan (mis. 09:00–17:00). Multi-shift & WFH/hybrid ditunda.
- Monetisasi: **subscription + free trial 14 hari full fitur**, tanpa batas jumlah karyawan selama trial.
- Login: **email + password** untuk dashboard & mobile. OTP/dll ditunda.
- Platform mobile: **Android only** (business requirement, bukan keputusan teknis).
- Bahasa: Indonesia untuk MVP (multi-bahasa ditunda).

## 5. Scope MVP (In) vs Out of Scope

### In Scope (MVP wajib ada)
1. Registrasi perusahaan & manajemen profil (nama, alamat, titik lokasi + radius)
2. Pengaturan jadwal tetap + grace period
3. Undang karyawan (admin invite) & manajemen daftar karyawan
4. Autentikasi email+password (daftar, login, reset password via email)
5. Absensi selfie + GPS + jam (clock-in & clock-out), validasi radius & jam
6. Riwayat kehadiran (karyawan: milik sendiri; admin: semua)
7. Aturan keterlambatan/alpha otomatis berbasis grace period
8. Pengajuan izin/sakit sederhana (alasan + lampiran opsional) + approval admin
9. Pengajuan koreksi kehadiran (lupa absen/GPS gagal/salah jam) + approval admin
10. Rekap harian & bulanan + filter + ekspor (CSV/Excel) untuk HR
11. Dashboard ringkas hari ini (siapa sudah absen/belum, terlambat)
12. Pengingat absen + notifikasi persetujuan (untuk karyawan & admin)
13. Subscription: free trial 14 hari full fitur, lalu wajib pilih paket untuk lanjut
14. Landing page SEO-friendly yang berorientasi konversi daftar perusahaan

### Out of Scope (ditunda, jangan dikerjakan di MVP)
- Multi-cabang/lokasi, multi-shift, jadwal fleksibel/WFH
- Role/permission bertingkat (super admin, manager, approver berjenjang)
- Kuota/saldo cuti tahunan, approval berjenjang
- Payroll, integrasi HRIS/akuntansi
- QR absensi, NFC, biometrik fingerprint/face recognition otomatis
- Reimbursement, lembur kompleks, kalender libur nasional otomatis
- Offline mode penuh (ditentukan di ARCHITECTURE sebagai open question)
- iOS, desktop app

## 6. User Journey & Flow (Business Level)

### 6.1 Onboarding Perusahaan (Web)
1. Pengunjung landing → CTA "Coba Gratis 14 Hari" / "Daftar Perusahaan"
2. Isi data perusahaan + akun owner (nama, email, password) → setuju syarat
3. Verifikasi email (jika diputuskan di ARCHITECTURE) → masuk dashboard
4. Lengkapi profil perusahaan: alamat, set titik lokasi di peta + radius (mis. 100–200m)
5. Atur jadwal tetap (jam masuk, jam pulang, grace period, mis. 15 menit)
6. Undang karyawan: input email/nama → sistem kirim undangan (email/WA/link/kode — detail di ARCHITECTURE) → karyawan muncul di daftar dengan status "pending"
7. Trial 14 hari aktif sejak registrasi (full fitur)

### 6.2 Onboarding Karyawan (Mobile Android)
1. Terima undangan → buka link/instruksi → install app (jika belum)
2. Daftar dengan email yang diundang + password (atau set password saat accept)
3. Login → lihat profil, jadwal, lokasi kantor (read-only), status trial perusahaan
4. Beri izin kamera & lokasi saat pertama kali absen

### 6.3 Absensi Clock-In / Clock-Out (Mobile)
1. Karyawan buka app → tombol "Clock In" (jika belum in hari ini) atau "Clock Out" (jika sudah in)
2. App minta selfie (kamera depan) + ambil lokasi GPS + jam perangkat/server
3. Sistem validasi:
   - Apakah dalam radius lokasi kantor?
   - Apakah sesuai jam kerja + grace period?
4. Jika lolos → rekam kehadiran dengan bukti foto, titik GPS, timestamp → tampilkan status (tepat waktu / terlambat)
5. Jika di luar radius / GPS tidak akurat → tolak dengan pesan jelas + saran (mendekat ke kantor, aktifkan GPS akurasi tinggi, coba lagi)
6. Jika sudah absen → cegah duplikat clock-in/out di hari yang sama (kecuali koreksi via pengajuan)
7. Karyawan bisa lihat riwayat pribadi

### 6.4 Izin / Sakit Sederhana (Mobile → Web)
1. Karyawan ajukan izin: pilih tanggal (bisa rentang), jenis (izin/sakit), alasan, lampiran opsional (foto surat dokter)
2. Status awal "pending" → admin dapat notifikasi
3. Admin review di dashboard (detail pengajuan + riwayat karyawan) → approve / reject + catatan
4. Karyawan dapat notifikasi hasil; rekap kehadiran hari terkait berubah menjadi "izin"/"sakit" jika approved

### 6.5 Koreksi Kehadiran (Mobile → Web)
1. Karyawan ajukan koreksi: pilih tanggal, jenis koreksi (lupa clock-in/out, GPS gagal, salah jam), alasan, bukti opsional
2. Admin review → approve/reject + catatan
3. Jika approved → data kehadiran hari itu diperbarui sesuai koreksi (audit trail tetap menyimpan data asli)

### 6.6 Rekap, Laporan & Ekspor (Web)
1. Admin buka halaman Kehadiran Harian → lihat daftar karyawan hari ini dengan status: hadir tepat waktu / terlambat / izin/sakit / alpha (tanpa absen)
2. Filter: tanggal/rentang, cari nama, filter status
3. Buka Rekap Bulanan → ringkasan per karyawan: jumlah hadir, terlambat, alpha, izin/sakit, total jam (jika ada clock-out)
4. Ekspor rekap (rentang terpilih) ke CSV/Excel untuk payroll

### 6.7 Subscription & Trial (Web)
1. Sejak daftar, banner trial "Sisa X hari" tampil
2. H-3 & H-1 trial habis → pengingat (notifikasi/email — detail di ARCHITECTURE)
3. Saat trial habis → akses dibatasi: admin diminta pilih paket/berlangganan untuk lanjut; karyawan tidak bisa absen sampai perusahaan aktif kembali (aturan business yang perlu dikonfirmasi)
4. Paket: ditampilkan di landing & dashboard (harga per karyawan/bulan atau flat — business decision, bukan teknis)

### 6.8 Landing Page Conversion (Public)
1. User mendarat via search/iklan → lihat hero (value prop), fitur, cara kerja, harga/paket, FAQ, testimonial (jika ada), CTA daftar
2. Klik CTA → ke flow registrasi perusahaan
3. SEO: halaman terindeks, meta, performa, dan struktur yang mendukung pencarian "aplikasi absensi karyawan" dll.

### 6.9 Pengingat & Notifikasi (Cross-platform)
- Pengingat absen: notifikasi jam masuk & pulang (mis. 15 menit sebelum & saat jam masuk)
- Notifikasi approval: karyawan dapat notifikasi saat izin/koreksi di-approve/reject; admin dapat notifikasi saat ada pengajuan baru
- Pengingat trial & informasi status kehadiran penting

## 7. Fitur Detail & Acceptance Criteria (Business)

> Format AC memakai checklist. Semua AC harus lolos untuk fitur dianggap selesai.

### F-01 Registrasi & Profil Perusahaan (Web)
- Admin dapat mendaftar perusahaan dengan data: nama perusahaan, alamat, email owner, password, setuju syarat
- Email owner harus unik (satu email = satu perusahaan di MVP)
- Setelah daftar, perusahaan langsung aktif dalam masa trial 14 hari
- Admin dapat mengubah nama/alamat perusahaan setelahnya
- Validasi: field wajib, format email, password minimal (aturan business, mis. 8 karakter)
**AC:**
- [ ] Daftar dengan data valid → perusahaan terbuat, akun owner terbuat, trial 14 hari aktif, redirect ke dashboard
- [ ] Daftar dengan email sudah terpakai → error jelas "email sudah terdaftar"
- [ ] Field wajib kosong / email tidak valid / password terlalu pendek → error validasi per field
- [ ] Trial banner menampilkan sisa hari yang benar

### F-02 Pengaturan Lokasi Kantor (Web)
- Satu titik lokasi (lat/lng) + radius (meter) per perusahaan
- Admin dapat memilih titik via peta/pin atau input manual
- Radius dapat diubah (mis. 50–500m, batas business)
**AC:**
- [ ] Set lokasi + radius valid → tersimpan, tampil di profil perusahaan
- [ ] Radius di luar batas → error validasi
- [ ] Belum set lokasi → absensi karyawan ditolak dengan pesan "perusahaan belum mengatur lokasi"

### F-03 Pengaturan Jadwal Tetap & Grace Period (Web)
- Jam masuk, jam pulang, grace period (menit) — satu set untuk semua karyawan
- Contoh: masuk 09:00, grace 15 → sampai 09:15 masih tepat waktu, lewat itu terlambat
**AC:**
- [ ] Simpan jadwal valid → tampil di dashboard & app karyawan (read-only)
- [ ] Jam pulang harus setelah jam masuk → error jika tidak
- [ ] Perubahan jadwal hanya berlaku untuk kehadiran setelah perubahan (tidak retroaktif) — atau retroaktif? → **Open Question untuk ARCHITECTURE/bisnis final**, default: tidak retroaktif

### F-04 Undang & Kelola Karyawan (Web)
- Admin undang via email (MVP): input nama + email karyawan → kirim undangan → status pending
- Daftar karyawan: tampil status (pending/aktif/nonaktif), pencarian, nonaktifkan karyawan
- Karyawan pending tidak bisa absen sampai accept & aktif
**AC:**
- [ ] Undang email valid & belum terdaftar → undangan terkirim, karyawan muncul pending
- [ ] Undang email sudah terdaftar di perusahaan sama → error "sudah diundang"
- [ ] Karyawan accept undangan & set password → status jadi aktif, bisa login & absen
- [ ] Nonaktifkan karyawan → tidak bisa login/absen, tetap muncul di rekap historis
- [ ] Pencarian nama/email bekerja

### F-05 Autentikasi Email+Password (Web & Mobile)
- Daftar (via undangan untuk karyawan), login, logout, lupa/reset password via email
- Sesi login bertahan (remember) dengan batas wajar
**AC:**
- [ ] Login email+password benar → masuk sesuai role (admin ke dashboard, karyawan ke app)
- [ ] Password salah / akun nonaktif / belum verifikasi → error spesifik & aman (tidak bocorkan info sensitif)
- [ ] Lupa password → kirim link reset, link kadaluarsa, password baru memenuhi aturan
- [ ] Logout → sesi berakhir, butuh login ulang

### F-06 Absensi Selfie + GPS + Jam (Mobile) — Inti
- Tombol Clock In / Clock Out, selfie wajib, GPS wajib, timestamp
- Validasi radius & jam; cegah duplikat di hari sama
- Simpan bukti: foto, titik GPS, timestamp, status (tepat waktu/terlambat)
**AC:**
- [ ] Dalam radius + GPS akurat + selfie ada → clock-in/out berhasil, status benar (tepat waktu jika ≤ jam masuk+grace, terlambat jika lewat)
- [ ] Di luar radius → ditolak, pesan "Anda di luar jangkauan kantor (X m dari kantor, radius Y m)"
- [ ] GPS tidak akurat / permission ditolak → pesan jelas + instruksi aktifkan GPS/izin lokasi
- [ ] Tanpa selfie / kamera gagal → pesan jelas, tidak tercatat
- [ ] Sudah clock-in hari ini → tombol clock-in disabled / error "sudah absen masuk hari ini"
- [ ] Clock-out tanpa clock-in → ditolak / diarahkan ajukan koreksi
- [ ] Jam perangkat vs jam server selisih besar → **Open Question untuk ARCHITECTURE**: pakai jam server sebagai sumber kebenaran

### F-07 Riwayat Kehadiran
- Karyawan: lihat riwayat sendiri (tanggal, jam in/out, status, foto? — business: thumbnail cukup)
- Admin: lihat semua, filter tanggal/status/karyawan
**AC:**
- [ ] Karyawan hanya lihat milik sendiri, tidak bisa lihat karyawan lain
- [ ] Admin lihat semua dengan filter & pencarian berfungsi
- [ ] Data kosong → empty state informatif

### F-08 Aturan Keterlambatan & Alpha (Otomatis)
- Tepat waktu: clock-in ≤ jam masuk + grace
- Terlambat: clock-in > jam masuk + grace
- Alpha: tidak ada clock-in & tidak ada izin approved pada hari kerja
- Sakit/izin: jika ada pengajuan approved untuk tanggal tersebut
**AC:**
- [ ] Clock-in 09:10 dengan jam masuk 09:00 grace 15 → tepat waktu
- [ ] Clock-in 09:16 → terlambat
- [ ] Tidak absen & tidak ada izin → alpha di rekap harian/bulanan
- [ ] Ada izin approved → status jadi izin/sakit, bukan alpha

### F-09 Izin / Sakit Sederhana
- Karyawan ajukan: rentang tanggal, jenis, alasan, lampiran opsional
- Admin approve/reject + catatan
- Satu pengajuan bisa 1..N hari (business: maksimal? mis. 30 hari)
**AC:**
- [ ] Ajukan dengan data valid → status pending, admin dapat notifikasi
- [ ] Tanggal terbalik (selesai < mulai) / alasan kosong → error validasi
- [ ] Admin approve → status jadi approved, rekap hari terkait jadi izin/sakit
- [ ] Admin reject → status rejected + catatan terlihat oleh karyawan
- [ ] Tidak bisa ajukan izin untuk tanggal yang sudah ada pengajuan pending/approved yang overlap → error "sudah ada pengajuan"

### F-10 Koreksi Kehadiran
- Alasan: lupa absen, GPS gagal, salah jam, dll. + bukti opsional
- Admin approve/reject; jika approve, data kehadiran diperbarui tapi audit trail asli tetap
**AC:**
- [ ] Ajukan koreksi valid → pending, admin ternotifikasi
- [ ] Approve → data kehadiran hari itu berubah sesuai koreksi, ada penanda "dikoreksi" + jejak asli tersimpan
- [ ] Reject → tidak berubah, karyawan lihat catatan
- [ ] Tidak bisa ajukan koreksi untuk hari yang sudah ada koreksi pending → error

### F-11 Rekap Harian & Bulanan + Ekspor (Web)
- Harian: tabel per karyawan per tanggal dengan status
- Bulanan: ringkasan per karyawan (hadir, terlambat, alpha, izin/sakit)
- Filter & ekspor rentang terpilih
**AC:**
- [ ] Rekap harian menampilkan status yang benar sesuai aturan F-08/F-09/F-10
- [ ] Filter tanggal & status & cari nama bekerja
- [ ] Rekap bulanan angka konsisten dengan penjumlahan harian
- [ ] Ekspor menghasilkan file dengan kolom yang sama dengan tampilan + header yang jelas
- [ ] Data kosong → ekspor tetap menghasilkan header tanpa baris / pesan kosong

### F-12 Dashboard Ringkas Hari Ini (Web)
- Kartu ringkasan: total karyawan, sudah absen, belum absen, terlambat, izin/sakit, alpha (sementara)
- Daftar "belum absen" & "terlambat hari ini"
**AC:**
- [ ] Angka di kartu sesuai data hari ini
- [ ] Daftar belum absen/terlambat akurat & dapat diklik ke detail karyawan

### F-13 Subscription & Trial 14 Hari
- Trial 14 hari full fitur sejak registrasi
- Banner sisa hari, pengingat H-3 & H-1
- Saat habis: batasi akses (business rule final di bawah)
**AC:**
- [ ] Hari ke-1..14 → semua fitur bisa dipakai tanpa batas karyawan
- [ ] H-3 & H-1 → pengingat tampil (in-app; email jika diputuskan)
- [ ] Hari ke-15 tanpa berlangganan → admin tidak bisa akses fitur operasional (kecuali halaman billing), karyawan tidak bisa clock-in/out, pesan jelas "trial habis, silakan berlangganan"
- [ ] Berlangganan → akses pulih penuh

### F-14 Landing Page SEO & Konversi
- Hero, fitur, cara kerja, harga/paket, FAQ, CTA daftar, footer
- SEO dasar: title/meta, heading structure, URL bersih, performa, sitemap
**AC:**
- [ ] Halaman terindeks & lolos cek SEO dasar (title/meta unik, H1 satu, alt image)
- [ ] CTA "Coba Gratis"/"Daftar" mengarah ke registrasi & tracking konversi (business: ukur CTR)
- [ ] Halaman harga menampilkan paket & CTA yang konsisten dengan dashboard

### F-15 Pengingat & Notifikasi
- Pengingat absen: sebelum & saat jam masuk/pulang
- Notifikasi: pengajuan baru untuk admin, hasil approval untuk karyawan
**AC:**
- [ ] Pengingat muncul sesuai jadwal perusahaan (mis. 15 menit sebelum jam masuk)
- [ ] Admin dapat notifikasi saat ada izin/koreksi baru (in-app; push/email jika diputuskan)
- [ ] Karyawan dapat notifikasi saat pengajuannya di-approve/reject
- [ ] User dapat mematikan pengingat (opsional MVP, jika tidak → backlog)

## 8. Aturan Bisnis Penting (Diringkas)

- Satu email = satu akun; email karyawan unik dalam satu perusahaan.
- Karyawan pending/nonaktif tidak bisa absen/login.
- Satu karyawan = maksimal satu clock-in & satu clock-out per hari (kecuali via koreksi approved).
- Sumber waktu kebenaran: **jam server** (agar tidak bisa manipulasi jam perangkat) — dikonfirmasi di ARCHITECTURE.
- Lokasi kebenaran: GPS perangkat saat absen vs titik kantor + radius; akurasi GPS harus di bawah threshold (mis. <50m) agar diterima.
- Alpha ditentukan akhir hari (mis. setelah jam pulang + grace) jika tidak ada absen & tidak ada izin approved.
- Audit trail: setiap perubahan via koreksi/approval menyimpan jejak (siapa, kapan, sebelum/sesudah).
- Trial 14 hari kalender, bukan hari kerja.

## 9. Data yang Dikumpulkan & Diolah (Business View)

- Perusahaan: nama, alamat, titik lokasi, radius, jadwal, grace, status subscription & trial
- Akun: nama, email, password (hashed), role (admin/karyawan), status (pending/aktif/nonaktif)
- Kehadiran: tanggal, jam in/out, foto selfie, titik GPS in/out, status (tepat waktu/terlambat/alpha/izin/sakit/dikoreksi), jejak koreksi
- Pengajuan izin: rentang tanggal, jenis, alasan, lampiran, status, approver, catatan
- Pengajuan koreksi: tanggal, jenis koreksi, alasan, bukti, status, approver, catatan
- Notifikasi/pengingat: jadwal, status terkirim/dibaca (business need, detail di ARCHITECTURE)

## 10. Laporan & Ekspor (Business)

- Harian: siapa hadir/terlambat/alpha/izin per tanggal
- Bulanan: agregat per karyawan
- Ekspor: CSV/Excel dengan kolom: tanggal, nama, email, jam in, jam out, status, keterangan (terlambat berapa menit, izin jenis apa, dikoreksi?)
- Kebutuhan ekspor untuk payroll: business menginginkan format yang mudah diimpor ke spreadsheet

## 11. Monetisasi — Business

- Model: subscription per perusahaan. Paket: mis. Starter/Growth/Scale berbasis jumlah karyawan atau flat — **final pricing di luar PRD**, tapi flow-nya harus ada.
- Trial 14 hari full fitur, tanpa batas karyawan, tanpa kartu kredit di awal (business default; bisa diubah).
- Setelah trial: paywall; admin wajib berlangganan untuk lanjut operasional.
- Halaman billing di dashboard: lihat paket, status, cara bayar (payment gateway ditunda detailnya ke ARCHITECTURE sebagai open question).

## 12. Metrik Keberhasilan (KPI) — Business

- Konversi landing → daftar perusahaan
- % perusahaan yang mengundang ≥1 karyawan dalam 24 jam
- % karyawan aktif yang absen di hari kerja pertama
- Trial → paid conversion rate
- Retensi absensi harian (DAU karyawan)
- Keluhan gagal absen karena GPS/radius (target <5%)

## 13. Out of Scope — Penegasan Ulang

Daftar di §5 Out of Scope bersifat mengikat untuk MVP. Jika ada permintaan menyisipkan salah satunya ke MVP, harus via perubahan PRD & persetujuan eksplisit.

## 14. Risiko & Mitigasi (Business)

- GPS spoofing / titip absen → mitigasi: selfie + validasi GPS + audit; edukasi HR untuk sidak.
- Karyawan gaptek / HP kentang → mitigasi: flow sesimpel mungkin, pesan error ramah, panduan izin lokasi/kamera.
- Penolakan karena satu jadwal & satu lokasi → mitigasi: komunikasikan batasan MVP di landing & onboarding.

## 15. Open Questions untuk ARCHITECTURE.md

> Semua di bawah ini TIDAK diputuskan di PRD. Wajib dijawab di ARCHITECTURE.md. Preferensi stack user ada di brief terpisah.

1. Penyimpanan foto selfie: di mana, retensi berapa lama, kompresi, privacy & consent?
2. Validasi GPS: threshold akurasi, anti-spoofing, fallback jika GPS jelek?
3. Sumber waktu: jam server vs jam perangkat — sinkronisasi & toleransi?
4. Mekanisme undangan karyawan: email link, kode, atau keduanya? Kadaluarsa undangan?
5. Verifikasi email & reset password: provider email, template, expiry token?
6. Notifikasi & pengingat: in-app saja atau push (FCM) + email? Jadwal cron?
7. Ekspor: CSV saja atau Excel juga? Library & format kolom final?
8. Subscription & payment: gateway apa, siklus tagihan, invoice, webhook?
9. Landing SEO: nebeng dashboard atau app terpisah? SSR/SSG, sitemap, meta?
10. Offline/ retry absensi: jika internet putus saat absen, apakah antre & sync nanti?
11. Audit trail & soft delete: skema penyimpanan jejak koreksi?
12. Batasan radius & jadwal: rentang valid, validasi di mana (client vs server)?
13. Keamanan: hashing password, session/JWT, rate limiting, proteksi upload?
14. Observability: logging, error tracking, analitik konversi landing?
15. Multi-tenant isolation: pemisahan data antar perusahaan?
16. Batas unggah lampiran izin/koreksi: tipe file, ukuran, virus scan?

## 16. Lampiran — Glosarium

- Clock-in/out: absen masuk/pulang
- Grace period: toleransi keterlambatan
- Alpha: tanpa absen & tanpa izin approved di hari kerja
- Trial: masa coba 14 hari full fitur
- Rekap: ringkasan kehadiran

---

**Catatan untuk tahap selanjutnya:** Dokumen ini adalah acuan tunggal untuk ARCHITECTURE.md. Jika ada kebutuhan teknis yang muncul, jangan ubah PRD — tambahkan sebagai Open Question di §15 dan jawab di ARCHITECTURE.md.
