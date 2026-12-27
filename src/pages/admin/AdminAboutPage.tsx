'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import { useAdminStore } from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { detectMediaFileType } from '@/lib/media-upload'
import {
  DEFAULT_ABOUT_CONTENT,
  type AboutPageContent,
} from '@/data/site-content'

type AboutSectionKey =
  | 'profile'
  | 'journey'
  | 'highlights'
  | 'principles'
  | 'careerDirections'

export default function AdminAboutPage() {
  const { state, updateSettings, updateProfile, createMediaAsset } =
    useAdminStore()
  const toast = useAdminToast()
  const [content, setContent] = useState<AboutPageContent>(() => ({
    ...DEFAULT_ABOUT_CONTENT,
    ...(state.settings.aboutContent || {}),
    aboutPhotoUrl:
      state.settings.aboutPhotoUrl ||
      state.settings.aboutContent?.aboutPhotoUrl ||
      state.profile.photoUrl,
  }))
  const [savedMessage, setSavedMessage] = useState('')
  const [savingSection, setSavingSection] = useState<
    AboutSectionKey | 'all' | null
  >(null)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const isBusy = savingSection !== null || uploadingPhoto

  function getPersistedAboutContent(): AboutPageContent {
    return {
      ...DEFAULT_ABOUT_CONTENT,
      ...(state.settings.aboutContent || {}),
      aboutPhotoUrl:
        state.settings.aboutPhotoUrl ||
        state.settings.aboutContent?.aboutPhotoUrl ||
        state.profile.photoUrl,
    }
  }

  function clearSaved() {
    setSavedMessage('')
    setSaveError('')
  }

  async function handleAboutPhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setUploadError('')
    setUploadingPhoto(true)
    try {
      const created = await createMediaAsset(
        {
          fileName: file.name,
          url: '',
          folder: 'Profile',
          fileType: detectMediaFileType(file),
          sizeBytes: file.size,
          dimensions: 'Profile Photo',
        },
        file,
      )
      setContent((prev) => ({
        ...prev,
        aboutPhotoUrl: created.url,
      }))
      setSavedMessage('')
      toast.success('About photo uploaded', 'Saved to Vercel Blob media storage.')
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Photo upload failed.'
      setUploadError(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingPhoto(false)
    }
  }

  async function handleSaveSection(section: AboutSectionKey) {
    if (isBusy) return
    const persisted = getPersistedAboutContent()

    setSavingSection(section)
    setSaveError('')
    setSavedMessage('')
    try {
      if (section === 'profile') {
        await updateSettings(
          {
            aboutPhotoUrl: content.aboutPhotoUrl,
            aboutContent: {
              ...persisted,
              aboutPhotoUrl: content.aboutPhotoUrl,
              lead: content.lead,
            },
          },
          'About Me Profile',
        )
        await updateProfile({
          ...state.profile,
          aboutMe: content.lead,
        })
        setSavedMessage('About Me Profile saved.')
        toast.success(
          'About Me Profile saved',
          'Photo and lead bio were updated.',
        )
      } else if (section === 'journey') {
        await updateSettings(
          {
            aboutContent: {
              ...persisted,
              journey: content.journey,
            },
          },
          'Journey Timeline',
        )
        setSavedMessage('Journey Timeline saved.')
        toast.success(
          'Journey Timeline saved',
          'Timeline milestones were updated.',
        )
      } else if (section === 'highlights') {
        await updateSettings(
          {
            aboutContent: {
              ...persisted,
              highlights: content.highlights,
            },
          },
          'About Highlights',
        )
        setSavedMessage('About Highlights saved.')
        toast.success(
          'About Highlights saved',
          'Highlight cards were updated.',
        )
      } else if (section === 'principles') {
        const normalizedPrinciples = content.principles.map((p, idx) => ({
          ...p,
          index: String(idx + 1).padStart(2, '0'),
        }))
        await updateSettings(
          {
            aboutContent: {
              ...persisted,
              principles: normalizedPrinciples,
            },
          },
          'Working Principles',
        )
        setContent((prev) => ({ ...prev, principles: normalizedPrinciples }))
        setSavedMessage('Working Principles saved.')
        toast.success(
          'Working Principles saved',
          'Working principles were updated.',
        )
      } else if (section === 'careerDirections') {
        const normalizedDirections = content.careerDirections.map((d, idx) => ({
          ...d,
          index: String(idx + 1).padStart(2, '0'),
        }))
        await updateSettings(
          {
            aboutContent: {
              ...persisted,
              careerDirections: normalizedDirections,
            },
          },
          'Career Directions',
        )
        setContent((prev) => ({
          ...prev,
          careerDirections: normalizedDirections,
        }))
        setSavedMessage('Career Directions saved.')
        toast.success(
          'Career Directions saved',
          'Career directions were updated.',
        )
      }
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Section changes could not be saved.'
      setSaveError(msg)
      toast.error('Could not save section', msg)
    } finally {
      setSavingSection(null)
    }
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault()
    if (isBusy) return
    const normalized: AboutPageContent = {
      ...content,
      principles: content.principles.map((p, idx) => ({
        ...p,
        index: String(idx + 1).padStart(2, '0'),
      })),
      careerDirections: content.careerDirections.map((d, idx) => ({
        ...d,
        index: String(idx + 1).padStart(2, '0'),
      })),
    }

    setSavingSection('all')
    setSaveError('')
    setSavedMessage('')
    try {
      await updateSettings(
        {
          aboutPhotoUrl: normalized.aboutPhotoUrl,
          aboutContent: normalized,
        },
        'About Page',
      )
      await updateProfile({
        ...state.profile,
        aboutMe: normalized.lead,
      })
      setContent(normalized)
      setSavedMessage('All About page sections saved.')
      toast.success('About page updated', 'About & Journey changes were saved.')
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'About page changes could not be saved.'
      setSaveError(msg)
      toast.error('Could not save About page', msg)
    } finally {
      setSavingSection(null)
    }
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>About Page & Journey</h2>
          <p className="admin-section-desc">
            Manage your About Me profile photo, bio, highlights, journey timeline,
            working principles, and career directions.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/about">
            View Public About ↗
          </Link>
        </div>
      </div>

      {savedMessage && (
        <div className="admin-saved-banner" role="status">
          {savedMessage}
        </div>
      )}
      {saveError && (
        <div className="admin-alert-banner" role="alert">
          {saveError}
        </div>
      )}

      <form className="admin-stack" onSubmit={handleSave}>
        {/* About Me Profile & Photo */}
        <section className="admin-card admin-panel admin-stack">
          <p className="admin-eyebrow">About Me Profile</p>
          <div className="admin-form-grid">
            <div className="admin-field">
              <span>About Me profile image</span>
              <div className="admin-media-preview-row">
                <img
                  alt="About profile preview"
                  className="admin-profile-thumb"
                  src={content.aboutPhotoUrl || '/art/portrait-placeholder.svg'}
                />
                <div className="admin-stack" style={{ flex: 1, minWidth: 0 }}>
                  <input
                    accept="image/*"
                    className="admin-input"
                    onChange={handleAboutPhotoUpload}
                    type="file"
                  />
                  {uploadError && (
                    <p className="form-error" role="alert">
                      {uploadError}
                    </p>
                  )}
                  <select
                    aria-label="Choose About photo from Media Library"
                    className="admin-input"
                    onChange={(e) => {
                      if (e.target.value) {
                        setContent((prev) => ({
                          ...prev,
                          aboutPhotoUrl: e.target.value,
                        }))
                        clearSaved()
                      }
                    }}
                    value={content.aboutPhotoUrl}
                  >
                    <option value="">Choose from Media Library...</option>
                    {state.media.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.fileName} ({m.folder})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <label className="admin-field">
              <span>About Me Lead Bio</span>
              <textarea
                className="admin-input"
                onChange={(e) => {
                  setContent((prev) => ({ ...prev, lead: e.target.value }))
                  clearSaved()
                }}
                rows={5}
                value={content.lead}
              />
            </label>
          </div>
          <div className="admin-form-actions">
            <AdminSubmitButton
              disabled={uploadingPhoto || savingSection !== null}
              idleLabel={
                uploadingPhoto ? 'Uploading photo...' : 'Save About Me Profile'
              }
              isSubmitting={savingSection === 'profile'}
              loadingLabel="Saving..."
              onClick={() => handleSaveSection('profile')}
              type="button"
              variant="outline"
            />
          </div>
        </section>

        {/* Journey Timeline */}
        <section className="admin-card admin-panel admin-stack">
          <div className="admin-section-header">
            <div>
              <p className="admin-eyebrow">Journey Section</p>
              <h3>Journey Timeline</h3>
            </div>
            <button
              className="admin-btn admin-btn--outline"
              onClick={() => {
                setContent((prev) => ({
                  ...prev,
                  journey: [
                    ...prev.journey,
                    { year: '2026', title: '', detail: '' },
                  ],
                }))
                clearSaved()
              }}
              type="button"
            >
              + Add Milestone
            </button>
          </div>

          {content.journey.map((step, index) => (
            <div className="admin-repeater-card" key={`journey-${index}`}>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Year</span>
                  <input
                    className="admin-input"
                    onChange={(e) => {
                      const next = content.journey.map((item, i) =>
                        i === index ? { ...item, year: e.target.value } : item,
                      )
                      setContent((prev) => ({ ...prev, journey: next }))
                      clearSaved()
                    }}
                    type="text"
                    value={step.year}
                  />
                </label>
                <label className="admin-field">
                  <span>Milestone title</span>
                  <input
                    className="admin-input"
                    onChange={(e) => {
                      const next = content.journey.map((item, i) =>
                        i === index ? { ...item, title: e.target.value } : item,
                      )
                      setContent((prev) => ({ ...prev, journey: next }))
                      clearSaved()
                    }}
                    type="text"
                    value={step.title}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Description</span>
                <textarea
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.journey.map((item, i) =>
                      i === index ? { ...item, detail: e.target.value } : item,
                    )
                    setContent((prev) => ({ ...prev, journey: next }))
                    clearSaved()
                  }}
                  rows={2}
                  value={step.detail}
                />
              </label>
              <div className="admin-row-actions">
                <button
                  className="admin-chip admin-chip--danger"
                  onClick={() => {
                    setContent((prev) => ({
                      ...prev,
                      journey: prev.journey.filter((_, i) => i !== index),
                    }))
                    clearSaved()
                  }}
                  type="button"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
          <div className="admin-form-actions">
            <AdminSubmitButton
              disabled={savingSection !== null}
              idleLabel="Save Journey Timeline"
              isSubmitting={savingSection === 'journey'}
              loadingLabel="Saving..."
              onClick={() => handleSaveSection('journey')}
              type="button"
              variant="outline"
            />
          </div>
        </section>

        {/* About Highlights */}
        <section className="admin-card admin-panel admin-stack">
          <div className="admin-section-header">
            <div>
              <p className="admin-eyebrow">Intro Cards</p>
              <h3>About Highlights</h3>
            </div>
            <button
              className="admin-btn admin-btn--outline"
              onClick={() => {
                setContent((prev) => ({
                  ...prev,
                  highlights: [...prev.highlights, { label: '', detail: '' }],
                }))
                clearSaved()
              }}
              type="button"
            >
              + Add Highlight
            </button>
          </div>

          {content.highlights.map((item, index) => (
            <div className="admin-repeater-card" key={`hl-${index}`}>
              <label className="admin-field">
                <span>Heading</span>
                <input
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.highlights.map((h, i) =>
                      i === index ? { ...h, label: e.target.value } : h,
                    )
                    setContent((prev) => ({ ...prev, highlights: next }))
                    clearSaved()
                  }}
                  type="text"
                  value={item.label}
                />
              </label>
              <label className="admin-field">
                <span>Detail</span>
                <textarea
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.highlights.map((h, i) =>
                      i === index ? { ...h, detail: e.target.value } : h,
                    )
                    setContent((prev) => ({ ...prev, highlights: next }))
                    clearSaved()
                  }}
                  rows={2}
                  value={item.detail}
                />
              </label>
              <div className="admin-row-actions">
                <button
                  className="admin-chip admin-chip--danger"
                  onClick={() => {
                    setContent((prev) => ({
                      ...prev,
                      highlights: prev.highlights.filter((_, i) => i !== index),
                    }))
                    clearSaved()
                  }}
                  type="button"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
          <div className="admin-form-actions">
            <AdminSubmitButton
              disabled={savingSection !== null}
              idleLabel="Save About Highlights"
              isSubmitting={savingSection === 'highlights'}
              loadingLabel="Saving..."
              onClick={() => handleSaveSection('highlights')}
              type="button"
              variant="outline"
            />
          </div>
        </section>

        {/* Working Principles & Career Directions */}
        <div className="admin-form-grid">
          <section className="admin-card admin-panel admin-stack">
            <div className="admin-section-header">
              <h3>Working Principles</h3>
              <button
                className="admin-chip"
                onClick={() => {
                  setContent((prev) => ({
                    ...prev,
                    principles: [
                      ...prev.principles,
                      {
                        index: String(prev.principles.length + 1).padStart(2, '0'),
                        title: '',
                        detail: '',
                      },
                    ],
                  }))
                  clearSaved()
                }}
                type="button"
              >
                + Add
              </button>
            </div>
            {content.principles.map((item, index) => (
              <div className="admin-repeater-card" key={`pr-${index}`}>
                <input
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.principles.map((p, i) =>
                      i === index ? { ...p, title: e.target.value } : p,
                    )
                    setContent((prev) => ({ ...prev, principles: next }))
                    clearSaved()
                  }}
                  placeholder="Principle title"
                  type="text"
                  value={item.title}
                />
                <textarea
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.principles.map((p, i) =>
                      i === index ? { ...p, detail: e.target.value } : p,
                    )
                    setContent((prev) => ({ ...prev, principles: next }))
                    clearSaved()
                  }}
                  placeholder="Description"
                  rows={2}
                  value={item.detail}
                />
                <button
                  className="admin-chip admin-chip--danger"
                  onClick={() => {
                    setContent((prev) => ({
                      ...prev,
                      principles: prev.principles.filter((_, i) => i !== index),
                    }))
                    clearSaved()
                  }}
                  type="button"
                >
                  Remove
                </button>
              </div>
            ))}
            <div className="admin-form-actions">
              <AdminSubmitButton
                disabled={savingSection !== null}
                idleLabel="Save Working Principles"
                isSubmitting={savingSection === 'principles'}
                loadingLabel="Saving..."
                onClick={() => handleSaveSection('principles')}
                type="button"
                variant="outline"
              />
            </div>
          </section>

          <section className="admin-card admin-panel admin-stack">
            <div className="admin-section-header">
              <h3>Career Directions</h3>
              <button
                className="admin-chip"
                onClick={() => {
                  setContent((prev) => ({
                    ...prev,
                    careerDirections: [
                      ...prev.careerDirections,
                      {
                        index: String(prev.careerDirections.length + 1).padStart(
                          2,
                          '0',
                        ),
                        area: '',
                        detail: '',
                      },
                    ],
                  }))
                  clearSaved()
                }}
                type="button"
              >
                + Add
              </button>
            </div>
            {content.careerDirections.map((item, index) => (
              <div className="admin-repeater-card" key={`dir-${index}`}>
                <input
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.careerDirections.map((d, i) =>
                      i === index ? { ...d, area: e.target.value } : d,
                    )
                    setContent((prev) => ({ ...prev, careerDirections: next }))
                    clearSaved()
                  }}
                  placeholder="Role / Area"
                  type="text"
                  value={item.area}
                />
                <textarea
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.careerDirections.map((d, i) =>
                      i === index ? { ...d, detail: e.target.value } : d,
                    )
                    setContent((prev) => ({ ...prev, careerDirections: next }))
                    clearSaved()
                  }}
                  placeholder="Description"
                  rows={2}
                  value={item.detail}
                />
                <button
                  className="admin-chip admin-chip--danger"
                  onClick={() => {
                    setContent((prev) => ({
                      ...prev,
                      careerDirections: prev.careerDirections.filter(
                        (_, i) => i !== index,
                      ),
                    }))
                    clearSaved()
                  }}
                  type="button"
                >
                  Remove
                </button>
              </div>
            ))}
            <div className="admin-form-actions">
              <AdminSubmitButton
                disabled={savingSection !== null}
                idleLabel="Save Career Directions"
                isSubmitting={savingSection === 'careerDirections'}
                loadingLabel="Saving..."
                onClick={() => handleSaveSection('careerDirections')}
                type="button"
                variant="outline"
              />
            </div>
          </section>
        </div>

        <div className="admin-form-actions">
          <AdminSubmitButton
            disabled={uploadingPhoto || savingSection !== null}
            idleLabel={
              uploadingPhoto ? 'Uploading photo...' : 'Save All About Sections'
            }
            isSubmitting={savingSection === 'all'}
            loadingLabel="Saving..."
            type="submit"
          />
        </div>
      </form>
    </div>
  )
}
