-- Listing reports are accessed only through rate-limited public and authenticated
-- Admin server routes, which use the server-only Supabase service key.
-- Keep direct PostgREST access closed for browser roles even if policies are
-- added accidentally in a later migration.
revoke all privileges on table public.listing_reports from anon, authenticated;
