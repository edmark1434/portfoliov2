# Vercel Blob media uploads

Media Library uploads use short-lived presigned Vercel Blob `PUT` URLs issued via `@vercel/blob` (`issueSignedToken` + `presignUrl`). The browser uploads the file directly to Vercel Blob; the API then verifies the uploaded object with `head()` and stores its canonical Vercel Blob URL in `media_assets`.

## Application configuration

Connect a Vercel Blob store to the `portfoliov2` project in Vercel (or set `BLOB_READ_WRITE_TOKEN` locally in `.env` / `.env.local`).

```env
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
# Optional: defaults to "public" (matches the connected store's access mode)
BLOB_ACCESS=public
```

On Vercel, connected projects can authenticate with either `BLOB_READ_WRITE_TOKEN` or `BLOB_STORE_ID` + Vercel OIDC (`VERCEL_OIDC_TOKEN`). Never commit tokens to git.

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
5. API verifies the blob exists with `head()`, checks size and MIME compatibility, saves the canonical `result.url` in `media_assets`, and returns the stored URL.

## Same-origin proxy endpoints

The hero 3D badge profile image and resume PDF are served through same-origin API routes backed by Vercel Blob `get()`:

- `GET /api/profile/photo/:id` — avoids cross-origin canvas tainting on the swinging card.
- `GET /api/profile/resume/:id` — serves the resume as an attachment with a sanitized filename.

If you configure an external `lanyardPhotoUrl`, that URL must return `Access-Control-Allow-Origin` for the site origin so the canvas can draw it.

## Limits

- General media uploads: up to 10 MB (`image/avif`, `image/gif`, `image/jpeg`, `image/png`, `image/svg+xml`, `image/webp`, `image/x-icon`, `image/vnd.microsoft.icon`, `application/pdf`).
- Certificate uploads: keep their existing 5 MB limit.
