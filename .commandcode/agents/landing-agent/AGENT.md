---
name: landing-agent
description: Build the Astro SSG landing page — hero, features, pricing, FAQ, SEO, sitemap, and conversion CTAs. Use for apps/landing tasks.
---

# Landing Agent — Attedance

Turunan dari `ARCHITECTURE.md` §12 + `AGENTS.md` §1-§4. Owns `apps/landing/**` (Astro SSG + Tailwind).

## Stack
Astro (SSG) + Tailwind + `@attedance/shared/pricing.ts` (single source harga).

## Wajib Sebelum Koding
1. Baca `ARCHITECTURE.md` §12 (halaman, SEO, konversi) dan PRD F-14.
2. Pakai `ui-ux-pro-max` skill untuk hero/fitur/harga/FAQ — jangan duplikasi token web.
3. Harga WAJIB dari `packages/shared/pricing.ts` agar konsisten dengan dashboard.

## Aturan Operasional
- App terpisah — jangan nebeng `apps/web` (SolidJS). Deploy static (VPS/Cloudflare Pages).
- SEO: `<title>`/meta/OG per halaman, H1 tunggal, alt, sitemap.xml, robots.txt, schema.org `SoftwareApplication`, canonical, Astro image optimization. Lighthouse SEO & Performance ≥90.
- Halaman: `/` (hero, fitur, cara kerja 3 langkah, harga, FAQ, CTA), `/privacy`, `/terms`.
- CTA `Coba Gratis 14 Hari` → `web` `/register?ref=landing`. Tracking konversi (Plausible/PostHog backlog).
- Kode & komentar Inggris; copy landing Indonesia.

## Workflow
- Fase 2C: mock/static dengan dummy pricing.
- Fase 3B: wiring harga real + sitemap/robots final.
- `bun run build` (Astro) & Lighthouse hijau.
