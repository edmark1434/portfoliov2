'use client'

import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AdminModalEditorProps } from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  LAB_CATEGORIES,
  useAdminStore,
  type AdminLab,
  type ContentStatus,
  type LabCategory,
  type LabDifficulty,
  type ProjectVisibility,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { detectMediaFileType } from '@/lib/media-upload'

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

type LabForm = {
  title: string
  slug: string
  category: LabCategory
  objective: string
  environment: string
  operatingSystemsText: string
  toolsText: string
  difficulty: LabDifficulty
  diagramNotes: string
  diagramImage: string
  procedureText: string
  configSnippet: string
  screenshots: string[]
  testingAndResults: string
  troubleshootingNotes: string
  lessonsLearnedText: string
  relatedSkillIds: string[]
  visibility: ProjectVisibility
  status: ContentStatus
}

function toForm(lab: AdminLab): LabForm {
  return {
    title: lab.title,
    slug: lab.slug,
    category: lab.category,
    objective: lab.objective,
    environment: lab.environment,
    operatingSystemsText: lab.operatingSystems.join(', '),
    toolsText: lab.tools.join(', '),
    difficulty: lab.difficulty,
    diagramNotes: lab.diagramNotes,
    diagramImage: lab.diagramImage,
    procedureText: lab.procedure.join('\n'),
    configSnippet: lab.configSnippet,
    screenshots: lab.screenshots,
    testingAndResults: lab.testingAndResults,
    troubleshootingNotes: lab.troubleshootingNotes,
    lessonsLearnedText: lab.lessonsLearned.join('\n'),
    relatedSkillIds: lab.relatedSkillIds,
    visibility: lab.visibility,
    status: lab.status,
  }
}

export default function AdminLabEditorPage({
  modalMode = false,
  recordId,
  onSuccess,
  onCancel,
  onSubmittingChange,
}: AdminModalEditorProps = {}) {
  const params = useParams()
  const id = modalMode ? recordId ?? undefined : params.id
  const navigate = useNavigate()
  const { state, createLab, updateLab, deleteLab, createMediaAsset } =
    useAdminStore()
  const toast = useAdminToast()

  const existing = id ? state.labs.find((l) => l.id === id) : undefined
  const isEditing = Boolean(existing)

  const [form, setForm] = useState<LabForm>(() =>
    existing
      ? toForm(existing)
      : {
          title: '',
          slug: '',
          category: 'Networking',
          objective: '',
          environment: '',
          operatingSystemsText: '',
          toolsText: '',
          difficulty: '',
          diagramNotes: '',
          diagramImage: '',
          procedureText: '',
          configSnippet: '',
          screenshots: [],
          testingAndResults: '',
          troubleshootingNotes: '',
          lessonsLearnedText: '',
          relatedSkillIds: [],
          visibility: 'Public',
          status: 'Draft',
        },
  )

  const [slugTouched, setSlugTouched] = useState(isEditing)
  const [errorMessage, setErrorMessage] = useState('')
  const [savedNotice, setSavedNotice] = useState('')
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [submittingAction, setSubmittingAction] = useState<
    null | 'draft' | 'publish' | 'delete'
  >(null)

  const isBusy = submittingAction !== null || uploadingMedia

  useEffect(() => {
    onSubmittingChange?.(isBusy)
  }, [isBusy, onSubmittingChange])

  function handleTitleChange(value: string) {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }))
    setErrorMessage('')
    setSavedNotice('')
  }

  async function handleDiagramUpload(event: ChangeEvent<HTMLInputElement>) {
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
          folder: 'Labs',
          fileType: detectMediaFileType(file),
          sizeBytes: file.size,
          dimensions: 'Lab Diagram',
        },
        file,
      )
      setForm((prev) => ({ ...prev, diagramImage: uploaded.url }))
      toast.success('Topology diagram uploaded', 'Saved to Vercel Blob media storage.')
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Diagram upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function handleScreenshotsUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return

    setErrorMessage('')
    setSavedNotice('')
    setUploadingMedia(true)
    try {
      const uploadedUrls: string[] = []
      for (const file of files) {
        const uploaded = await createMediaAsset(
          {
            fileName: file.name,
            url: '',
            folder: 'Labs',
            fileType: detectMediaFileType(file),
            sizeBytes: file.size,
            dimensions: 'Lab Screenshot',
          },
          file,
        )
        uploadedUrls.push(uploaded.url)
      }
      setForm((prev) => ({
        ...prev,
        screenshots: [...prev.screenshots, ...uploadedUrls],
      }))
      toast.success(
        `Uploaded ${uploadedUrls.length} screenshot${uploadedUrls.length > 1 ? 's' : ''}`,
        'Saved to Vercel Blob media storage.',
      )
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Screenshot upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  function toggleRelatedSkill(skillId: string) {
    setForm((prev) => {
      const exists = prev.relatedSkillIds.includes(skillId)
      return {
        ...prev,
        relatedSkillIds: exists
          ? prev.relatedSkillIds.filter((s) => s !== skillId)
          : [...prev.relatedSkillIds, skillId],
      }
    })
  }

  async function save(targetStatus: ContentStatus) {
    if (isBusy) return
    if (!form.title.trim()) {
      setErrorMessage('Lab title is required.')
      return
    }
    if (!form.objective.trim()) {
      setErrorMessage('Lab objective is required.')
      return
    }

    const cleanSlug = slugify(form.slug || form.title) || `lab-${Date.now()}`
    const payload: Omit<AdminLab, 'id' | 'updatedAt'> = {
      title: form.title.trim(),
      slug: cleanSlug,
      category: form.category,
      objective: form.objective.trim(),
      environment: form.environment.trim(),
      operatingSystems: form.operatingSystemsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      tools: form.toolsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      difficulty: form.difficulty,
      diagramNotes: form.diagramNotes.trim(),
      diagramImage: form.diagramImage,
      procedure: form.procedureText
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean),
      configSnippet: form.configSnippet,
      screenshots: form.screenshots,
      testingAndResults: form.testingAndResults.trim(),
      troubleshootingNotes: form.troubleshootingNotes.trim(),
      lessonsLearned: form.lessonsLearnedText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      relatedSkillIds: form.relatedSkillIds,
      visibility: form.visibility,
      status: targetStatus,
    }

    setErrorMessage('')
    setSavedNotice('')
    setSubmittingAction(targetStatus === 'Published' ? 'publish' : 'draft')

    try {
      if (existing) {
        await updateLab(existing.id, payload)
        setForm((prev) => ({ ...prev, slug: cleanSlug, status: targetStatus }))
        toast.success(
          targetStatus === 'Published' ? 'Lab updated & published' : 'Lab updated',
          `“${payload.title}” was saved.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          setSavedNotice(
            targetStatus === 'Published' ? 'Lab published and updated.' : 'Draft saved.',
          )
        }
      } else {
        const created = await createLab(payload)
        setForm((prev) => ({ ...prev, slug: cleanSlug, status: targetStatus }))
        toast.success(
          targetStatus === 'Published' ? 'Lab created & published' : 'Lab draft created',
          `“${payload.title}” was saved.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          navigate(`/admin/labs/${created.id}/edit`, { replace: true })
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save lab.'
      setErrorMessage(msg)
      toast.error('Could not save lab', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  async function handleDelete() {
    if (!existing || isBusy) return
    setSubmittingAction('delete')
    try {
      await deleteLab(existing.id)
      toast.success('Lab deleted', `“${existing.title}” was removed.`)
      if (modalMode) {
        onSuccess?.()
      } else {
        navigate('/admin/labs')
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete lab.'
      setErrorMessage(msg)
      toast.error('Could not delete lab', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  return (
    <div className="admin-stack">
      {!modalMode && (
        <div className="admin-editor-topbar">
          <div className="admin-editor-crumb">
            <Link className="admin-inline-link" to="/admin/labs">
              ← Labs & Case Studies
            </Link>
            <span aria-hidden="true">/</span>
            <strong>{isEditing ? form.title || 'Edit Lab' : 'Add Lab'}</strong>
          </div>

          <div className="admin-header-btns">
            <AdminSubmitButton
              disabled={isBusy}
              idleLabel="Save Draft"
              isSubmitting={submittingAction === 'draft'}
              loadingLabel="Saving..."
              onClick={() => void save('Draft')}
              variant="outline"
            />
            <AdminSubmitButton
              disabled={isBusy}
              idleLabel={isEditing ? 'Update & Publish' : 'Publish'}
              isSubmitting={submittingAction === 'publish'}
              loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
              onClick={() => void save('Published')}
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
            <p className="admin-eyebrow">Lab Documentation</p>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Title</span>
                <input
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. VLAN & Routing Lab"
                  required
                  type="text"
                  value={form.title}
                />
              </label>

              <label className="admin-field">
                <span>Slug</span>
                <input
                  onChange={(e) => {
                    setSlugTouched(true)
                    setForm({ ...form, slug: slugify(e.target.value) })
                  }}
                  placeholder="e.g. vlan-routing-lab"
                  type="text"
                  value={form.slug}
                />
              </label>
            </div>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Category</span>
                <select
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as LabCategory })
                  }
                  value={form.category}
                >
                  {LAB_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="admin-field">
                <span>Difficulty (Optional)</span>
                <select
                  onChange={(e) =>
                    setForm({
                      ...form,
                      difficulty: e.target.value as LabDifficulty,
                    })
                  }
                  value={form.difficulty}
                >
                  <option value="">Not specified</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </label>
            </div>

            <label className="admin-field">
              <span>Objective</span>
              <textarea
                onChange={(e) => setForm({ ...form, objective: e.target.value })}
                placeholder="What technical goal or concept does this lab test?"
                rows={3}
                value={form.objective}
              />
            </label>

            <label className="admin-field">
              <span>Environment (VMs / Topology Context)</span>
              <input
                onChange={(e) =>
                  setForm({ ...form, environment: e.target.value })
                }
                placeholder="e.g. 2 local Ubuntu VMs on an isolated VirtualBox internal network"
                type="text"
                value={form.environment}
              />
            </label>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Operating Systems (comma-separated)</span>
                <input
                  onChange={(e) =>
                    setForm({ ...form, operatingSystemsText: e.target.value })
                  }
                  placeholder="Ubuntu Server, Windows 11, Cisco IOS"
                  type="text"
                  value={form.operatingSystemsText}
                />
              </label>

              <label className="admin-field">
                <span>Tools (comma-separated)</span>
                <input
                  onChange={(e) => setForm({ ...form, toolsText: e.target.value })}
                  placeholder="Packet Tracer, VirtualBox, journalctl, PowerShell"
                  type="text"
                  value={form.toolsText}
                />
              </label>
            </div>

            <div className="admin-field">
              <span>Topology / Architecture Diagram</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, diagramNotes: e.target.value })
                }
                placeholder={'Router: R1 Subinterfaces\nSwitch: SW1 Trunk & Access\nVLANs: VLAN 10, VLAN 20, VLAN 30'}
                rows={3}
                value={form.diagramNotes}
              />
              <input
                accept="image/*"
                aria-label="Upload topology or architecture diagram"
                className="admin-file-input"
                onChange={handleDiagramUpload}
                type="file"
              />
              {form.diagramImage && (
                <div className="admin-upload-preview">
                  <img alt="Topology diagram preview" src={form.diagramImage} />
                </div>
              )}
            </div>

            <label className="admin-field">
              <span>Procedure / Steps (one per line)</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, procedureText: e.target.value })
                }
                placeholder={'Plan subnet table\nCreate VLANs on switch\nConfigure 802.1Q trunk'}
                rows={5}
                value={form.procedureText}
              />
            </label>

            <label className="admin-field">
              <span>Configuration Snippets</span>
              <textarea
                className="admin-code-textarea"
                onChange={(e) =>
                  setForm({ ...form, configSnippet: e.target.value })
                }
                placeholder="Paste commands, config blocks, or terminal snippets"
                rows={6}
                value={form.configSnippet}
              />
            </label>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Testing and Results</span>
                <textarea
                  onChange={(e) =>
                    setForm({ ...form, testingAndResults: e.target.value })
                  }
                  placeholder="Verification commands run and observed outcomes"
                  rows={4}
                  value={form.testingAndResults}
                />
              </label>

              <label className="admin-field">
                <span>Troubleshooting Notes</span>
                <textarea
                  onChange={(e) =>
                    setForm({ ...form, troubleshootingNotes: e.target.value })
                  }
                  placeholder="What went wrong and how you diagnosed/fixed it"
                  rows={4}
                  value={form.troubleshootingNotes}
                />
              </label>
            </div>

            <label className="admin-field">
              <span>Lessons Learned (one per line)</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, lessonsLearnedText: e.target.value })
                }
                placeholder="Key technical takeaways from completing this lab"
                rows={3}
                value={form.lessonsLearnedText}
              />
            </label>

            <div className="admin-field">
              <span>Screenshots / Evidence</span>
              <input
                accept="image/*"
                aria-label="Upload lab screenshots or evidence"
                className="admin-file-input"
                multiple
                onChange={handleScreenshotsUpload}
                type="file"
              />
              {form.screenshots.length > 0 && (
                <div className="admin-gallery-strip">
                  {form.screenshots.map((src, index) => (
                    <div className="admin-gallery-thumb" key={`${src}-${index}`}>
                      <img alt={`Evidence ${index + 1}`} src={src} />
                      <button
                        className="admin-inline-btn admin-inline-btn--danger"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            screenshots: prev.screenshots.filter((_, i) => i !== index),
                          }))
                        }
                        type="button"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="admin-editor-sidebar">
          <div className="admin-card admin-panel admin-form">
            <p className="admin-eyebrow">Visibility & Skills</p>

            <label className="admin-field">
              <span>Publish Status</span>
              <select
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ContentStatus })
                }
                value={form.status}
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
                <option value="Archived">Archived</option>
              </select>
            </label>

            <label className="admin-field">
              <span>Visibility</span>
              <select
                onChange={(e) =>
                  setForm({
                    ...form,
                    visibility: e.target.value as ProjectVisibility,
                  })
                }
                value={form.visibility}
              >
                <option value="Public">Public</option>
                <option value="Unlisted">Unlisted</option>
                <option value="Private">Private</option>
              </select>
            </label>

            <div className="admin-field">
              <span>Related Skills</span>
              <div className="admin-checklist">
                {state.skills.map((skill) => (
                  <label className="admin-checkbox-row" key={skill.id}>
                    <input
                      checked={form.relatedSkillIds.includes(skill.id)}
                      onChange={() => toggleRelatedSkill(skill.id)}
                      type="checkbox"
                    />
                    <span>{skill.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {isEditing && (
              <div className="admin-danger-zone">
                {!confirmDeleteOpen ? (
                  <button
                    className="admin-inline-btn admin-inline-btn--danger"
                    disabled={isBusy}
                    onClick={() => setConfirmDeleteOpen(true)}
                    type="button"
                  >
                    Delete Lab
                  </button>
                ) : (
                  <div className="admin-danger-confirm">
                    <p>Remove this lab?</p>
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
            idleLabel="Save Draft"
            isSubmitting={submittingAction === 'draft'}
            loadingLabel="Saving..."
            onClick={() => void save('Draft')}
            variant="outline"
          />
          <AdminSubmitButton
            disabled={isBusy}
            idleLabel={isEditing ? 'Save Changes' : 'Publish Lab'}
            isSubmitting={submittingAction === 'publish'}
            loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
            onClick={() => void save('Published')}
          />
        </div>
      )}
    </div>
  )
}
