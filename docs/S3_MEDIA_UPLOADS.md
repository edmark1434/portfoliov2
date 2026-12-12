# S3 media uploads

Media Library uploads use short-lived presigned S3 `PUT` URLs. The browser uploads the file directly to S3; the API verifies the uploaded object and stores its CloudFront URL in `media_assets`.

## Application configuration

Set these in the project root `.env` for local development and in the server deployment's environment variables. `AWS_BUCKET_NAME` is also accepted as an alias for `AWS_S3_BUCKET`.

```env
AWS_REGION=your-bucket-region
AWS_S3_BUCKET=your-private-bucket-name
CLOUDFRONT_URL=https://your-distribution.cloudfront.net
```

The AWS SDK uses its default credential provider chain. Locally, use `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` (and `AWS_SESSION_TOKEN` when using temporary credentials), or configure an AWS profile. In production, provide credentials through the hosting platform's secret manager. Never commit credentials.

The application identity needs `s3:PutObject` and `s3:GetObject` on the media objects in the bucket. `GetObject` is needed to verify uploads with `HeadObject`; CloudFront should separately use Origin Access Control to read the private bucket. Do not make the bucket public or add a public ACL.

## Browser CORS

Allow browser `PUT` requests to S3 from the exact admin site origins, including the local Vite origin during development. Allow the `PUT` method and the `Content-Type` request header. Do not use `*` for production origins. CloudFront serves the resulting public media URLs; the upload endpoint itself must remain protected by admin authorization.

For the S3 bucket's **Permissions → Cross-origin resource sharing (CORS)** setting, use this as a template and replace the production origin:

```json
[
  {
    "AllowedHeaders": ["Content-Type"],
    "AllowedMethods": ["PUT"],
    "AllowedOrigins": [
      "http://localhost:5173",
      "https://your-admin-site.example"
    ],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

The profile image on the hero's 3D badge is served through the same-origin `/api/profile/photo/:id` endpoint, so it can be drawn into the swinging card without CloudFront CORS headers. If you configure a separate external `lanyardPhotoUrl`, that URL must return `Access-Control-Allow-Origin` for the site origin so the canvas can use it.

The CloudFront bucket policy granting `s3:GetObject` is for CDN reads only; it does not authorize uploads. Attach an identity policy like this to the IAM user or role whose credentials the server uses:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::your-private-bucket-name/*"
    }
  ]
}
```

`s3:GetObject` is required because the API verifies the uploaded object with `HeadObject`. If that IAM principal belongs to a different AWS account from the bucket, the bucket policy must also allow that principal. Keep the CloudFront Origin Access Control read-only; do not grant it `PutObject`.

Uploads are limited to 10 MB and supported image/PDF MIME types. Certificate uploads keep their existing 5 MB limit.
