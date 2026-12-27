'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AdminModal from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import { useAdminStore } from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { DEFAULT_TECH_LOGOS, type TechLogoEntry } from '@/data/site-content'
import { detectMediaFileType } from '@/lib/media-upload'

export default function AdminLogoLoopPage() {
  const { state, updateSettings, createMediaAsset } = useAdminStore()
  const toast = useAdminToast()
  const [logos, setLogos] = useState<TechLogoEntry[]>(() =>
    state.settings.techLogos?.length
      ? state.settings.techLogos
      : DEFAULT_TECH_LOGOS,
  )
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newHoverColor, setNewHoverColor] = useState('#B38B6D')
  const [newImageUrl, setNewImageUrl] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  async function persist(
    nextLogos: TechLogoEntry[],
    successTitle = 'Logo loop updated',
  ): Promise<boolean> {
    if (saving) return false
    const ordered = nextLogos.map((item, idx) => ({
      ...item,
      displayOrder: idx + 1,
    }))
    setSaving(true)
    setUploadError('')
    try {
      await updateSettings({ techLogos: ordered }, 'Tech Logo Loop')
      setLogos(ordered)
      setSaved(true)
      toast.success(successTitle, 'Changes were saved to the database.')
      return true
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to save logo loop.'
      setUploadError(msg)
      toast.error('Could not update logo loop', msg)
      return false
    } finally {
      setSaving(false)
    }
  }

  async function handleUploadImage(
    event: ChangeEvent<HTMLInputElement>,
    targetId?: string,
  ) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setUploadError('')
    setUploading(true)
    try {
      const created = await createMediaAsset(
        {
          fileName: file.name,
          url: '',
          folder: 'Skills',
          fileType: detectMediaFileType(file),
          sizeBytes: file.size,
          dimensions: 'Logo',
        },
        file,
      )
      if (targetId) {
        await persist(
          logos.map((l) =>
            l.id === targetId ? { ...l, imageUrl: created.url } : l,
          ),
        )
      } else {
        setNewImageUrl(created.url)
        toast.success('Logo uploaded', 'Saved to Vercel Blob media storage.')
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Logo upload failed.'
      setUploadError(message)
      toast.error('Logo upload failed', message)
    } finally {
      setUploading(false)
    }
  }

  async function handleAdd(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    if (!newName.trim()) {
      setUploadError('Technology name is required.')
      return
    }
    const nextItem: TechLogoEntry = {
      id: `logo-${Date.now()}`,
      name: newName.trim(),
      imageUrl: newImageUrl.trim(),
      hoverColor: newHoverColor || '#B38B6D',
      visible: true,
      displayOrder: logos.length + 1,
    }
    const ok = await persist([...logos, nextItem], `Added “${nextItem.name}”`)
    if (ok) {
      setNewName('')
      setNewImageUrl('')
      setAddModalOpen(false)
    }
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
          <button
            className="admin-btn"
            onClick={() => {
              setUploadError('')
              setAddModalOpen(true)
            }}
            type="button"
          >
            + Add Tech Logo
          </button>
        </div>
      </div>

      {saved && (
        <div className="admin-saved-banner" role="status">
          Logo loop updated and synced to the database.
        </div>
      )}
      {uploadError && !addModalOpen && (
        <p className="form-error" role="alert">
          {uploadError}
        </p>
      )}

      <AdminModal
        onClose={() => setAddModalOpen(false)}
        open={addModalOpen}
        preventClose={saving}
        size="md"
        subtitle="Add a technology logo to the homepage tech stack marquee."
        title="Add Tech Logo"
      >
        <form className="admin-stack" onSubmit={(e) => void handleAdd(e)}>
          {uploadError && (
            <div className="admin-alert-banner" role="alert">
              {uploadError}
            </div>
          )}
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

          <div className="admin-modal-footer">
            <button
              className="admin-btn admin-btn--outline"
              disabled={saving || uploading}
              onClick={() => setAddModalOpen(false)}
              type="button"
            >
              Cancel
            </button>
            <AdminSubmitButton
              disabled={uploading}
              idleLabel={uploading ? 'Uploading logo...' : 'Add Logo'}
              isSubmitting={saving}
              loadingLabel="Saving..."
              type="submit"
            />
          </div>
        </form>
      </AdminModal>

      {/* Existing logos table */}
      <div className="admin-card admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table admin-table--responsive">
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
                  <td className="admin-cell-primary" data-label="Logo">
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
                  <td className="admin-cell-stack" data-label="Name">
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
                  <td data-label="Hover Color">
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
                  <td data-label="Status">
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
                  <td data-label="Order">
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
                  <td className="admin-td-right admin-cell-actions" data-label="Actions">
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
