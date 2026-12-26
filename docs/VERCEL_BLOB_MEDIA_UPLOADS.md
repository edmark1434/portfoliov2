# Vercel Blob media uploads

Media Library uploads use short-lived presigned Vercel Blob `PUT` URLs issued via `@vercel/blob` (`issueSignedToken` + `presignUrl`). The browser uploads the file directly to Vercel Blob; the API then verifies the uploaded object with `head()` and stores its URL in `media_assets`.

## Application configuration

The project supports Vercel's custom `PORTFOLIO_BLOB_*` prefix (for the private `edmarkportfolio` store in `sin1`) and falls back to standard `BLOB_*` environment variables.

```env
PORTFOLIO_BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
PORTFOLIO_BLOB_STORE_ID=store_...
# Optional: only needed if using handleUploadPresigned webhooks.
# This app verifies uploads directly with head(), so the webhook key is not used.
PORTFOLIO_BLOB_WEBHOOK_PUBLIC_KEY=...
# Optional override: defaults to "private" when PORTFOLIO_BLOB_* is set, or "public" for BLOB_*.
# PORTFOLIO_BLOB_ACCESS=private
```

On Vercel, connected projects can authenticate with either `PORTFOLIO_BLOB_READ_WRITE_TOKEN` or `PORTFOLIO_BLOB_STORE_ID` + Vercel OIDC (`VERCEL_OIDC_TOKEN`). Never commit tokens to git.

Local server env precedence is:

1. Existing `process.env`
2. Project root `.env.local`
3. Project root `.env`
4. Legacy `server/.env`

## How uploads work

1. Admin client requests `POST /api/media/upload-url` with `fileName`, `mimeType`, `sizeBytes`, and `folder`.
2. API validates file metadata and mints a 5-minute presigned `PUT` URL scoped to `<folder>/<uuid>.<ext>` with exact `allowedContentTypes` and `maximumSizeInBytes`, `addRandomSuffix: false`, and `allowOverwrite: false`.
3. Browser uploads the file directly via `PUT` with the `Content-Type` header.
4. Admin client calls `POST /api/media` (or `PATCH /api/media/:id` when replacing an asset).
5. API verifies the blob exists with `head()`, checks size and MIME compatibility, and stores:
   - `/api/media/<id>` for private stores (`PORTFOLIO_BLOB_*` default), or
   - the canonical public `result.url` for public stores.

## Same-origin proxy endpoints

Private blobs and profile assets are served through same-origin API routes backed by Vercel Blob `get()`:

- `GET /api/media/:id` — streams managed media assets from private Vercel Blob storage with `ETag` / `If-None-Match` (`304`) support, sandboxed CSP for SVGs, and inline `Content-Disposition` for PDFs.
- `GET /api/profile/photo/:id` — avoids cross-origin canvas tainting on the hero 3D swinging badge.
- `GET /api/profile/resume/:id` — serves the resume as an attachment with a sanitized filename.

If you configure an external `lanyardPhotoUrl`, that URL must return `Access-Control-Allow-Origin` for the site origin so the canvas can draw it.

## Limits

- General media uploads: up to 10 MB (`image/avif`, `image/gif`, `image/jpeg`, `image/png`, `image/svg+xml`, `image/webp`, `image/x-icon`, `image/vnd.microsoft.icon`, `application/pdf`).
- Certificate uploads: keep their existing 5 MB limit.
