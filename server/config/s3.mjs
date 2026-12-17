import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { env } from './env.mjs'

let client

function getS3Config() {
  if (!env.awsRegion || !env.awsS3Bucket || !env.cloudFrontUrl) {
    throw new Error(
      'S3 uploads are not configured. Set AWS_REGION, AWS_S3_BUCKET, and CLOUDFRONT_URL.',
    )
  }

  let cloudFrontUrl
  try {
    cloudFrontUrl = new URL(env.cloudFrontUrl)
  } catch {
    throw new Error('CLOUDFRONT_URL must be a valid HTTPS URL.')
  }
  if (
    cloudFrontUrl.protocol !== 'https:' ||
    cloudFrontUrl.search ||
    cloudFrontUrl.hash
  ) {
    throw new Error('CLOUDFRONT_URL must be a valid HTTPS URL without query or fragment.')
  }

  client ??= new S3Client({ region: env.awsRegion })
  return {
    client,
    bucket: env.awsS3Bucket,
    cloudFrontBase: cloudFrontUrl.toString().replace(/\/+$/, ''),
  }
}

export function getCloudFrontFileUrl(storageKey) {
  const { cloudFrontBase } = getS3Config()
  return `${cloudFrontBase}/${storageKey}`
}

export async function createMediaUploadUrl(storageKey, mimeType) {
  const { client: s3, bucket } = getS3Config()
  const uploadUrl = await getSignedUrl(
    s3,
    new PutObjectCommand({
      Bucket: bucket,
      Key: storageKey,
      ContentType: mimeType,
    }),
    { expiresIn: 300 },
  )
  return {
    uploadUrl,
    fileUrl: getCloudFrontFileUrl(storageKey),
  }
}

export async function getMediaObject(storageKey) {
  const { client: s3, bucket } = getS3Config()
  return s3.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: storageKey,
    }),
  )
}

export async function verifyUploadedMedia({
  storageKey,
  mimeType,
  sizeBytes,
}) {
  const { client: s3, bucket } = getS3Config()
  const result = await s3.send(
    new HeadObjectCommand({
      Bucket: bucket,
      Key: storageKey,
    }),
  )
  return (
    result.ContentLength === sizeBytes &&
    result.ContentType?.toLowerCase() === mimeType.toLowerCase()
  )
}

export async function deleteMediaObject(storageKey) {
  if (!storageKey) return
  const { client: s3, bucket } = getS3Config()
  try {
    await s3.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: storageKey,
      }),
    )
  } catch (error) {
    if (error?.$metadata?.httpStatusCode === 404 || error?.name === 'NoSuchKey') {
      return
    }
    throw error
  }
}
