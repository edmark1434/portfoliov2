import type { MediaFileType } from '@/context/admin-store'

const EXT_TO_MIME: Record<string, string> = {
  avif: 'image/avif',
  gif: 'image/gif',
  ico: 'image/x-icon',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  pdf: 'application/pdf',
  png: 'image/png',
  svg: 'image/svg+xml',
  webp: 'image/webp',
}

export function resolveUploadMimeType(file: File): string {
  const direct = String(file.type || '').trim().toLowerCase()
  if (direct) return direct
  const ext = file.name.split('.').pop()?.toLowerCase() || ''
  return EXT_TO_MIME[ext] || ''
}

export function detectMediaFileType(file: File): MediaFileType {
  const mime = resolveUploadMimeType(file)
  if (mime === 'application/pdf') return 'PDF'
  if (mime.includes('svg')) return 'SVG'
  if (mime.includes('png')) return 'PNG'
  if (mime.includes('jpeg') || mime.includes('jpg')) return 'JPEG'
  if (mime.includes('webp')) return 'WebP'
  if (mime.includes('gif')) return 'GIF'
  return 'Image'
}
