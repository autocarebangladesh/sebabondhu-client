# SEBABONDHU campaign poster uploads

The Owner Admin campaign-post screen at `/admin/promotion-posts` accepts JPG, PNG, and WebP images up to 5 MB.

- Storage bucket: `promotion-post-images`
- Bucket visibility: public read for published campaign artwork
- Upload endpoint: `POST /api/admin/promotion-posts/upload` (multipart field: `file`)
- Upload authorization: authenticated Owner Admin account `sastrading52@gmail.com`
- The Supabase service-role key is read only by the server from `SUPABASE_SERVICE_ROLE_KEY`; never expose it through a `NEXT_PUBLIC_*` variable.
- The endpoint checks the MIME type, file size, and image file signature before uploading.
- The returned public URL is saved as `promotion_posts.image_url`.

Before launch, verify the Owner Admin account exists in Supabase Auth, configure `SUPABASE_SERVICE_ROLE_KEY` in the separate SEBABONDHU Vercel project's server-side environment, and test an upload from the deployed admin screen.
