# SebaBondhu customer confirmation security review — 2026-12-28

## Status

Read-only review of the connected Supabase project and the PR #5–#8 code line. This document records a high-priority authorization weakness and the evidence needed to remediate it. No live database or Production changes were made.

## High priority: a service provider can impersonate customer completion confirmation

Evidence found in the current code line:

1. `src/app/api/providers/bookings/route.js` returns both `booking_code` and `customer_phone` to the assigned provider.
2. The `bookings` table has RLS enabled, but its `provider read assigned bookings` SELECT policy lets an authenticated provider read their assigned booking row. PostgreSQL table privileges also allow authenticated SELECT, so the provider is not limited to the server API response.
3. `src/app/services/confirm-completion/page.js` asks only for the booking code and phone number. It does not require a customer login or a separate secret.
4. `src/app/api/customer/confirm-completion/route.js` accepts that pair without customer authentication. If the booking is marked completed and has a final amount, the route creates a provider commission-ledger entry and sets `customer_confirmed_completion=true`.
5. `src/app/api/booking-feedback/route.js` uses the same booking-code/phone pair to submit customer reviews and complaints.

This means an assigned provider who can see both fields may be able to confirm their own completed booking on behalf of the customer and trigger commission accounting. The same credentials may also permit feedback submission under the customer's identity. Rate limits reduce abuse volume but do not establish customer consent.

The current live database has one booking, with `customer_user_id IS NULL` and `customer_confirmed_completion=false`. Therefore, simply requiring a logged-in customer would break the existing anonymous booking flow.

## Recommended remediation (design only; not applied)

Keep the no-OTP, no-account customer experience, but add an independent, high-entropy customer confirmation secret:

1. Generate a cryptographically random secret inside the `create-booking` Edge Function.
2. Store only a one-way hash in a separate table such as `booking_confirmation_secrets`. Enable RLS, create no anon/authenticated policies, revoke anon/authenticated privileges, and allow only the server/service role to access it.
3. Return the secret to the customer once, together with the booking code, after booking creation. Explain that it must be kept private and not shared with the provider.
4. Require the secret for customer completion confirmation and customer-authored reviews/feedback. Compare hashes server-side and rate-limit failed attempts.
5. Do not expose the secret or its hash through provider, representative, admin list, tracking, or public REST responses. Keep the booking code as a reference number, not an authentication factor.
6. Add automated tests proving that booking code + phone alone cannot confirm completion or submit a customer review, while the customer secret can do so once.
7. Test the full anonymous booking, provider completion, customer confirmation, commission creation, and feedback flow on Preview before any Production migration.

An alternative is a customer-authenticated flow, but the current product explicitly supports anonymous bookings, so a separate confirmation secret is the compatible option.

## Positive access-control checks

- RLS is enabled on the inspected public tables.
- The 19 tables reported by Supabase as RLS-enabled with no policies also have no SELECT/INSERT/UPDATE privileges for anon or authenticated roles in the live privilege check; they are server-only tables, not public-readable tables.
- No unconditional `USING (true)` or `WITH CHECK (true)` public/authenticated policies were found in the policy scan.
- `consume_public_api_rate_limit` and the administrative district reassignment RPC are executable only by postgres/service_role in the live function ACL check.
- Representative dashboard authorization checks the authenticated email, active representative record, and a server-stored session grant. The one-time access code is atomically consumed.

## Additional follow-up

- Supabase Auth leaked-password protection is currently disabled; enable it after reviewing the sign-in impact.
- The migration SQL source-recovery mismatch remains open; do not replay guessed migrations.
- Preview deployment and end-to-end authorization tests are still required.
- Vercel's GitHub status comment currently reports builds for both `sebabondhu-client` and a second linked project. Validate only the intended project before considering deployment.

## Safety boundary

This review is documentation-only. It does not change database schema, customer records, RLS policies, application secrets, project settings, or Production deployments.
