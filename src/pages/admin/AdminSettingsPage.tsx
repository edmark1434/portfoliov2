'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import { useAdminStore, type SiteSettings } from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { detectMediaFileType } from '@/lib/media-upload'

type SettingsTab = 'General' | 'Appearance' | 'SEO' | 'Homepage' | 'Social Links'

const tabs: SettingsTab[] = [
  'General',
  'Appearance',
  'SEO',
  'Homepage',
  'Social Links',
]

const timezones = [
  'Asia/Manila',
  'UTC',
  'Asia/Singapore',
  'Asia/Tokyo',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
]

export default function AdminSettingsPage() {
  const { state, updateSettings, resetDemoData, createMediaAsset } =
    useAdminStore()
  const toast = useAdminToast()
  const [activeTab, setActiveTab] = useState<SettingsTab>('General')
  const [form, setForm] = useState<SiteSettings>(state.settings)
  const [savedMessage, setSavedMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploadingField, setUploadingField] = useState<string | null>(null)
  const [saveError, setSaveError] = useState('')

  function updateField<K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K],
  ) {
    setSavedMessage('')
    setSaveError('')
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function isUnchangedDataUrl(key: keyof SiteSettings): boolean {
    const current = form[key]
    return (
      current === state.settings[key] &&
      typeof current === 'string' &&
      current.startsWith('data:')
    )
  }

  function buildTabPayload(tab: SettingsTab): Partial<SiteSettings> {
    if (tab === 'General') {
      return {
        websiteName: form.websiteName,
        siteTitle: form.siteTitle,
        websiteDescription: form.websiteDescription,
        websiteUrl: form.websiteUrl,
        timezone: form.timezone,
        maintenanceMode: form.maintenanceMode,
      }
    }
    if (tab === 'Appearance') {
      const payload: Partial<SiteSettings> = {
        accentColor: form.accentColor,
        defaultTheme: form.defaultTheme,
      }
      if (!isUnchangedDataUrl('logoUrl')) payload.logoUrl = form.logoUrl
      if (!isUnchangedDataUrl('faviconUrl')) payload.faviconUrl = form.faviconUrl
      if (!isUnchangedDataUrl('lanyardPhotoUrl'))
        payload.lanyardPhotoUrl = form.lanyardPhotoUrl
      if (!isUnchangedDataUrl('aboutPhotoUrl'))
        payload.aboutPhotoUrl = form.aboutPhotoUrl
      return payload
    }
    if (tab === 'SEO') {
      const payload: Partial<SiteSettings> = {
        seoMetaTitle: form.seoMetaTitle,
        seoMetaDescription: form.seoMetaDescription,
        socialShareHandle: form.socialShareHandle,
      }
      if (!isUnchangedDataUrl('ogImageUrl')) payload.ogImageUrl = form.ogImageUrl
      return payload
    }
    if (tab === 'Homepage') {
      return {
        heroTitle: form.heroTitle,
        heroDescription: form.heroDescription,
        ctaText: form.ctaText,
        featuredProjectIds: form.featuredProjectIds,
        sectionVisibility: form.sectionVisibility,
      }
    }
    return {
      githubUrl: form.githubUrl,
      linkedinUrl: form.linkedinUrl,
      otherSocials: form.otherSocials.filter(
        (s) => s.label.trim() || s.url.trim(),
      ),
    }
  }

  async function handleImageUpload(
    key:
      | 'logoUrl'
      | 'faviconUrl'
      | 'ogImageUrl'
      | 'lanyardPhotoUrl'
      | 'aboutPhotoUrl',
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const folder =
      key === 'aboutPhotoUrl' || key === 'lanyardPhotoUrl'
        ? 'Profile'
        : 'Settings'

    setSaveError('')
    setUploadingField(key)
    try {
      const uploaded = await createMediaAsset(
        {
          fileName: file.name,
          url: '',
          folder,
          fileType: detectMediaFileType(file),
          sizeBytes: file.size,
          dimensions: 'Setting Asset',
        },
        file,
      )
      updateField(key, uploaded.url)
      toast.success('Image uploaded to Vercel Blob', 'Click Save Settings to publish.')
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Image upload failed.'
      setSaveError(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingField(null)
    }
  }

  function toggleFeaturedProject(projectId: string) {
    const exists = form.featuredProjectIds.includes(projectId)
    updateField(
      'featuredProjectIds',
      exists
        ? form.featuredProjectIds.filter((id) => id !== projectId)
        : [...form.featuredProjectIds, projectId],
    )
  }

  function toggleSection(
    key: keyof SiteSettings['sectionVisibility'],
    checked: boolean,
  ) {
    updateField('sectionVisibility', {
      ...form.sectionVisibility,
      [key]: checked,
    })
  }

  function addSocial() {
    updateField('otherSocials', [...form.otherSocials, { label: '', url: '' }])
  }

  function updateSocial(index: number, key: 'label' | 'url', value: string) {
    updateField(
      'otherSocials',
      form.otherSocials.map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      ),
    )
  }

  function removeSocial(index: number) {
    updateField(
      'otherSocials',
      form.otherSocials.filter((_, i) => i !== index),
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || uploadingField !== null) return
    setSaving(true)
    setSaveError('')
    setSavedMessage('')
    try {
      const payload = buildTabPayload(activeTab)
      await updateSettings(payload, `${activeTab} settings`)
      setSavedMessage(`${activeTab} settings saved.`)
      toast.success(
        `${activeTab} settings saved`,
        'Changes were updated in the database.',
      )
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to save website settings.'
      setSaveError(msg)
      toast.error('Could not save settings', msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Configuration</p>
          <h2>Website Settings</h2>
          <p className="admin-section-desc">
            Configure general metadata, appearance, SEO, homepage sections, and social links.
          </p>
        </div>
      </div>

      <div
        aria-label="Settings sections"
        className="admin-filter-row"
        role="tablist"
      >
        {tabs.map((tab) => (
          <button
            aria-selected={activeTab === tab}
            className={`admin-chip${activeTab === tab ? ' is-active' : ''}`}
            key={tab}
            onClick={() => setActiveTab(tab)}
            role="tab"
            type="button"
          >
            {tab}
          </button>
        ))}
      </div>

      <form className="admin-card admin-panel admin-form" onSubmit={handleSubmit}>
        {activeTab === 'General' && (
          <>
            <p className="admin-eyebrow">General Settings</p>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Website Name</span>
                <input
                  onChange={(e) => updateField('websiteName', e.target.value)}
                  placeholder="Edmark Talingting"
                  type="text"
                  value={form.websiteName}
                />
              </label>

              <label className="admin-field">
                <span>Website Title</span>
                <input
                  onChange={(e) => updateField('siteTitle', e.target.value)}
                  placeholder="Personal Portfolio"
                  type="text"
                  value={form.siteTitle}
                />
              </label>
            </div>

            <label className="admin-field">
              <span>Website Description</span>
              <textarea
                onChange={(e) =>
                  updateField('websiteDescription', e.target.value)
                }
                placeholder="Portfolio and technical projects"
                rows={3}
                value={form.websiteDescription}
              />
            </label>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Website URL</span>
                <input
                  onChange={(e) => updateField('websiteUrl', e.target.value)}
                  placeholder="https://edmark.dev"
                  type="url"
                  value={form.websiteUrl}
                />
              </label>

              <label className="admin-field">
                <span>Timezone</span>
                <select
                  onChange={(e) => updateField('timezone', e.target.value)}
                  value={form.timezone}
                >
                  {timezones.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="admin-checkbox-row">
              <input
                checked={form.maintenanceMode}
                onChange={(e) =>
                  updateField('maintenanceMode', e.target.checked)
                }
                type="checkbox"
              />
              <span>
                Maintenance Mode ({form.maintenanceMode ? 'Enabled' : 'Disabled'})
              </span>
            </label>
          </>
        )}

        {activeTab === 'Appearance' && (
          <>
            <p className="admin-eyebrow">Appearance</p>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Accent Color</span>
                <div className="admin-color-row">
                  <input
                    aria-label="Pick accent color"
                    className="admin-color-swatch"
                    onChange={(e) => updateField('accentColor', e.target.value)}
                    type="color"
                    value={form.accentColor}
                  />
                  <input
                    onChange={(e) => updateField('accentColor', e.target.value)}
                    placeholder="#B38B6D"
                    type="text"
                    value={form.accentColor}
                  />
                </div>
              </label>

              <label className="admin-field">
                <span>Default Theme</span>
                <select
                  onChange={(e) =>
                    updateField(
                      'defaultTheme',
                      e.target.value as 'light' | 'dark',
                    )
                  }
                  value={form.defaultTheme}
                >
                  <option value="light">Light (Swiss White & Paper)</option>
                  <option value="dark">Dark (Swiss Charcoal)</option>
                </select>
              </label>
            </div>

            <div className="admin-form-grid">
              <div className="admin-field">
                <span>Website Logo (Header)</span>
                {form.logoUrl && (
                  <img
                    alt="Website logo preview"
                    className="admin-icon-preview"
                    src={form.logoUrl}
                  />
                )}
                <input
                  onChange={(e) => updateField('logoUrl', e.target.value)}
                  placeholder="/icon.svg"
                  type="text"
                  value={form.logoUrl}
                />
                <input
                  accept="image/*"
                  aria-label="Upload site logo"
                  className="admin-file-input"
                  onChange={(e) => handleImageUpload('logoUrl', e)}
                  type="file"
                />
              </div>

              <div className="admin-field">
                <span>Website Icon (Favicon)</span>
                {form.faviconUrl && (
                  <img
                    alt="Favicon preview"
                    className="admin-icon-preview"
                    src={form.faviconUrl}
                  />
                )}
                <input
                  onChange={(e) => updateField('faviconUrl', e.target.value)}
                  placeholder="/icon.svg"
                  type="text"
                  value={form.faviconUrl}
                />
                <input
                  accept="image/*"
                  aria-label="Upload favicon"
                  className="admin-file-input"
                  onChange={(e) => handleImageUpload('faviconUrl', e)}
                  type="file"
                />
              </div>
            </div>

            <div className="admin-form-grid">
              <div className="admin-field">
                <span>Sling Card (Lanyard) Profile Photo</span>
                {form.lanyardPhotoUrl && (
                  <img
                    alt="Sling card photo preview"
                    className="admin-profile-thumb"
                    src={form.lanyardPhotoUrl}
                  />
                )}
                <input
                  onChange={(e) => updateField('lanyardPhotoUrl', e.target.value)}
                  placeholder="/art/portrait-placeholder.svg"
                  type="text"
                  value={form.lanyardPhotoUrl || ''}
                />
                <input
                  accept="image/*"
                  aria-label="Upload sling card profile photo"
                  className="admin-file-input"
                  onChange={(e) => handleImageUpload('lanyardPhotoUrl', e)}
                  type="file"
                />
              </div>

              <div className="admin-field">
                <span>About Me Profile Photo</span>
                {form.aboutPhotoUrl && (
                  <img
                    alt="About Me photo preview"
                    className="admin-profile-thumb"
                    src={form.aboutPhotoUrl}
                  />
                )}
                <input
                  onChange={(e) => updateField('aboutPhotoUrl', e.target.value)}
                  placeholder="/art/portrait-placeholder.svg"
                  type="text"
                  value={form.aboutPhotoUrl || ''}
                />
                <input
                  accept="image/*"
                  aria-label="Upload About Me profile photo"
                  className="admin-file-input"
                  onChange={(e) => handleImageUpload('aboutPhotoUrl', e)}
                  type="file"
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'SEO' && (
          <>
            <p className="admin-eyebrow">SEO & Social Sharing</p>

            <label className="admin-field">
              <span>Default Meta Title ({form.seoMetaTitle.length}/60)</span>
              <input
                onChange={(e) => updateField('seoMetaTitle', e.target.value)}
                type="text"
                value={form.seoMetaTitle}
              />
            </label>

            <label className="admin-field">
              <span>
                Default Meta Description ({form.seoMetaDescription.length}/160)
              </span>
              <textarea
                onChange={(e) =>
                  updateField('seoMetaDescription', e.target.value)
                }
                rows={3}
                value={form.seoMetaDescription}
              />
            </label>

            <div className="admin-form-grid">
              <div className="admin-field">
                <span>Open Graph Image</span>
                <input
                  onChange={(e) => updateField('ogImageUrl', e.target.value)}
                  placeholder="/art/project-one.svg"
                  type="text"
                  value={form.ogImageUrl}
                />
                <input
                  accept="image/*"
                  aria-label="Upload Open Graph image"
                  className="admin-file-input"
                  onChange={(e) => handleImageUpload('ogImageUrl', e)}
                  type="file"
                />
                {form.ogImageUrl && (
                  <div className="admin-upload-preview">
                    <img alt="Open Graph preview" src={form.ogImageUrl} />
                  </div>
                )}
              </div>

              <label className="admin-field">
                <span>Social Sharing Handle</span>
                <input
                  onChange={(e) =>
                    updateField('socialShareHandle', e.target.value)
                  }
                  placeholder="@edmark"
                  type="text"
                  value={form.socialShareHandle}
                />
              </label>
            </div>
          </>
        )}

        {activeTab === 'Homepage' && (
          <>
            <p className="admin-eyebrow">Homepage Layout & Content</p>

            <label className="admin-field">
              <span>Hero Title</span>
              <input
                onChange={(e) => updateField('heroTitle', e.target.value)}
                type="text"
                value={form.heroTitle}
              />
            </label>

            <label className="admin-field">
              <span>Hero Description</span>
              <textarea
                onChange={(e) => updateField('heroDescription', e.target.value)}
                rows={3}
                value={form.heroDescription}
              />
            </label>

            <label className="admin-field">
              <span>Primary CTA Text</span>
              <input
                onChange={(e) => updateField('ctaText', e.target.value)}
                placeholder="View My Projects"
                type="text"
                value={form.ctaText}
              />
            </label>

            <div className="admin-settings-split">
              {/* Featured Projects Panel */}
              <div className="admin-settings-box">
                <div className="admin-settings-box-head">
                  <div>
                    <h3>Featured Projects</h3>
                    <p>
                      Choose which projects appear on the homepage (
                      {form.featuredProjectIds.length} of {state.projects.length}{' '}
                      selected).
                    </p>
                  </div>
                  {state.projects.length > 0 && (
                    <div className="admin-settings-box-actions">
                      <button
                        className="admin-chip"
                        onClick={() =>
                          updateField(
                            'featuredProjectIds',
                            state.projects.map((p) => p.id),
                          )
                        }
                        type="button"
                      >
                        Select all
                      </button>
                      <button
                        className="admin-chip"
                        onClick={() => updateField('featuredProjectIds', [])}
                        type="button"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                <div className="admin-toggle-list">
                  {state.projects.map((project) => {
                    const isSelected = form.featuredProjectIds.includes(
                      project.id,
                    )
                    return (
                      <label
                        className={`admin-toggle-row${isSelected ? ' is-checked' : ''}`}
                        key={project.id}
                      >
                        <div className="admin-toggle-row-text">
                          <strong>{project.title}</strong>
                          <span>
                            {project.category} · {project.status}
                          </span>
                        </div>
                        <span className="admin-switch">
                          <input
                            checked={isSelected}
                            onChange={() => toggleFeaturedProject(project.id)}
                            type="checkbox"
                          />
                          <span aria-hidden="true" className="admin-switch-track" />
                        </span>
                      </label>
                    )
                  })}
                  {state.projects.length === 0 && (
                    <p className="admin-settings-empty">
                      No projects yet. Add a project first to feature it here.
                    </p>
                  )}
                </div>
              </div>

              {/* Section Visibility Panel */}
              <div className="admin-settings-box">
                <div className="admin-settings-box-head">
                  <div>
                    <h3>Section Visibility</h3>
                    <p>
                      Toggle which sections are shown on your public landing
                      page.
                    </p>
                  </div>
                </div>

                <div className="admin-toggle-list">
                  {(
                    [
                      {
                        key: 'availabilityBadge',
                        title: 'Availability Badge',
                        desc: 'Show open-to-opportunities pill in the hero',
                      },
                      {
                        key: 'highlights',
                        title: 'Technical Highlights',
                        desc: 'Quick strengths band below the tech logo loop',
                      },
                      {
                        key: 'projects',
                        title: 'Featured Projects',
                        desc: 'Showcase selected projects on the homepage',
                      },
                      {
                        key: 'skills',
                        title: 'What I Do',
                        desc: 'Core areas of software, support, and systems work',
                      },
                      {
                        key: 'experience',
                        title: 'Recent Experience',
                        desc: 'Latest internship, freelance, and project roles',
                      },
                      {
                        key: 'contact',
                        title: 'Contact CTA',
                        desc: 'Bottom call-to-action with email and CV note',
                      },
                    ] as const
                  ).map((item) => {
                    const isEnabled = form.sectionVisibility[item.key]
                    return (
                      <label
                        className={`admin-toggle-row${isEnabled ? ' is-checked' : ''}`}
                        key={item.key}
                      >
                        <div className="admin-toggle-row-text">
                          <strong>{item.title}</strong>
                          <span>{item.desc}</span>
                        </div>
                        <span className="admin-switch">
                          <input
                            checked={isEnabled}
                            onChange={(e) =>
                              toggleSection(item.key, e.target.checked)
                            }
                            type="checkbox"
                          />
                          <span aria-hidden="true" className="admin-switch-track" />
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'Social Links' && (
          <>
            <div className="admin-panel-header">
              <p className="admin-eyebrow">Social Profiles</p>
              <button
                className="admin-inline-btn"
                onClick={addSocial}
                type="button"
              >
                + Add Profile
              </button>
            </div>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>GitHub</span>
                <input
                  onChange={(e) => updateField('githubUrl', e.target.value)}
                  placeholder="https://github.com/your-username"
                  type="url"
                  value={form.githubUrl}
                />
              </label>

              <label className="admin-field">
                <span>LinkedIn</span>
                <input
                  onChange={(e) => updateField('linkedinUrl', e.target.value)}
                  placeholder="https://www.linkedin.com/in/your-profile/"
                  type="url"
                  value={form.linkedinUrl}
                />
              </label>
            </div>

            {form.otherSocials.length > 0 && (
              <div className="admin-other-links">
                <span className="admin-eyebrow">Other Social Profiles</span>
                {form.otherSocials.map((item, index) => (
                  <div className="admin-other-link-row" key={index}>
                    <input
                      aria-label={`Social profile ${index + 1} label`}
                      onChange={(e) =>
                        updateSocial(index, 'label', e.target.value)
                      }
                      placeholder="Platform (e.g. X, Dev.to)"
                      type="text"
                      value={item.label}
                    />
                    <input
                      aria-label={`Social profile ${index + 1} URL`}
                      onChange={(e) =>
                        updateSocial(index, 'url', e.target.value)
                      }
                      placeholder="https://..."
                      type="url"
                      value={item.url}
                    />
                    <button
                      className="admin-inline-btn admin-inline-btn--danger"
                      onClick={() => removeSocial(index)}
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {saveError && (
          <div className="admin-alert-banner" role="alert">
            {saveError}
          </div>
        )}

        {savedMessage && (
          <p className="admin-saved-banner" role="status">
            {savedMessage}
          </p>
        )}

        <div className="admin-form-actions">
          <AdminSubmitButton
            disabled={uploadingField !== null}
            idleLabel={
              uploadingField ? 'Uploading file...' : `Save ${activeTab}`
            }
            isSubmitting={saving}
            loadingLabel="Saving..."
            type="submit"
          />
          <button
            className="admin-btn admin-btn--outline"
            disabled={saving || uploadingField !== null}
            onClick={() => {
              resetDemoData()
              setSavedMessage('')
              toast.info('CMS data reset', 'Local demo defaults were restored.')
            }}
            type="button"
          >
            Reset CMS Data
          </button>
        </div>
      </form>
    </div>
  )
}
