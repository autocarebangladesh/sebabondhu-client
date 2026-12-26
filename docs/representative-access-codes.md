# Representative access codes

- Owner Admin issues a separate random 16-character hexadecimal access code for each active representative.
- The plaintext code is returned once to the Admin UI for copying/sharing. Only its SHA-256 hash is stored in the database.
- Representatives sign in with their existing email/password, then enter the Admin-issued code on a new device.
- A successful check grants that Supabase Auth session access to representative APIs. The same device stays authorized while that Auth session remains active.
- Representative work, commission, and promotion APIs require an active representative record and a matching access-session grant.
- Failed code attempts are limited to five per representative/IP in a rolling 15-minute window.
- Rotating a code deletes all existing grants, so every device must verify the new code.
- Disabling a representative clears the code hash and deletes all grants. Re-enabling requires the Admin to issue a fresh code.
- District reassignment continues to preserve historical bookings and commission records. If reassignment deactivates a representative, their access grants and code are revoked.
- Access-code hashes and session grants are service-role-only; RLS is enabled and anon/authenticated privileges are revoked.
- The code is not an OTP and no SMS is sent. Admin shares it directly with the representative.
