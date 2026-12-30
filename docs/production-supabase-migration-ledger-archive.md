# Production Supabase migration ledger archive

**Project:** `udirqzemmlqivsgsvlsf`  
**Verified:** 2026-12-30  
**Purpose:** Preserve the exact production migration ledger in Git while the original SQL source files are recovered.

This is an inventory only. It is **not** a replacement for the missing SQL migration source files, and it must not be used to replay or re-apply migrations.

## Production ledger (28 applied entries)

| Version | Production migration name | SQL source in current release branch |
|---|---|---|
| 20261225230416 | add_rural_labor_marketplace_v1 | Missing |
| 20261225231901 | add_representative_email_access | Missing |
| 20261225232010 | support_better_auth_representative_accounts | Missing |
| 20261226111312 | service_reviews_complaints_emergency_v1 | Missing |
| 20261226124142 | representative_commission_foundation | Missing |
| 20261226124248 | representative_commission_automatic_events | Missing |
| 20261226124341 | activate_representative_commission_rates | Missing |
| 20261226125729 | company_workforce_wage_jobs_v1 | Missing |
| 20261226125935 | company_workforce_customer_consent_and_attendance_v2 | Missing |
| 20261226134120 | local_shop_directory_v1 | Differently versioned branch file exists: `20261226194500_local_shop_directory_v1.sql`; equivalence not yet verified |
| 20261226134747 | company_finance_ledger_v1 | Missing |
| 20261226135312 | admin_district_representative_reassignment_v1 | Missing |
| 20261226140226 | representative_one_time_access_codes | Present |
| 20261226140435 | representative_access_code_rate_limit | Present |
| 20261226183032 | emergency_directory | Differently versioned branch file exists: `20261227100000_emergency_directory.sql`; equivalence not yet verified |
| 20261226183036 | nationwide_local_places | Differently versioned branch file exists: `20261227143000_nationwide_local_places.sql`; equivalence not yet verified |
| 20261227110353 | public_api_rate_limits_v1 | Present |
| 20261227131453 | atomic_labor_application_acceptance | Differently versioned branch file exists: `20261227190000_atomic_labor_application_acceptance.sql`; equivalence not yet verified |
| 20261227140227 | public_verified_emergency_directory_read | Missing |
| 20261228172910 | customer_completion_confirmation_tokens | Present |
| 20261228234937 | housing_directory_and_contact_consent | Present |
| 20261229172135 | general_listing_reports | Present |
| 20261229172137 | dghs_source_record_identity | Present |
| 20261229180808 | restrict_listing_reports_direct_access | Present |
| 20261229181728 | restrict_direct_booking_updates | Present |
| 20261229181809 | revoke_unsafe_browser_table_privileges | Present |
| 20261229181859 | secure_postgres_public_default_privileges | Present |
| 20261229182247 | harden_rate_limit_function_search_path | Present |

## Important reconciliation note

The production ledger is authoritative for what has already been applied to Production. The release branch contains 18 migration files, while the production ledger has 28 entries. Twelve entries have exact matching versioned files. Four additional ledger entries have similarly named but differently versioned branch files (shop directory, emergency directory, nationwide places, atomic labor acceptance); their SQL equivalence has not yet been proven. The remaining twelve ledger entries have no matching source file in the branch. The branch also contains other migration files that do not appear as separate entries in this production ledger. Do not rename, delete, or re-run migrations based on filename assumptions.

Before merge/release, recover the original SQL for every missing or differently versioned ledger entry from the original repository history, backups, or a trusted migration archive. Review each recovered SQL file against the live schema and ledger. If the original SQL cannot be recovered, obtain a schema-level reconstruction reviewed against Production and document it as a reconstruction—not as the original migration.

No migration was re-applied as part of this inventory.
