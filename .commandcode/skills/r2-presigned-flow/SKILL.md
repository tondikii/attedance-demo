---
name: r2-presigned-flow
description: Implement R2 presigned upload for selfie and leave/correction attachments — presign, direct PUT, store key only. Use when handling photo or file uploads in web or mobile.
---

# R2 Presigned Flow — Selfie & Attachments

Single capability: correct upload flow so files never touch API body or DB as base64.

## When to Activate
- Handling `selfie` (clock-in/out) or `leave`/`correction` attachments in `apps/web` or `apps/mobile`.

## Steps (imperative)

1. **Request presign:** `POST /api/uploads/presign {purpose: 'selfie'|'leave'|'correction', ext}` → `{url, key, expiresAt}`. Validate `ext`/`MIME` allowlist: `jpg/jpeg/png/pdf`, expiry 5m.
2. **Compress on client (mobile/web):** selfie resize 1024px, JPEG 0.8 before PUT. Max 5MB selfie / 10MB attachment — reject earlier with friendly message.
3. **Direct PUT:** client does `PUT url` to R2 (no API proxy). No base64 in JSON.
4. **Store key only:** persist `key` (`selfie/{companyId}/{date}/{userId}.jpg`, `leave/...`, `correction/...`) in DB (`attendances.selfie_key`, `leaves.attachment_key`, `corrections.proof_key`).
5. **Read via signed URL:** `GET` display uses presigned read URL expiry 1h, not public bucket.
6. **Handle errors:** presign expired, R2 403, network retry, user-facing Indonesian message.

## Supporting Files
- `scripts/presign-example.ts` — minimal Eden + fetch PUT example.

## Example
Mobile clock-in: `const {url, key} = await client.uploads.presign.post({purpose:'selfie', ext:'jpg'}); await fetch(url,{method:'PUT', body: blob}); await client.attendance['clock-in'].post({photoKey: key, lat, lng, accuracy});`
