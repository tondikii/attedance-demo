# Midtrans Payload & Signature

- Snap create: server calls Midtrans Snap API with `order_id` (uuid), `gross_amount`, `customer_details` (email).
- Webhook POST fields: `order_id`, `transaction_status` (`capture`/`settlement`/`pending`/`deny`/`expire`), `gross_amount`, `signature_key` (SHA512 of `order_id+status_code+gross_amount+serverKey`).
- Verify: `hmac_sha512(order_id+status_code+gross_amount+serverKey) === signature_key`.
- Idempotency: check `webhook_events` by `order_id` before processing; return 200 if already processed.
- Update `subscriptions` only on `settlement`/`capture` → `active`, `expire`/`deny` → `past_due`/`canceled`.
