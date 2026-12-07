'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAdminStore } from '@/context/admin-store'
import { DEFAULT_TECH_LOGOS, type TechLogoEntry } from '@/data/site-content'

export default function AdminLogoLoopPage() {
  const { state, updateSettings, createMediaAsset } = useAdminStore()
  const [logos, setLogos] = useState<TechLogoEntry[]>(() =>
    state.settings.techLogos?.length
      ? state.settings.techLogos
      : DEFAULT_TECH_LOGOS,
  )
  const [newName, setNewName] = useState('')
  const [newHoverColor, setNewHoverColor] = useState('#B38B6D')
  const [newImageUrl, setNewImageUrl] = useState('')
  const [saved, setSaved] = useState(false)
  const [uploadError, setUploadError] = useState('')

  function persist(nextLogos: TechLogoEntry[]) {
    const ordered = nextLogos.map((item, idx) => ({
      ...item,
      displayOrder: idx + 1,
    }))
    setLogos(ordered)
    updateSettings({
      ...state.settings,
      techLogos: ordered,
    })
    setSaved(true)
  }

  function handleUploadImage(
    event: ChangeEvent<HTMLInputElement>,
    targetId?: string,
  ) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result
        setUploadError('')
        void createMediaAsset({
          fileName: file.name,
          url: dataUrl,
          folder: 'Projects',
          fileType: file.type.includes('svg')
            ? 'SVG'
            : file.type.includes('png')
              ? 'PNG'
              : file.type.includes('webp')
                ? 'WebP'
                : file.type.includes('gif')
                  ? 'GIF'
                  : file.type.includes('jpeg')
                    ? 'JPEG'
                    : 'Image',
          sizeBytes: file.size,
          dimensions: 'Logo',
        }, file)
          .then((created) => {
            if (targetId) {
              persist(
                logos.map((l) =>
                  l.id === targetId ? { ...l, imageUrl: created.url } : l,
                ),
              )
            } else {
              setNewImageUrl(created.url)
            }
          })
          .catch((error: unknown) => {
            setUploadError(
              error instanceof Error ? error.message : 'Logo upload failed.',
            )
          })
      }
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  function handleAdd(event: FormEvent) {
    event.preventDefault()
    if (!newName.trim()) return
    const nextItem: TechLogoEntry = {
      id: `logo-${Date.now()}`,
      name: newName.trim(),
      imageUrl: newImageUrl.trim(),
      hoverColor: newHoverColor || '#B38B6D',
      visible: true,
      displayOrder: logos.length + 1,
    }
    persist([...logos, nextItem])
    setNewName('')
    setNewImageUrl('')
  }

  function move(index: number, delta: -1 | 1) {
    const target = index + delta
    if (target < 0 || target >= logos.length) return
    const copy = [...logos]
    const [removed] = copy.splice(index, 1)
    copy.splice(target, 0, removed)
    persist(copy)
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Logo Loop</h2>
          <p className="admin-section-desc">
            Manage the tech stack logos shown below the homepage hero. Upload custom
            SVG/PNG images or pick from your Media Library.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/">
            View Homepage ↗
          </Link>
        </div>
      </div>

      {saved && (
        <div className="admin-saved-banner" role="status">
          Logo loop updated and synced to the database.
        </div>
      )}
      {uploadError && (
        <p className="form-error" role="alert">
          {uploadError}
        </p>
      )}

      {/* Add new logo */}
      <form
        className="admin-card admin-panel admin-stack"
        onSubmit={handleAdd}
      >
        <p className="admin-eyebrow">Add Tech Logo</p>
        <div className="admin-form-grid">
          <label className="admin-field">
            <span>Technology name *</span>
            <input
              className="admin-input"
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Next.js, AWS, Cisco"
              required
              type="text"
              value={newName}
            />
          </label>

          <label className="admin-field">
            <span>Hover accent color</span>
            <input
              className="admin-input"
              onChange={(e) => setNewHoverColor(e.target.value)}
              type="color"
              value={newHoverColor}
            />
          </label>

          <label className="admin-field">
            <span>Upload logo image (SVG / PNG / WebP)</span>
            <input
              accept="image/*"
              className="admin-input"
              onChange={(e) => handleUploadImage(e)}
              type="file"
            />
          </label>

          <label className="admin-field">
            <span>Or paste image URL</span>
            <input
              className="admin-input"
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="https://... or /art/..."
              type="text"
              value={newImageUrl}
            />
          </label>
        </div>

        <div className="admin-form-actions">
          <button className="admin-btn" type="submit">
            + Add Logo to Loop
          </button>
        </div>
      </form>

      {/* Existing logos table */}
      <div className="admin-card admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Logo</th>
                <th>Name</th>
                <th>Hover Color</th>
                <th>Status</th>
                <th>Order</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {logos.map((logo, index) => (
                <tr key={logo.id}>
                  <td>
                    <div className="admin-logo-cell">
                      {logo.imageUrl ? (
                        <img
                          alt={logo.name}
                          className="admin-logo-preview"
                          src={logo.imageUrl}
                        />
                      ) : (
                        <span className="mono-label">SVG</span>
                      )}
                      <label className="admin-chip" style={{ cursor: 'pointer' }}>
                        Upload
                        <input
                          accept="image/*"
                          hidden
                          onChange={(e) => handleUploadImage(e, logo.id)}
                          type="file"
                        />
                      </label>
                    </div>
                  </td>
                  <td>
                    <input
                      aria-label={`Logo name for ${logo.name}`}
                      className="admin-input"
                      onChange={(e) =>
                        persist(
                          logos.map((l) =>
                            l.id === logo.id
                              ? { ...l, name: e.target.value }
                              : l,
                          ),
                        )
                      }
                      type="text"
                      value={logo.name}
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`Hover color for ${logo.name}`}
                      onChange={(e) =>
                        persist(
                          logos.map((l) =>
                            l.id === logo.id
                              ? { ...l, hoverColor: e.target.value }
                              : l,
                          ),
                        )
                      }
                      type="color"
                      value={logo.hoverColor || '#B38B6D'}
                    />
                  </td>
                  <td>
                    <span
                      className={`admin-status-pill ${
                        logo.visible
                          ? 'admin-status-pill--published'
                          : 'admin-status-pill--draft'
                      }`}
                    >
                      {logo.visible ? 'Visible' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <div className="admin-order-controls">
                      <button
                        aria-label={`Move ${logo.name} up`}
                        className="admin-chip"
                        onClick={() => move(index, -1)}
                        type="button"
                      >
                        ↑
                      </button>
                      <button
                        aria-label={`Move ${logo.name} down`}
                        className="admin-chip"
                        onClick={() => move(index, 1)}
                        type="button"
                      >
                        ↓
                      </button>
                    </div>
                  </td>
                  <td className="admin-th-right">
                    <div className="admin-row-actions">
                      <button
                        className="admin-chip"
                        onClick={() =>
                          persist(
                            logos.map((l) =>
                              l.id === logo.id
                                ? { ...l, visible: !l.visible }
                                : l,
                            ),
                          )
                        }
                        type="button"
                      >
                        {logo.visible ? 'Hide' : 'Show'}
                      </button>
                      <button
                        className="admin-chip admin-chip--danger"
                        onClick={() =>
                          persist(logos.filter((l) => l.id !== logo.id))
                        }
                        type="button"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
