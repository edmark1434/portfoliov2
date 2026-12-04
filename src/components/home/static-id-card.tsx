export interface StaticIdCardProps {
  name?: string
  role?: string
  photoUrl?: string
  handle?: string
  status?: string
}

export default function StaticIdCard({
  name = 'Edmark',
  role = 'Software · IT Support · Systems',
  photoUrl = '/art/portrait-placeholder.svg',
  handle = '@edmark',
  status = 'Available',
}: StaticIdCardProps) {
  return (
    <figure className="static-id-card" aria-label={`${name} — ${role}`}>
      <div aria-hidden="true" className="static-id-lanyard-clip">
        <span className="static-id-strap" />
        <span className="static-id-slot" />
      </div>

      <div className="static-id-header">
        <span className="mono-label">ID // 001</span>
        <span className="static-id-status">
          <span aria-hidden="true" className="status-dot" />
          {status}
        </span>
      </div>

      <div className="static-id-photo">
        <img
          alt={`Portrait of ${name}`}
          decoding="async"
          loading="eager"
          src={photoUrl}
        />
      </div>

      <figcaption className="static-id-footer">
        <div className="static-id-identity">
          <strong>{name}</strong>
          <span>{role}</span>
        </div>
        <span className="mono-label">{handle}</span>
      </figcaption>
    </figure>
  )
}
