'use client'

import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AdminModalEditorProps } from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  useAdminStore,
  type AdminSkill,
  type SkillCategory,
  type SkillExperienceLevel,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { detectMediaFileType } from '@/lib/media-upload'

type SkillForm = {
  name: string
  category: SkillCategory
  icon: string
  level: SkillExperienceLevel
  description: string
  relatedProjectIds: string[]
  relatedLabIds: string[]
  displayOrder: number
  visible: boolean
}

function toForm(skill: AdminSkill): SkillForm {
  const relatedProjectIds =
    Array.isArray(skill.relatedProjectIds) && skill.relatedProjectIds.length > 0
      ? skill.relatedProjectIds
      : skill.relatedProjectId
        ? [skill.relatedProjectId]
        : []
  const relatedLabIds =
    Array.isArray(skill.relatedLabIds) && skill.relatedLabIds.length > 0
      ? skill.relatedLabIds
      : skill.relatedLabId
        ? [skill.relatedLabId]
        : []

  return {
    name: skill.name,
    category: skill.category,
    icon: skill.icon,
    level: skill.level,
    description: skill.description,
    relatedProjectIds,
    relatedLabIds,
    displayOrder: skill.displayOrder,
    visible: skill.visible,
  }
}

export default function AdminSkillEditorPage({
  modalMode = false,
  recordId,
  onSuccess,
  onCancel,
  onSubmittingChange,
}: AdminModalEditorProps = {}) {
  const params = useParams()
  const id = modalMode ? recordId ?? undefined : params.id
  const navigate = useNavigate()
  const { state, createSkill, updateSkill, deleteSkill, createMediaAsset } =
    useAdminStore()
  const toast = useAdminToast()

  const existing = id ? state.skills.find((s) => s.id === id) : undefined
  const isEditing = Boolean(existing)

  const [form, setForm] = useState<SkillForm>(() =>
    existing
      ? toForm(existing)
      : {
          name: '',
          category: 'Backend Development',
          icon: '',
          level: 'Hands-on Practice',
          description: '',
          relatedProjectIds: [],
          relatedLabIds: [],
          displayOrder: state.skills.length + 1,
          visible: true,
        },
  )

  const [errorMessage, setErrorMessage] = useState('')
  const [savedNotice, setSavedNotice] = useState('')
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [submittingAction, setSubmittingAction] = useState<
    null | 'hide' | 'show' | 'delete'
  >(null)

  const isBusy = submittingAction !== null || uploadingMedia

  useEffect(() => {
    onSubmittingChange?.(isBusy)
  }, [isBusy, onSubmittingChange])

  async function handleIconUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setErrorMessage('')
    setSavedNotice('')
    setUploadingMedia(true)
    try {
      const uploaded = await createMediaAsset(
        {
          fileName: file.name,
          url: '',
          folder: 'Skills',
          fileType: detectMediaFileType(file),
          sizeBytes: file.size,
          dimensions: 'Skill Icon',
        },
        file,
      )
      setForm((prev) => ({ ...prev, icon: uploaded.url }))
      toast.success('Skill icon uploaded', 'Saved to Vercel Blob media storage.')
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Skill icon upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function save(visibleOverride?: boolean) {
    if (isBusy) return
    if (!form.name.trim()) {
      setErrorMessage('Skill name is required.')
      return
    }

    const nextVisible = visibleOverride ?? form.visible
    const payload: Omit<AdminSkill, 'id' | 'updatedAt'> = {
      name: form.name.trim(),
      category: form.category,
      icon: form.icon.trim(),
      level: form.level,
      description: form.description.trim(),
      relatedProjectId: form.relatedProjectIds[0] || '',
      relatedProjectIds: form.relatedProjectIds,
      relatedLabId: form.relatedLabIds[0] || '',
      relatedLabIds: form.relatedLabIds,
      displayOrder: Number(form.displayOrder) || 1,
      visible: nextVisible,
    }

    setErrorMessage('')
    setSavedNotice('')
    setSubmittingAction(nextVisible ? 'show' : 'hide')

    try {
      if (existing) {
        await updateSkill(existing.id, payload)
        setForm((prev) => ({ ...prev, visible: nextVisible }))
        toast.success('Skill updated', `“${payload.name}” was saved.`)
        if (modalMode) {
          onSuccess?.()
        } else {
          setSavedNotice('Skill updated.')
        }
      } else {
        const created = await createSkill(payload)
        setForm((prev) => ({ ...prev, visible: nextVisible }))
        toast.success('Skill created', `“${payload.name}” was saved.`)
        if (modalMode) {
          onSuccess?.()
        } else {
          navigate(`/admin/skills/${created.id}/edit`, { replace: true })
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save skill.'
      setErrorMessage(msg)
      toast.error('Could not save skill', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  async function handleDelete() {
    if (!existing || isBusy) return
    setSubmittingAction('delete')
    try {
      await deleteSkill(existing.id)
      toast.success('Skill deleted', `“${existing.name}” was removed.`)
      if (modalMode) {
        onSuccess?.()
      } else {
        navigate('/admin/skills')
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete skill.'
      setErrorMessage(msg)
      toast.error('Could not delete skill', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  return (
    <div className="admin-stack">
      {!modalMode && (
        <div className="admin-editor-topbar">
          <div className="admin-editor-crumb">
            <Link className="admin-inline-link" to="/admin/skills">
              ← Skills
            </Link>
            <span aria-hidden="true">/</span>
            <strong>{isEditing ? form.name || 'Edit Skill' : 'Add Skill'}</strong>
          </div>

          <div className="admin-header-btns">
            <AdminSubmitButton
              disabled={isBusy}
              idleLabel="Save Hidden"
              isSubmitting={submittingAction === 'hide'}
              loadingLabel="Saving..."
              onClick={() => void save(false)}
              variant="outline"
            />
            <AdminSubmitButton
              disabled={isBusy}
              idleLabel={isEditing ? 'Update & Show' : 'Save & Show'}
              isSubmitting={submittingAction === 'show'}
              loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
              onClick={() => void save(true)}
            />
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="admin-alert-banner" role="alert">
          {errorMessage}
        </div>
      )}

      {savedNotice && (
        <div className="admin-saved-banner" role="status">
          {savedNotice}
        </div>
      )}

      <div className="admin-editor-grid">
        <div className="admin-editor-main">
          <div className="admin-card admin-panel admin-form">
            <p className="admin-eyebrow">Skill Details</p>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Skill Name</span>
                <input
                  onChange={(e) => {
                    setErrorMessage('')
                    setForm({ ...form, name: e.target.value })
                  }}
                  placeholder="e.g. Node.js, PostgreSQL, Linux"
                  required
                  type="text"
                  value={form.name}
                />
              </label>

              <label className="admin-field">
                <span>Category</span>
                <select
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value as SkillCategory,
                    })
                  }
                  value={form.category}
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="admin-field">
              <span>Experience Level (Worded Label)</span>
              <select
                onChange={(e) =>
                  setForm({
                    ...form,
                    level: e.target.value as SkillExperienceLevel,
                  })
                }
                value={form.level}
              >
                {SKILL_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-field">
              <span>Description (Where & How You Used It)</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Used for backend APIs, application logic, integrations, and real-time functionality."
                rows={4}
                value={form.description}
              />
            </label>

            <div className="admin-form-grid">
              <div className="admin-field">
                <span>
                  Related Projects ({form.relatedProjectIds.length} selected)
                </span>
                <select
                  aria-label="Add related project"
                  onChange={(e) => {
                    const picked = e.target.value
                    if (!picked) return
                    if (!form.relatedProjectIds.includes(picked)) {
                      setForm({
                        ...form,
                        relatedProjectIds: [...form.relatedProjectIds, picked],
                      })
                    }
                    e.target.value = ''
                  }}
                  value=""
                >
                  <option value="">+ Select a related project...</option>
                  {state.projects
                    .filter(
                      (p) =>
                        !form.relatedProjectIds.includes(p.id) &&
                        !form.relatedProjectIds.includes(p.slug),
                    )
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                </select>
                {form.relatedProjectIds.length > 0 && (
                  <div className="admin-selected-pills">
                    {form.relatedProjectIds.map((ref) => {
                      const proj = state.projects.find(
                        (p) => p.id === ref || p.slug === ref,
                      )
                      return (
                        <span className="admin-selected-pill" key={ref}>
                          {proj?.title || ref}
                          <button
                            aria-label={`Remove ${proj?.title || ref}`}
                            onClick={() =>
                              setForm({
                                ...form,
                                relatedProjectIds:
                                  form.relatedProjectIds.filter(
                                    (v) => v !== ref,
                                  ),
                              })
                            }
                            type="button"
                          >
                            ×
                          </button>
                        </span>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="admin-field">
                <span>
                  Related Labs ({form.relatedLabIds.length} selected)
                </span>
                <select
                  aria-label="Add related lab"
                  onChange={(e) => {
                    const picked = e.target.value
                    if (!picked) return
                    if (!form.relatedLabIds.includes(picked)) {
                      setForm({
                        ...form,
                        relatedLabIds: [...form.relatedLabIds, picked],
                      })
                    }
                    e.target.value = ''
                  }}
                  value=""
                >
                  <option value="">+ Select a related lab...</option>
                  {state.labs
                    .filter(
                      (l) =>
                        !form.relatedLabIds.includes(l.id) &&
                        !form.relatedLabIds.includes(l.slug),
                    )
                    .map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                </select>
                {form.relatedLabIds.length > 0 && (
                  <div className="admin-selected-pills">
                    {form.relatedLabIds.map((ref) => {
                      const lab = state.labs.find(
                        (l) => l.id === ref || l.slug === ref,
                      )
                      return (
                        <span className="admin-selected-pill" key={ref}>
                          {lab?.title || ref}
                          <button
                            aria-label={`Remove ${lab?.title || ref}`}
                            onClick={() =>
                              setForm({
                                ...form,
                                relatedLabIds: form.relatedLabIds.filter(
                                  (v) => v !== ref,
                                ),
                              })
                            }
                            type="button"
                          >
                            ×
                          </button>
                        </span>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="admin-field">
              <span>Skill Image / Icon (Upload, Media Library, or URL)</span>
              <input
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                placeholder="/art/skill-icon.svg or https://..."
                type="text"
                value={form.icon}
              />
              <div className="admin-form-grid">
                <input
                  accept="image/*"
                  aria-label="Upload skill image or picture"
                  className="admin-file-input"
                  onChange={handleIconUpload}
                  type="file"
                />
                <select
                  aria-label="Choose skill image from Media Library"
                  onChange={(e) => {
                    if (e.target.value) {
                      setForm({ ...form, icon: e.target.value })
                    }
                  }}
                  value=""
                >
                  <option value="">Or choose from Media Library...</option>
                  {state.media.map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.fileName} ({m.folder})
                    </option>
                  ))}
                </select>
              </div>
              {form.icon && (
                <div className="admin-upload-preview">
                  <img alt="Skill image preview" src={form.icon} />
                  <button
                    className="admin-chip admin-chip--danger"
                    onClick={() => setForm({ ...form, icon: '' })}
                    type="button"
                  >
                    Remove image
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="admin-editor-sidebar">
          <div className="admin-card admin-panel admin-form">
            <p className="admin-eyebrow">Display & Visibility</p>

            <label className="admin-checkbox-row">
              <input
                checked={form.visible}
                onChange={(e) =>
                  setForm({ ...form, visible: e.target.checked })
                }
                type="checkbox"
              />
              <span>Visible on public Skills page</span>
            </label>

            <label className="admin-field">
              <span>Display Order</span>
              <input
                min={1}
                onChange={(e) =>
                  setForm({
                    ...form,
                    displayOrder: Number(e.target.value) || 1,
                  })
                }
                type="number"
                value={form.displayOrder}
              />
            </label>

            {isEditing && (
              <div className="admin-danger-zone">
                {!confirmDeleteOpen ? (
                  <button
                    className="admin-inline-btn admin-inline-btn--danger"
                    disabled={isBusy}
                    onClick={() => setConfirmDeleteOpen(true)}
                    type="button"
                  >
                    Delete Skill
                  </button>
                ) : (
                  <div className="admin-danger-confirm">
                    <p>Remove this skill?</p>
                    <div className="admin-form-actions">
                      <AdminSubmitButton
                        disabled={isBusy}
                        idleLabel="Confirm"
                        isSubmitting={submittingAction === 'delete'}
                        loadingLabel="Deleting..."
                        onClick={() => void handleDelete()}
                        variant="danger"
                      />
                      <button
                        className="admin-btn admin-btn--outline"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteOpen(false)}
                        type="button"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      {modalMode && (
        <div className="admin-modal-footer">
          <button
            className="admin-btn admin-btn--outline"
            disabled={isBusy}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <AdminSubmitButton
            disabled={isBusy}
            idleLabel="Save Hidden"
            isSubmitting={submittingAction === 'hide'}
            loadingLabel="Saving..."
            onClick={() => void save(false)}
            variant="outline"
          />
          <AdminSubmitButton
            disabled={isBusy}
            idleLabel={isEditing ? 'Save Changes' : 'Save & Show'}
            isSubmitting={submittingAction === 'show'}
            loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
            onClick={() => void save(true)}
          />
        </div>
      )}
    </div>
  )
}
