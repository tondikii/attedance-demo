# Mobile (Expo RN Android) — Final Portfolio (7 gambar)

> Listing freelance terpisah: **aplikasi mobile absensi saja** (Expo RN). Urutan naratif: home → alur clock 2 langkah → riwayat → detail bukti → form koreksi → profil. Capture dari `apps/mobile/dist-web` (`expo export --platform web`) di `390×844` (mobile viewport, DPR 2), auth via `AsyncStorage["attedance.session"]`.

## Gambar terpilih

| # | File | Alasan dipilih (1 kalimat, kriteria) |
|---|------|--------------------------------------|
| 01 | `01-home-status-absen.png` | Kriteria 2 & 1 — Home (`screens/Home.tsx:1`) menampilkan satu aksi primer "Absen Masuk/Pulang", kartu status hari ini, pill trial 14 hari, strip jadwal & antrean offline — inti F-06 yang langsung dipahami awam. |
| 02 | `02-clock-selfie-preview.png` | Kriteria 1 & 4 — ClockFlowModal step Selfie (`components/ClockFlowModal.tsx:131`) dengan preview, step indicator (Selfie→Lokasi→Selesai), dan CTA "Ambil Foto" — bukti kompleksitas F-06 bukan sekadar tombol statis. |
| 03 | `03-clock-validasi-gps.png` | Kriteria 1 & 4 — step Lokasi dengan jarak ±120 m, akurasi ±12 m, radius 150 m, jam server WIB, dan pesan error before-nya (diluar radius / bad accuracy / mock location detection, `ARCHITECTURE.md:100-102`) — pembeda vs absensi manual/kompetitor. |
| 04 | `04-riwayat-status-variatif.png` | Kriteria 1 & 5 — History (`screens/History.tsx`) list 10 hari dengan status on_time/late/alpha/sick/corrected + note "Terlambat 5 menit" yang bervariasi, data mock wajar tidak seragam (kriteria 5). |
| 05 | `05-detail-kehadiran-gps-selfie.png` | Kriteria 1 & 4 — HistoryDetail dengan thumbnail selfie, meta GPS (distance/accuracy), jam in/out, dan catatan koreksi bila ada — mengekspos bukti foto+lokasi+waktu yang disimpan per `attendances` (F-07). |
| 06 | `06-ajukan-koreksi.png` | Kriteria 4 & 1 — CorrectionForm (`screens/CorrectionForm.tsx`) pilih tanggal + kind (lupa in/out, GPS gagal, salah jam) + alasan + bukti picker + validasi overlap (F-10) — mewakili keunggulan audit trail tanpa perlu backend. |
| 07 | `07-profil-jadwal-notifikasi.png` | Kriteria 6 & 2 — Profile (`screens/Profile.tsx`) read-only jadwal & lokasi kantor + inbox notifikasi, menutup narasi sebagai layanan mandiri yang lengkap untuk klien yang hanya butuh mobile tanpa dashboard. |

## Dipertimbangkan tapi tidak dipilih

- `mobile-login.png` (Login) — layar login karyawan via undangan memang diperlukan, tapi **kriteria 2 rendah** (layar transisi) dibanding clock-in/riwayat yang lebih menjual untuk listing mobile-only.
- `mobile-leave-form.png` — form izin/sakit (rentang tanggal, jenis, alasan, lampiran) **duplikasi pola form** dengan `06-ajukan-koreksi` (kriteria 3); koreksi dipilih karena lebih unik (audit trail F-10) sementara izin sudah terwakili di dashboard listing.
- `mobile-request.png` (hub Ajukan) — hanya menu dua pilihan (Izin vs Koreksi), kurang teknis (kriteria 1 rendah) dibanding masuk langsung ke form.
- `mobile-notifications.png` — list notifikasi in-app + push memang ada (F-15), tapi visualnya generik; profil sudah menyertakan notifikasi sebagai penutup (kriteria 6).
- `mobile-clock-success-or-error.png` — state success setelah validasi; tidak dipilih karena step selfie & GPS sudah menceritakan alur, success hanya konfirmasi (kriteria 3, duplikasi).
- `mobile-home2.png` — duplikat `01-home` (fallback capture), dibuang (kriteria 3).
- `mobile-help.png` — tidak ter-capture stabil; panel bantuan bukan pembeda utama untuk listing mobile-only.

## Catatan capture & gap

- Clock flow 2 langkah (selfie → GPS) memerlukan interaksi Playwright: klik "Absen Masuk" → "Ambil Foto" → "Validasi Lokasi"; modal React Native `Modal` dirender via portal sehingga butuh `wait 1000 ms` per step.
- Tab navigasi (Beranda/Riwayat/Ajukan/Notifikasi/Profil) via `BottomTabNavigator` (`RootNavigator.tsx:43-75`); setelah HistoryDetail perlu `goBack()` agar tab bar kembali terlihat sebelum `Ajukan`.
- Jika kandidat kuat kurang dari 4, sinyal perlu capture tambahan (instruksi prompt) — **tidak terjadi**: 7 kandidat kuat sudah di rentang 4–8, tidak perlu isi paksa.
- Kualitas visual: tidak ada layout shift, data mock `mockHistory` deterministik 10 hari dengan variasi status, tidak ada placeholder Lorem ipsum/debug.
