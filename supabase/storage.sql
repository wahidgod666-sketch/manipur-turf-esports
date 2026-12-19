-- ===========================================================================
-- Manipur Turf & Esports — Supabase Storage setup (V1)
-- Paste this into the Supabase SQL Editor AFTER supabase/schema.sql.
-- Buckets: upi-proofs, match-proofs, turf-bookings (all private).
-- ===========================================================================

-- 1. Create private storage buckets (idempotent via on_conflict)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('upi-proofs', 'upi-proofs', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('match-proofs', 'match-proofs', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('turf-bookings', 'turf-bookings', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- 2. Enable RLS on storage.objects (required for bucket-level policies)
--    storage.objects RLS is enabled per-bucket via the policies below.

-- 3. Policies
--    - Anyone can read objects in these buckets (public URLs for proofs/screenshots)
--    - Anyone can upload (insert) into these buckets — V1 has no auth yet
--    - Uploads are limited to the bucket's allowed mime types and size limit by Supabase automatically

create policy "Public read access"
on storage.objects for select
using ( bucket_id in ('upi-proofs', 'match-proofs', 'turf-bookings') );

create policy "Public insert access"
on storage.objects for insert
with check ( bucket_id in ('upi-proofs', 'match-proofs', 'turf-bookings') );

-- Optional: allow uploaders to delete their own objects in V1
-- (object name must start with the uploader's id; requires auth, skipped for V1)
