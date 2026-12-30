# SebaBondhu customer confirmation security review — 2026-12-30

## Status

The customer-completion impersonation weakness documented on 2026-12-28 has a code-level remediation in the consolidated release branch (PR #33). This document records the implementation and the remaining verification boundary. It does not claim a full end-to-end Production test.

## Implemented remediation

- The anonymous booking Edge Function generates an eight-digit customer-only completion secret using the Web Crypto random generator.
- Only a SHA-256 hash of the secret is stored in `booking_completion_tokens`; the raw secret is returned once in the booking response.
- The customer booking success screen displays the secret and explicitly tells the customer not to share it with the provider.
- Customer completion confirmation requires booking code, matching phone number and the secret. The API hashes the supplied secret and calls the restricted `confirm_booking_completion` database function.
- Customer reviews require the same secret and a completed, customer-confirmed booking.
- Customer complaints also require the booking secret, while remaining available before completion so a customer can report a problem.
- The assigned provider receives neither the raw secret nor its hash through provider booking responses.
- Completion and feedback endpoints apply per-IP and per-phone rate limits.
- The `create-booking` Edge Function now uses only the Supabase gateway-normalized `x-real-ip` header for rate limiting; client-supplied forwarding headers are ignored.

## Production database checks

Read-only checks against the connected Production database confirmed:

- Migration `20261228172910_customer_completion_confirmation_tokens` is already present in the Production migration ledger.
- `booking_completion_tokens` exists, has RLS enabled, and grants no SELECT privilege to `anon` or `authenticated`; server `service_role` access is available.
- `confirm_booking_completion` is a SECURITY DEFINER function with an empty search path. EXECUTE is denied to `anon` and `authenticated`, and available only to `service_role`.
- The code change does not require a new Production schema migration.

## Remaining release verification

1. Run an authenticated Preview end-to-end test: anonymous booking creation, receipt of the secret, provider completion, customer confirmation, commission ledger creation, review and complaint submission.
2. Confirm the secret never appears in provider/representative/admin list responses, logs, or public tracking responses.
3. Test expired and incorrect secrets, plus rate-limit behavior.
4. Confirm the Supabase Edge Function deployment matches the reviewed source before enabling the updated flow for all users.

## Product compatibility

This is not an OTP login system. Customers do not need an account or login. The secret is only a private proof that the customer—not the assigned provider—is confirming completion or submitting customer feedback.

No Production database migration or data write was performed during this review.
