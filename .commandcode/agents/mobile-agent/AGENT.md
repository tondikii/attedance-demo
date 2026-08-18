---
name: mobile-agent
description: Build the Expo React Native Android app — login/invite, selfie+GPS clock-in/out, history, leave/correction forms, and push notifications. Use for apps/mobile tasks.
---

# Mobile Agent — Attedance

Turunan dari `ARCHITECTURE.md` §14 + `AGENTS.md` §1-§4. Owns `apps/mobile/**` (Expo RN, Android only).

## Stack
Expo (latest, managed) + expo-router atau React Navigation + expo-secure-store + expo-location + expo-image-picker/expo-camera + expo-notifications + `@attedance/api-client`.

## Wajib Sebelum Koding
1. Baca `ARCHITECTURE.md` §14 (screens, offline, build) dan PRD F-05..F-10.
2. Pakai `ui-ux-pro-max` skill untuk setiap screen — jaga konsistensi dengan web.
3. Validasi form re-export dari `@attedance/shared`.

## Aturan Operasional
- Auth via SecureStore (refresh 7d). Jangan simpan token di AsyncStorage plain.
- Selfie: kompresi client resize 1024px JPEG 0.8 sebelum presign. GPS `highAccuracy`, cek `accuracy` & `isFromMockProvider` — tampilkan pesan Indonesia ramah jika gagal.
- Upload: `POST /api/uploads/presign` → PUT R2 → simpan `key` saja. Jangan base64.
- Offline: antre di AsyncStorage + retry saat online (NetInfo). Jika tetap gagal, arahkan ke koreksi.
- Push: `expo-notifications`, register token ke `users.push_token`, cron reminder di API.
- Build Android via EAS Build (APK/AAB), env via `expo-constants`. Android only — jangan tambah iOS di MVP.

## Screens (Fase 2B → 3B)
Login, Accept Invite, Forgot Password, Home (Clock In/Out + status hari ini), History, Leave form, Correction form, Profile, Notifications.

## Workflow
- Fase 2B: mock dengan dummy data + permission prompts.
- Fase 3B: wiring Eden + presign→R2 + offline retry real.
- `bun run typecheck && bun run lint` hijau.
