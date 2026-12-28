# SebaBondhu Supabase migration recovery

This file records a migration-source mismatch found during the 2026-12-27 audit and refreshed against the connected live project on 2026-12-28. It is intentionally documentation-only: do not replay or fabricate historical migrations against the live database.

## Current live migration ledger (checked 2026-12-28)

The connected Supabase project `udirqzemmlqivsgsvlsf` is active and reports these 19 applied migrations:

- 20261225230416 `add_rural_labor_marketplace_v1`
- 20261225231901 `add_representative_email_access`
- 20261225232010 `support_better_auth_representative_accounts`
- 20261226111312 `service_reviews_complaints_emergency_v1`
- 20261226124142 `representative_commission_foundation`
- 20261226124248 `representative_commission_automatic_events`
- 20261226124341 `activate_representative_commission_rates`
- 20261226125729 `company_workforce_wage_jobs_v1`
- 20261226125935 `company_workforce_customer_consent_and_attendance_v2`
- 20261226134120 `local_shop_directory_v1`
- 20261226134747 `company_finance_ledger_v1`
- 20261226135312 `admin_district_representative_reassignment_v1`
- 20261226140226 `representative_one_time_access_codes`
- 20261226140435 `representative_access_code_rate_limit`
- 20261226183032 `emergency_directory`
- 20261226183036 `nationwide_local_places`
- 20261227110353 `public_api_rate_limits_v1`
- 20261227131453 `atomic_labor_application_acceptance`
- 20261227140227 `public_verified_emergency_directory_read`

## Recovery status

At the 2026-12-27 audit time, the repository did not contain the original SQL source for 14 of the 16 historical ledger entries. Several SQL files had version/name mismatches with the live ledger (promotion posts, shop directory, atomic company worker assignment, emergency directory, and nationwide local places).

The rate-limit migration is present with its exact live ledger version:
`20261227110353_public_api_rate_limits_v1.sql`.

During the 2026-12-28 refresh, the live ledger showed two additional applied migrations:
- `20261227131453_atomic_labor_application_acceptance`
- `20261227140227_public_verified_emergency_directory_read`

Their canonical exact-version SQL paths were not found during this check. This is a source-recovery gap, not evidence that the migrations are unapplied. The live schema and policies must be treated as authoritative until original SQL is recovered or a reviewed baseline is prepared.

## Safe recovery procedure

1. Obtain the original SQL files from the original author, a repository backup, or an archived deployment artifact.
2. Compare each recovered migration with the live schema before adding it to this directory.
3. Do not rename a historical migration to an already-applied version unless its SQL is byte-for-byte equivalent and the history is verified.
4. Do not replay duplicate shop/emergency/place migrations against production merely to make the local file list look complete.
5. If original SQL cannot be recovered, prepare a reviewed schema-baseline/snapshot migration from the live database in a separate recovery change. Include tables, constraints, indexes, RLS policies, grants, triggers, functions, and extensions; verify it on a disposable Supabase branch before using it for restore.

The Supabase migration ledger is a record of version/name only; it is not a backup of the SQL source. This mismatch remains an open recovery task.
