---
name: midtrans-billing
description: Wire Midtrans Snap checkout and webhook handling for trial/subscription — create Snap token, verify signature, update subscription, handle idempotency. Use when touching billing or subscription.
---

# Midtrans Billing — Trial & Subscription

Single capability: trial→checkout→webhook flow that is idempotent and blocks correctly on expiry.

## When to Activate
- Touching `/api/subscription`, `/api/webhooks/midtrans`, `subscriptions` table, trial cron, or billing UI.

## Steps (imperative)

1. **Abstract gateway:** code against `BillingProvider` interface (createSnapToken, verifySignature) so gateway is swappable. See `references/midtrans-payload.md`.
2. **Checkout:** `POST /api/subscription/checkout {plan}` (auth+tenant+isAdmin) → call `BillingProvider.createSnapToken({orderId, amount, customer})` → return `{snapToken}` → web redirects to Snap.
3. **Webhook:** `POST /api/webhooks/midtrans` — verify signature (HMAC), insert into `webhook_events` first, skip if `orderId` already processed (idempotency), then update `subscriptions` (`status`, `current_period_ends_at`, `midtrans_status`).
4. **Trial lifecycle:** `trial_ends_at = created + 14d`, status `trialing`. Cron `trial-reminder` H-3/H-1 (Resend+in-app), `trial-expire` daily sets `expired`. Middleware blocks all operational routes with 402 except `/billing` & `/subscription` when expired — employee clock-in/out also blocked.
5. **Renewal (MVP):** manual monthly renewal (admin clicks pay again) — no recurring yet. Keep abstraction for later.
6. **Error handling:** webhook verify fail → 401, idempotent retry, log without PII.

## Supporting Files
- `references/midtrans-payload.md` — payload shape & signature.

## Example
Webhook: `if (!verifySignature(req)) return 401; if (await alreadyProcessed(orderId)) return 200; await db.insert(webhookEvents)...; await db.update(subscriptions)...`
