import { useEffect, useState } from 'react'
import Lanyard from '@/components/Lanyard'

export interface HeroLanyardProps {
  name?: string
  role?: string
  photoUrl?: string
  handle?: string
  status?: string
  isDark?: boolean
}

function buildFrontCardDataUrl(
  img: HTMLImageElement | null,
  {
    name,
    role,
    handle,
    status,
    isDark,
  }: {
    name: string
    role: string
    handle: string
    status: string
    isDark: boolean
  },
): string {
  const w = 640
  const h = 920
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const bg = isDark ? '#141414' : '#FFFFFF'
  const surface = isDark ? '#1C1C1C' : '#F5F1E8'
  const ink = isDark ? '#FFFFFF' : '#000000'
  const muted = isDark ? '#B3B8C2' : '#4B5563'
  const rule = isDark ? '#2A2A2A' : '#E5E7EB'
  const accent = '#B38B6D'

  // Base card background
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Swiss top accent rule below lanyard slot area
  ctx.fillStyle = ink
  ctx.fillRect(48, 128, w - 96, 4)

  // Header metadata row
  ctx.fillStyle = muted
  ctx.font = '500 20px "JetBrains Mono", monospace'
  ctx.textBaseline = 'middle'
  ctx.fillText('ID // 001', 48, 164)

  // Status dot + label
  ctx.fillStyle = accent
  ctx.fillRect(w - 196, 157, 12, 12)
  ctx.fillStyle = ink
  ctx.font = '500 18px "Helvetica Neue", Helvetica, Arial, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(status.toUpperCase(), w - 48, 164)
  ctx.textAlign = 'left'

  // Portrait frame
  const photoX = 48
  const photoY = 204
  const photoW = w - 96
  const photoH = 472

  ctx.fillStyle = surface
  ctx.fillRect(photoX, photoY, photoW, photoH)

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(photoX, photoY, photoW, photoH)
    ctx.clip()

    const scale = Math.max(photoW / img.naturalWidth, photoH / img.naturalHeight)
    const drawW = img.naturalWidth * scale
    const drawH = img.naturalHeight * scale
    const drawX = photoX + (photoW - drawW) / 2
    const drawY = photoY + (photoH - drawH) / 2

    ctx.filter = 'grayscale(100%) contrast(1.06)'
    ctx.drawImage(img, drawX, drawY, drawW, drawH)
    ctx.restore()
  }

  // Frame border
  ctx.strokeStyle = rule
  ctx.lineWidth = 2
  ctx.strokeRect(photoX, photoY, photoW, photoH)

  // Divider above name block
  ctx.fillStyle = rule
  ctx.fillRect(48, 708, w - 96, 2)

  // Name
  ctx.fillStyle = ink
  ctx.font = '300 54px "Helvetica Neue", Helvetica, Arial, sans-serif'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(name, 48, 774)

  // Role
  ctx.fillStyle = muted
  ctx.font = '400 24px "Helvetica Neue", Helvetica, Arial, sans-serif'
  ctx.fillText(role, 48, 816)

  // Bottom rule & handle
  ctx.fillStyle = accent
  ctx.fillRect(48, 846, 56, 4)

  ctx.fillStyle = muted
  ctx.font = '400 20px "JetBrains Mono", monospace'
  ctx.textAlign = 'right'
  ctx.fillText(handle, w - 48, 868)
  ctx.textAlign = 'left'

  return canvas.toDataURL('image/png')
}

function buildBackCardDataUrl({
  name,
  handle,
  isDark,
}: {
  name: string
  handle: string
  isDark: boolean
}): string {
  const w = 640
  const h = 920
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const bg = isDark ? '#0F0F0F' : '#F5F1E8'
  const ink = isDark ? '#FFFFFF' : '#000000'
  const muted = isDark ? '#B3B8C2' : '#4B5563'
  const accent = '#B38B6D'

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Swiss monogram square
  ctx.fillStyle = ink
  ctx.fillRect(256, 360, 128, 128)
  ctx.fillStyle = bg
  ctx.font = '500 44px "Helvetica Neue", Helvetica, Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(name.slice(0, 2).toUpperCase(), 320, 426)

  ctx.fillStyle = accent
  ctx.fillRect(284, 520, 72, 4)

  ctx.fillStyle = muted
  ctx.font = '400 22px "JetBrains Mono", monospace'
  ctx.fillText(handle.toUpperCase(), 320, 568)

  return canvas.toDataURL('image/png')
}

export default function HeroLanyard({
  name = 'Edmark',
  role = 'Software · IT Support · Systems',
  photoUrl = '/art/portrait-placeholder.svg',
  handle = '@edmark',
  status = 'Available',
  isDark = false,
}: HeroLanyardProps) {
  const [frontImage, setFrontImage] = useState<string | undefined>(undefined)
  const [backImage, setBackImage] = useState<string | undefined>(undefined)

  useEffect(() => {
    let cancelled = false

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (cancelled) return
      setFrontImage(
        buildFrontCardDataUrl(img, { name, role, handle, status, isDark }),
      )
      setBackImage(buildBackCardDataUrl({ name, handle, isDark }))
    }
    img.onerror = () => {
      if (cancelled) return
      setFrontImage(
        buildFrontCardDataUrl(null, { name, role, handle, status, isDark }),
      )
      setBackImage(buildBackCardDataUrl({ name, handle, isDark }))
    }
    img.src = photoUrl

    return () => {
      cancelled = true
    }
  }, [name, role, photoUrl, handle, status, isDark])

  return (
    <div
      aria-label={`Interactive 3D ID badge for ${name}`}
      className="hero-lanyard-stage"
      role="img"
    >
      <Lanyard
        anchor="center"
        backImage={backImage}
        breeze={0.22}
        cardColor={isDark ? '#141414' : '#FFFFFF'}
        className="hero-lanyard-canvas"
        cornerRadius={0.02}
        damping={0.45}
        elasticity={0.35}
        finish="matte"
        frontImage={frontImage}
        gravity={1}
        imageFit="cover"
        interactive
        intro
        metal={isDark ? 'silver' : 'graphite'}
        orientation="portrait"
        size={0.62}
        strapColor={isDark ? '#222222' : '#111111'}
        strapLength={0.35}
        strapWidth={0.85}
      />
      <p className="hero-lanyard-hint mono-label">Drag or swing badge</p>
    </div>
  )
}
