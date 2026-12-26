'use client'

import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AdminModalEditorProps } from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  useAdminStore,
  type AdminProject,
  type ContentStatus,
  type ProjectDetailContent,
  type ProjectVisibility,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { projects as initialProjects } from '@/data/projects'
import { detectMediaFileType } from '@/lib/media-upload'

type EditorTab =
  | 'Basics & Media'
  | 'Overview & Story'
  | 'Stack & Architecture'
  | 'Features'
  | 'Challenges & Lessons'

const EDITOR_TABS: EditorTab[] = [
  'Basics & Media',
  'Overview & Story',
  'Stack & Architecture',
  'Features',
  'Challenges & Lessons',
]

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function parseLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

function parseCommaList(text: string): string[] {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function parseArchitectureNotes(
  notes: string,
): Array<{ label: string; nodesText: string }> {
  return parseLines(notes).map((line) => {
    const colonIdx = line.indexOf(':')
    if (colonIdx !== -1) {
      return {
        label: line.slice(0, colonIdx).trim(),
        nodesText: line.slice(colonIdx + 1).trim(),
      }
    }
    return { label: 'Architecture', nodesText: line }
  })
}

type StackGroupForm = { group: string; itemsText: string }
type ArchitectureLayerForm = { label: string; nodesText: string }
type FeatureForm = {
  title: string
  description: string
  image: string
  imageAlt: string
}
type ChallengeForm = { challenge: string; solution: string }

type EditorForm = {
  title: string
  slug: string
  categoryLabel: string
  shortDescription: string
  overviewWhat: string
  overviewWhy: string
  overviewWho: string
  problem: string
  solution: string
  role: string
  responsibilitiesText: string
  technologiesText: string
  stackGroups: StackGroupForm[]
  coverImage: string
  gallery: string[]
  demoUrl: string
  repoUrl: string
  architectureSummary: string
  architectureLayers: ArchitectureLayerForm[]
  architectureImage: string
  features: FeatureForm[]
  challenges: ChallengeForm[]
  lessonsText: string
  status: ContentStatus
  featured: boolean
  category: AdminProject['category']
  displayOrder: number
  visibility: ProjectVisibility
}

function projectToForm(project: AdminProject): EditorForm {
  const dc = project.detailContent || {}
  const fallback = initialProjects.find(
    (p) => p.id === project.slug || p.id === project.id,
  )

  const descriptionParts = (project.fullDescription || '')
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean)

  const fallbackResponsibilities =
    project.responsibilities.length > 0
      ? project.responsibilities
      : fallback?.role.contributions || []

  const technologiesList =
    Array.isArray(dc.technologies) && dc.technologies.length > 0
      ? dc.technologies
      : project.technologies.length > 0
        ? project.technologies
        : fallback?.techStack || []

  const stackGroups: StackGroupForm[] = Array.isArray(dc.stackGroups)
    ? dc.stackGroups.map((g) => ({
        group: g.group || '',
        itemsText: Array.isArray(g.items) ? g.items.join(', ') : '',
      }))
    : fallback?.stackGroups
      ? fallback.stackGroups.map((g) => ({
          group: g.group,
          itemsText: g.items.join(', '),
        }))
      : technologiesList.length > 0
        ? [{ group: project.category, itemsText: technologiesList.join(', ') }]
        : []

  const architectureLayers: ArchitectureLayerForm[] = Array.isArray(
    dc.architectureLayers,
  )
    ? dc.architectureLayers.map((l) => ({
        label: l.label || '',
        nodesText: Array.isArray(l.nodes) ? l.nodes.join(', ') : '',
      }))
    : project.architectureNotes
      ? parseArchitectureNotes(project.architectureNotes)
      : fallback?.architecture?.layers
        ? fallback.architecture.layers.map((l) => ({
            label: l.label,
            nodesText: l.nodes.join(', '),
          }))
        : []

  const features: FeatureForm[] = Array.isArray(dc.features)
    ? dc.features.map((f) => ({
        title: f.title || '',
        description: f.description || '',
        image: f.image || '',
        imageAlt: f.imageAlt || '',
      }))
    : project.gallery.length > 0
      ? project.gallery.map((url, idx) => ({
          title: `Feature ${idx + 1}`,
          description: '',
          image: url,
          imageAlt: `${project.title} screenshot ${idx + 1}`,
        }))
      : fallback?.features
        ? fallback.features.map((f) => ({
            title: f.title,
            description: f.description,
            image: f.image,
            imageAlt: f.imageAlt,
          }))
        : []

  const challenges: ChallengeForm[] = Array.isArray(dc.challenges)
    ? dc.challenges.map((c) => ({
        challenge: c.challenge || '',
        solution: c.solution || '',
      }))
    : fallback?.challenges
      ? fallback.challenges.map((c) => ({
          challenge: c.challenge,
          solution: c.solution,
        }))
      : []

  const parsedLegacyLessons = (project.challengesAndLessons || '')
    .split(/\r?\n/)
    .map((line) => line.replace(/^Lesson:\s*/i, '').trim())
    .filter((line) => line && !/^Challenge:|^Solution:/i.test(line))

  const lessons = Array.isArray(dc.lessons)
    ? dc.lessons
    : parsedLegacyLessons.length > 0
      ? parsedLegacyLessons
      : fallback?.lessons || []

  return {
    title: project.title,
    slug: project.slug,
    categoryLabel:
      dc.categoryLabel !== undefined
        ? dc.categoryLabel
        : fallback?.category || `${project.category} Project`,
    shortDescription: project.shortDescription,
    overviewWhat:
      dc.overviewWhat !== undefined
        ? dc.overviewWhat
        : descriptionParts[0] || fallback?.overview.what || '',
    overviewWhy:
      dc.overviewWhy !== undefined
        ? dc.overviewWhy
        : descriptionParts[1] || fallback?.overview.why || '',
    overviewWho:
      dc.overviewWho !== undefined
        ? dc.overviewWho
        : fallback?.overview.who || '',
    problem: project.problem || fallback?.problem || '',
    solution: project.solution || fallback?.solution || '',
    role: project.role || fallback?.role.title || '',
    responsibilitiesText: fallbackResponsibilities.join('\n'),
    technologiesText: technologiesList.join(', '),
    stackGroups,
    coverImage: project.coverImage,
    gallery: project.gallery,
    demoUrl: project.demoUrl,
    repoUrl: project.repoUrl,
    architectureSummary:
      dc.architectureSummary !== undefined
        ? dc.architectureSummary
        : fallback?.architecture?.summary || '',
    architectureLayers,
    architectureImage: project.architectureImage,
    features,
    challenges,
    lessonsText: lessons.join('\n'),
    status: project.status,
    featured: project.featured,
    category: project.category,
    displayOrder: project.displayOrder,
    visibility: project.visibility,
  }
}

export default function AdminProjectEditorPage({
  modalMode = false,
  recordId,
  onSuccess,
  onCancel,
  onSubmittingChange,
}: AdminModalEditorProps = {}) {
  const params = useParams()
  const id = modalMode ? recordId ?? undefined : params.id
  const navigate = useNavigate()
  const { state, createProject, updateProject, deleteProject, createMediaAsset } =
    useAdminStore()
  const toast = useAdminToast()

  const existing = id ? state.projects.find((p) => p.id === id) : undefined
  const isEditing = Boolean(existing)

  const [activeTab, setActiveTab] = useState<EditorTab>('Basics & Media')
  const [form, setForm] = useState<EditorForm>(() =>
    existing
      ? projectToForm(existing)
      : {
          title: '',
          slug: '',
          categoryLabel: 'Web Applications',
          shortDescription: '',
          overviewWhat: '',
          overviewWhy: '',
          overviewWho: '',
          problem: '',
          solution: '',
          role: '',
          responsibilitiesText: '',
          technologiesText: '',
          stackGroups: [],
          coverImage: '/art/project-one.svg',
          gallery: [],
          demoUrl: '',
          repoUrl: '',
          architectureSummary: '',
          architectureLayers: [],
          architectureImage: '',
          features: [],
          challenges: [],
          lessonsText: '',
          status: 'Draft',
          featured: false,
          category: 'Web',
          displayOrder: state.projects.length + 1,
          visibility: 'Public',
        },
  )

  const [slugTouched, setSlugTouched] = useState(isEditing)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [savedNotice, setSavedNotice] = useState('')
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [submittingAction, setSubmittingAction] = useState<
    null | 'draft' | 'publish' | 'delete'
  >(null)

  const isBusy = submittingAction !== null || uploadingMedia

  useEffect(() => {
    onSubmittingChange?.(isBusy)
  }, [isBusy, onSubmittingChange])

  function clearNotices() {
    setErrorMessage('')
    setSavedNotice('')
  }

  function handleTitleChange(value: string) {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }))
    clearNotices()
  }

  async function uploadProjectAsset(file: File, dimensions: string) {
    return createMediaAsset(
      {
        fileName: file.name,
        url: '',
        folder: 'Projects',
        fileType: detectMediaFileType(file),
        sizeBytes: file.size,
        dimensions,
      },
      file,
    )
  }

  async function handleCoverUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    clearNotices()
    setUploadingMedia(true)
    try {
      const uploaded = await uploadProjectAsset(file, 'Project Cover')
      setForm((prev) => ({ ...prev, coverImage: uploaded.url }))
      toast.success('Cover image uploaded', 'Saved to Vercel Blob media storage.')
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Cover image upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function handleArchitectureUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    clearNotices()
    setUploadingMedia(true)
    try {
      const uploaded = await uploadProjectAsset(file, 'Architecture Diagram')
      setForm((prev) => ({ ...prev, architectureImage: uploaded.url }))
      toast.success(
        'Architecture diagram uploaded',
        'Saved to Vercel Blob media storage.',
      )
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Architecture diagram upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function handleFeatureImageUpload(
    index: number,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    clearNotices()
    setUploadingMedia(true)
    try {
      const uploaded = await uploadProjectAsset(file, 'Project Feature')
      setForm((prev) => ({
        ...prev,
        features: prev.features.map((item, i) =>
          i === index
            ? {
                ...item,
                image: uploaded.url,
                imageAlt: item.imageAlt || item.title || file.name,
              }
            : item,
        ),
      }))
      toast.success(
        'Feature image uploaded',
        'Saved to Vercel Blob media storage.',
      )
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Feature image upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function handleGalleryUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return

    clearNotices()
    setUploadingMedia(true)
    try {
      const uploadedUrls: string[] = []
      for (const file of files) {
        const uploaded = await uploadProjectAsset(file, 'Project Gallery')
        uploadedUrls.push(uploaded.url)
      }
      setForm((prev) => ({
        ...prev,
        gallery: [...prev.gallery, ...uploadedUrls],
      }))
      toast.success(
        `Uploaded ${uploadedUrls.length} screenshot${uploadedUrls.length > 1 ? 's' : ''}`,
        'Saved to Vercel Blob media storage.',
      )
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Gallery image upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function saveProject(targetStatus: ContentStatus) {
    if (isBusy) return

    if (!form.title.trim()) {
      setActiveTab('Basics & Media')
      setErrorMessage('Project title is required before saving.')
      return
    }
    if (!form.shortDescription.trim()) {
      setActiveTab('Basics & Media')
      setErrorMessage('Short description is required before saving.')
      return
    }

    const cleanSlug = slugify(form.slug || form.title) || `project-${Date.now()}`
    const technologies = parseCommaList(form.technologiesText)
    const responsibilities = parseLines(form.responsibilitiesText)

    const stackGroups = form.stackGroups
      .map((g) => ({
        group: g.group.trim(),
        items: parseCommaList(g.itemsText),
      }))
      .filter((g) => g.group || g.items.length > 0)

    const architectureLayers = form.architectureLayers
      .map((l) => ({
        label: l.label.trim(),
        nodes: parseCommaList(l.nodesText),
      }))
      .filter((l) => l.label || l.nodes.length > 0)

    const features = form.features
      .map((f) => ({
        title: f.title.trim(),
        description: f.description.trim(),
        image: f.image.trim(),
        imageAlt: f.imageAlt.trim() || f.title.trim(),
      }))
      .filter((f) => f.title || f.description || f.image)

    const challenges = form.challenges
      .map((c) => ({
        challenge: c.challenge.trim(),
        solution: c.solution.trim(),
      }))
      .filter((c) => c.challenge || c.solution)

    const lessons = parseLines(form.lessonsText)

    const overviewWhat = form.overviewWhat.trim()
    const overviewWhy = form.overviewWhy.trim()
    const overviewWho = form.overviewWho.trim()

    const detailContent: ProjectDetailContent = {
      categoryLabel: form.categoryLabel.trim(),
      overviewWhat,
      overviewWhy,
      overviewWho,
      technologies,
      stackGroups,
      architectureSummary: form.architectureSummary.trim(),
      architectureLayers,
      features,
      challenges,
      lessons,
    }

    const fullDescription = [overviewWhat, overviewWhy, overviewWho]
      .filter(Boolean)
      .join('\n\n')

    const architectureNotes = architectureLayers
      .map((l) => (l.label ? `${l.label}: ${l.nodes.join(', ')}` : l.nodes.join(', ')))
      .join('\n')

    const challengesSummary = challenges
      .map((c) => (c.solution ? `${c.challenge}: ${c.solution}` : c.challenge))
      .join('\n')

    const featureImages = features.map((f) => f.image).filter(Boolean)
    const gallery = featureImages.length > 0 ? featureImages : form.gallery

    const payload: Omit<AdminProject, 'id' | 'updatedAt'> = {
      title: form.title.trim(),
      slug: cleanSlug,
      shortDescription: form.shortDescription.trim(),
      fullDescription,
      problem: form.problem.trim(),
      solution: form.solution.trim(),
      role: form.role.trim(),
      responsibilities,
      technologies,
      coverImage: form.coverImage.trim() || '/art/project-one.svg',
      gallery,
      demoUrl: form.demoUrl.trim(),
      repoUrl: form.repoUrl.trim(),
      challengesAndLessons: challengesSummary,
      architectureNotes,
      architectureImage: form.architectureImage.trim(),
      detailContent,
      status: targetStatus,
      featured: form.featured,
      category: form.category,
      displayOrder: Number(form.displayOrder) || 1,
      visibility: form.visibility,
    }

    clearNotices()
    setSubmittingAction(targetStatus === 'Published' ? 'publish' : 'draft')

    try {
      if (existing) {
        await updateProject(existing.id, payload)
        setForm((prev) => ({
          ...prev,
          slug: cleanSlug,
          gallery,
          status: targetStatus,
        }))
        toast.success(
          targetStatus === 'Published'
            ? 'Project updated & published'
            : 'Project updated',
          `“${payload.title}” was saved to the database.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          setSavedNotice(
            targetStatus === 'Published'
              ? 'Project published and updated.'
              : 'Draft changes saved.',
          )
        }
      } else {
        const created = await createProject(payload)
        setForm((prev) => ({
          ...prev,
          slug: cleanSlug,
          gallery,
          status: targetStatus,
        }))
        toast.success(
          targetStatus === 'Published'
            ? 'Project created & published'
            : 'Project draft created',
          `“${payload.title}” was saved to the database.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          navigate(`/admin/projects/${created.id}/edit`, { replace: true })
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to save project.'
      setErrorMessage(msg)
      toast.error('Could not save project', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  async function handleDelete() {
    if (!existing || isBusy) return
    setSubmittingAction('delete')
    try {
      await deleteProject(existing.id)
      toast.success('Project deleted', `“${existing.title}” was removed.`)
      if (modalMode) {
        onSuccess?.()
      } else {
        navigate('/admin/projects')
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to delete project.'
      setErrorMessage(msg)
      toast.error('Could not delete project', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  const parsedTech = parseCommaList(form.technologiesText)
  const parsedResponsibilities = parseLines(form.responsibilitiesText)
  const parsedLessons = parseLines(form.lessonsText)

  return (
    <div className="admin-stack">
      {!modalMode && (
        <div className="admin-editor-topbar">
          <div className="admin-editor-crumb">
            <Link className="admin-inline-link" to="/admin/projects">
              ← Projects
            </Link>
            <span aria-hidden="true">/</span>
            <strong>
              {isEditing ? form.title || 'Edit Project' : 'Add Project'}
            </strong>
          </div>

          <div className="admin-header-btns">
            <button
              className="admin-btn admin-btn--outline"
              disabled={isBusy}
              onClick={() => setPreviewOpen((open) => !open)}
              type="button"
            >
              {previewOpen ? 'Close Preview' : 'Preview'}
            </button>
            <AdminSubmitButton
              disabled={isBusy}
              idleLabel="Save Draft"
              isSubmitting={submittingAction === 'draft'}
              loadingLabel="Saving..."
              onClick={() => void saveProject('Draft')}
              variant="outline"
            />
            <AdminSubmitButton
              disabled={isBusy}
              idleLabel={isEditing ? 'Update & Publish' : 'Publish'}
              isSubmitting={submittingAction === 'publish'}
              loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
              onClick={() => void saveProject('Published')}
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

      {previewOpen && (
        <section
          aria-label="Public project preview"
          className="admin-card admin-panel admin-preview-panel"
        >
          <div className="admin-panel-header">
            <div>
              <p className="admin-eyebrow">
                {form.categoryLabel || `${form.category} Project`}
              </p>
              <h2 className="admin-panel-title">
                {form.title || 'Untitled Project'}
              </h2>
            </div>
            <span className="admin-mono-meta">
              /projects/{form.slug || 'slug'}
            </span>
          </div>

          <p className="admin-section-desc">
            {form.shortDescription || 'Short description will appear here.'}
          </p>

          <div className="admin-preview-cover">
            <img
              alt={`${form.title || 'Project'} cover preview`}
              src={form.coverImage || '/art/project-one.svg'}
            />
          </div>

          <div className="admin-preview-grid">
            <div>
              <span className="admin-eyebrow">Overview (What)</span>
              <p>{form.overviewWhat || 'Not added yet.'}</p>
            </div>
            <div>
              <span className="admin-eyebrow">Problem</span>
              <p>{form.problem || 'Not added yet.'}</p>
            </div>
            <div>
              <span className="admin-eyebrow">Solution</span>
              <p>{form.solution || 'Not added yet.'}</p>
            </div>
            <div>
              <span className="admin-eyebrow">
                My Role · {form.role || '—'}
              </span>
              {parsedResponsibilities.length > 0 ? (
                <ul className="admin-preview-list">
                  {parsedResponsibilities.map((item, idx) => (
                    <li key={`${item}-${idx}`}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p>No responsibilities listed yet.</p>
              )}
            </div>
            <div>
              <span className="admin-eyebrow">Tech Stack</span>
              <div className="admin-preview-tags">
                {parsedTech.length > 0 ? (
                  parsedTech.map((tag, idx) => (
                    <span
                      className="admin-status admin-status--published"
                      key={`${tag}-${idx}`}
                    >
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="admin-mono-meta">No tags yet</span>
                )}
              </div>
            </div>
            <div>
              <span className="admin-eyebrow">
                Sections Configured
              </span>
              <p className="admin-mono-meta">
                {form.stackGroups.length} stack groups ·{' '}
                {form.architectureLayers.length} arch layers ·{' '}
                {form.features.length} features · {form.challenges.length}{' '}
                challenges · {parsedLessons.length} lessons
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="admin-editor-grid">
        <div className="admin-editor-main admin-stack">
          <div
            aria-label="Project editor sections"
            className="admin-filter-row"
            role="tablist"
          >
            {EDITOR_TABS.map((tab) => (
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

          <div className="admin-card admin-panel admin-form">
            {activeTab === 'Basics & Media' && (
              <>
                <p className="admin-eyebrow">Basics & Media</p>

                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span>Project Title</span>
                    <input
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder="e.g. Ensemble"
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
                        setForm((prev) => ({
                          ...prev,
                          slug: slugify(e.target.value),
                        }))
                        clearNotices()
                      }}
                      placeholder="e.g. ensemble"
                      type="text"
                      value={form.slug}
                    />
                  </label>
                </div>

                <label className="admin-field">
                  <span>Category Subtitle (shown above detail title)</span>
                  <input
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        categoryLabel: e.target.value,
                      }))
                      clearNotices()
                    }}
                    placeholder="e.g. Web Applications · Capstone"
                    type="text"
                    value={form.categoryLabel}
                  />
                </label>

                <label className="admin-field">
                  <span>Short Description (hero subtitle & card summary)</span>
                  <input
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        shortDescription: e.target.value,
                      }))
                      clearNotices()
                    }}
                    placeholder="One-sentence summary shown on project cards"
                    type="text"
                    value={form.shortDescription}
                  />
                </label>

                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span>Live Demo URL</span>
                    <input
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          demoUrl: e.target.value,
                        }))
                        clearNotices()
                      }}
                      placeholder="https://demo.example.com"
                      type="url"
                      value={form.demoUrl}
                    />
                  </label>

                  <label className="admin-field">
                    <span>Repository URL</span>
                    <input
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          repoUrl: e.target.value,
                        }))
                        clearNotices()
                      }}
                      placeholder="https://github.com/your-username/project"
                      type="url"
                      value={form.repoUrl}
                    />
                  </label>
                </div>

                <div className="admin-field">
                  <span>Project Cover Image</span>
                  <input
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        coverImage: e.target.value,
                      }))
                      clearNotices()
                    }}
                    placeholder="/art/project-one.svg"
                    type="text"
                    value={form.coverImage}
                  />
                  <input
                    accept="image/*"
                    aria-label="Upload project cover image"
                    className="admin-file-input"
                    disabled={uploadingMedia}
                    onChange={handleCoverUpload}
                    type="file"
                  />
                  <select
                    aria-label="Choose cover image from Media Library"
                    className="admin-input"
                    onChange={(e) => {
                      if (e.target.value) {
                        setForm((prev) => ({
                          ...prev,
                          coverImage: e.target.value,
                        }))
                        clearNotices()
                      }
                    }}
                    value=""
                  >
                    <option value="">Choose from Media Library...</option>
                    {state.media.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.fileName} ({m.folder})
                      </option>
                    ))}
                  </select>
                  {form.coverImage && (
                    <div className="admin-upload-preview">
                      <img alt="Cover preview" src={form.coverImage} />
                    </div>
                  )}
                </div>

                <div className="admin-field">
                  <span>Additional Gallery Screenshots (fallback if Features tab is empty)</span>
                  <input
                    accept="image/*"
                    aria-label="Upload project gallery screenshots"
                    className="admin-file-input"
                    disabled={uploadingMedia}
                    multiple
                    onChange={handleGalleryUpload}
                    type="file"
                  />
                  {form.gallery.length > 0 && (
                    <div className="admin-gallery-strip">
                      {form.gallery.map((src, index) => (
                        <div
                          className="admin-gallery-thumb"
                          key={`${src}-${index}`}
                        >
                          <img alt={`Screenshot ${index + 1}`} src={src} />
                          <button
                            aria-label={`Remove screenshot ${index + 1}`}
                            className="admin-inline-btn admin-inline-btn--danger"
                            onClick={() => {
                              setForm((prev) => ({
                                ...prev,
                                gallery: prev.gallery.filter(
                                  (_, i) => i !== index,
                                ),
                              }))
                              clearNotices()
                            }}
                            type="button"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {activeTab === 'Overview & Story' && (
              <>
                <p className="admin-eyebrow">Project Overview (3 Cards)</p>

                <label className="admin-field">
                  <span>01 · What is the project?</span>
                  <textarea
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        overviewWhat: e.target.value,
                      }))
                      clearNotices()
                    }}
                    placeholder="What the project is and what it enables..."
                    rows={3}
                    value={form.overviewWhat}
                  />
                </label>

                <label className="admin-field">
                  <span>02 · Why was it created?</span>
                  <textarea
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        overviewWhy: e.target.value,
                      }))
                      clearNotices()
                    }}
                    placeholder="Why this project matters and what gap it fills..."
                    rows={3}
                    value={form.overviewWhy}
                  />
                </label>

                <label className="admin-field">
                  <span>03 · Who is it for?</span>
                  <textarea
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        overviewWho: e.target.value,
                      }))
                      clearNotices()
                    }}
                    placeholder="Target users, teams, or audiences..."
                    rows={2}
                    value={form.overviewWho}
                  />
                </label>

                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span>The Problem</span>
                    <textarea
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          problem: e.target.value,
                        }))
                        clearNotices()
                      }}
                      placeholder="What problem were you trying to solve?"
                      rows={4}
                      value={form.problem}
                    />
                  </label>

                  <label className="admin-field">
                    <span>The Solution</span>
                    <textarea
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          solution: e.target.value,
                        }))
                        clearNotices()
                      }}
                      placeholder="How does the project address the problem?"
                      rows={4}
                      value={form.solution}
                    />
                  </label>
                </div>

                <label className="admin-field">
                  <span>My Role (heading)</span>
                  <input
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, role: e.target.value }))
                      clearNotices()
                    }}
                    placeholder="e.g. Project Manager · Backend Developer"
                    type="text"
                    value={form.role}
                  />
                </label>

                <label className="admin-field">
                  <span>Key Contributions / Responsibilities (one per line)</span>
                  <textarea
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        responsibilitiesText: e.target.value,
                      }))
                      clearNotices()
                    }}
                    placeholder={
                      'Authentication\nChat system\nRAG chatbot\nPayment integration'
                    }
                    rows={5}
                    value={form.responsibilitiesText}
                  />
                </label>
              </>
            )}

            {activeTab === 'Stack & Architecture' && (
              <>
                <p className="admin-eyebrow">Technology Stack</p>

                <label className="admin-field">
                  <span>Project Card Stack Tags (comma-separated)</span>
                  <input
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        technologiesText: e.target.value,
                      }))
                      clearNotices()
                    }}
                    placeholder="Node.js, React, PostgreSQL, WebSockets, RAG"
                    type="text"
                    value={form.technologiesText}
                  />
                </label>

                <div className="admin-panel-header">
                  <div>
                    <p className="admin-eyebrow">Stack Groups</p>
                    <p className="admin-section-desc">
                      Grouped cards shown in the Technology stack section.
                    </p>
                  </div>
                  <button
                    className="admin-btn admin-btn--outline"
                    onClick={() => {
                      setForm((prev) => ({
                        ...prev,
                        stackGroups: [
                          ...prev.stackGroups,
                          { group: '', itemsText: '' },
                        ],
                      }))
                      clearNotices()
                    }}
                    type="button"
                  >
                    + Add Stack Group
                  </button>
                </div>

                {form.stackGroups.map((group, index) => (
                  <div className="admin-repeater-card" key={`stack-${index}`}>
                    <div className="admin-form-grid">
                      <label className="admin-field">
                        <span>Group Name</span>
                        <input
                          onChange={(e) => {
                            const next = form.stackGroups.map((g, i) =>
                              i === index ? { ...g, group: e.target.value } : g,
                            )
                            setForm((prev) => ({ ...prev, stackGroups: next }))
                            clearNotices()
                          }}
                          placeholder="e.g. Backend, Frontend, Data"
                          type="text"
                          value={group.group}
                        />
                      </label>
                      <label className="admin-field">
                        <span>Items (comma-separated)</span>
                        <input
                          onChange={(e) => {
                            const next = form.stackGroups.map((g, i) =>
                              i === index
                                ? { ...g, itemsText: e.target.value }
                                : g,
                            )
                            setForm((prev) => ({ ...prev, stackGroups: next }))
                            clearNotices()
                          }}
                          placeholder="e.g. Node.js, Express, REST APIs"
                          type="text"
                          value={group.itemsText}
                        />
                      </label>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        className="admin-chip admin-chip--danger"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            stackGroups: prev.stackGroups.filter(
                              (_, i) => i !== index,
                            ),
                          }))
                          clearNotices()
                        }}
                        type="button"
                      >
                        Remove Group
                      </button>
                    </div>
                  </div>
                ))}

                <hr />

                <p className="admin-eyebrow">System Architecture</p>

                <label className="admin-field">
                  <span>Architecture Summary</span>
                  <textarea
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        architectureSummary: e.target.value,
                      }))
                      clearNotices()
                    }}
                    placeholder="High-level summary of how layers connect..."
                    rows={3}
                    value={form.architectureSummary}
                  />
                </label>

                <div className="admin-field">
                  <span>Architecture Diagram Image (optional)</span>
                  <input
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        architectureImage: e.target.value,
                      }))
                      clearNotices()
                    }}
                    placeholder="https://... or /api/media/..."
                    type="text"
                    value={form.architectureImage}
                  />
                  <input
                    accept="image/*"
                    aria-label="Upload architecture diagram image"
                    className="admin-file-input"
                    disabled={uploadingMedia}
                    onChange={handleArchitectureUpload}
                    type="file"
                  />
                  <select
                    aria-label="Choose architecture image from Media Library"
                    className="admin-input"
                    onChange={(e) => {
                      if (e.target.value) {
                        setForm((prev) => ({
                          ...prev,
                          architectureImage: e.target.value,
                        }))
                        clearNotices()
                      }
                    }}
                    value=""
                  >
                    <option value="">Choose from Media Library...</option>
                    {state.media.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.fileName} ({m.folder})
                      </option>
                    ))}
                  </select>
                  {form.architectureImage && (
                    <div className="admin-upload-preview">
                      <img
                        alt="Architecture preview"
                        src={form.architectureImage}
                      />
                    </div>
                  )}
                </div>

                <div className="admin-panel-header">
                  <div>
                    <p className="admin-eyebrow">Architecture Layers</p>
                    <p className="admin-section-desc">
                      Rendered as stacked flow diagram boxes on the project page.
                    </p>
                  </div>
                  <button
                    className="admin-btn admin-btn--outline"
                    onClick={() => {
                      setForm((prev) => ({
                        ...prev,
                        architectureLayers: [
                          ...prev.architectureLayers,
                          { label: '', nodesText: '' },
                        ],
                      }))
                      clearNotices()
                    }}
                    type="button"
                  >
                    + Add Layer
                  </button>
                </div>

                {form.architectureLayers.map((layer, index) => (
                  <div className="admin-repeater-card" key={`layer-${index}`}>
                    <div className="admin-form-grid">
                      <label className="admin-field">
                        <span>Layer {String(index + 1).padStart(2, '0')} Label</span>
                        <input
                          onChange={(e) => {
                            const next = form.architectureLayers.map((l, i) =>
                              i === index ? { ...l, label: e.target.value } : l,
                            )
                            setForm((prev) => ({
                              ...prev,
                              architectureLayers: next,
                            }))
                            clearNotices()
                          }}
                          placeholder="e.g. Client, API & Services, Data"
                          type="text"
                          value={layer.label}
                        />
                      </label>
                      <label className="admin-field">
                        <span>Nodes (comma-separated)</span>
                        <input
                          onChange={(e) => {
                            const next = form.architectureLayers.map((l, i) =>
                              i === index
                                ? { ...l, nodesText: e.target.value }
                                : l,
                            )
                            setForm((prev) => ({
                              ...prev,
                              architectureLayers: next,
                            }))
                            clearNotices()
                          }}
                          placeholder="e.g. Web App, Admin Console"
                          type="text"
                          value={layer.nodesText}
                        />
                      </label>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        className="admin-chip admin-chip--danger"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            architectureLayers: prev.architectureLayers.filter(
                              (_, i) => i !== index,
                            ),
                          }))
                          clearNotices()
                        }}
                        type="button"
                      >
                        Remove Layer
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}

            {activeTab === 'Features' && (
              <>
                <div className="admin-panel-header">
                  <div>
                    <p className="admin-eyebrow">Key Features</p>
                    <p className="admin-section-desc">
                      Screenshots and walkthrough cards displayed on the project detail page.
                    </p>
                  </div>
                  <button
                    className="admin-btn admin-btn--outline"
                    onClick={() => {
                      setForm((prev) => ({
                        ...prev,
                        features: [
                          ...prev.features,
                          { title: '', description: '', image: '', imageAlt: '' },
                        ],
                      }))
                      clearNotices()
                    }}
                    type="button"
                  >
                    + Add Feature
                  </button>
                </div>

                {form.features.length === 0 && (
                  <p className="admin-settings-empty">
                    No features added yet. Click &ldquo;+ Add Feature&rdquo; to showcase screenshots and walkthroughs.
                  </p>
                )}

                {form.features.map((feature, index) => (
                  <div className="admin-repeater-card" key={`feature-${index}`}>
                    <span className="admin-mono-meta">
                      Feature {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="admin-form-grid">
                      <label className="admin-field">
                        <span>Title</span>
                        <input
                          onChange={(e) => {
                            const next = form.features.map((f, i) =>
                              i === index ? { ...f, title: e.target.value } : f,
                            )
                            setForm((prev) => ({ ...prev, features: next }))
                            clearNotices()
                          }}
                          placeholder="e.g. Role-based workspace & messaging"
                          type="text"
                          value={feature.title}
                        />
                      </label>
                      <label className="admin-field">
                        <span>Image Alt Text</span>
                        <input
                          onChange={(e) => {
                            const next = form.features.map((f, i) =>
                              i === index
                                ? { ...f, imageAlt: e.target.value }
                                : f,
                            )
                            setForm((prev) => ({ ...prev, features: next }))
                            clearNotices()
                          }}
                          placeholder="Accessible image description"
                          type="text"
                          value={feature.imageAlt}
                        />
                      </label>
                    </div>
                    <label className="admin-field">
                      <span>Description</span>
                      <textarea
                        onChange={(e) => {
                          const next = form.features.map((f, i) =>
                            i === index
                              ? { ...f, description: e.target.value }
                              : f,
                          )
                          setForm((prev) => ({ ...prev, features: next }))
                          clearNotices()
                        }}
                        placeholder="Explain what this feature does..."
                        rows={2}
                        value={feature.description}
                      />
                    </label>
                    <div className="admin-field">
                      <span>Feature Image</span>
                      <input
                        onChange={(e) => {
                          const next = form.features.map((f, i) =>
                            i === index ? { ...f, image: e.target.value } : f,
                          )
                          setForm((prev) => ({ ...prev, features: next }))
                          clearNotices()
                        }}
                        placeholder="/art/project-one.svg or /api/media/..."
                        type="text"
                        value={feature.image}
                      />
                      <input
                        accept="image/*"
                        aria-label={`Upload image for feature ${index + 1}`}
                        className="admin-file-input"
                        disabled={uploadingMedia}
                        onChange={(e) => void handleFeatureImageUpload(index, e)}
                        type="file"
                      />
                      <select
                        aria-label={`Choose media for feature ${index + 1}`}
                        className="admin-input"
                        onChange={(e) => {
                          if (e.target.value) {
                            const next = form.features.map((f, i) =>
                              i === index
                                ? { ...f, image: e.target.value }
                                : f,
                            )
                            setForm((prev) => ({ ...prev, features: next }))
                            clearNotices()
                          }
                        }}
                        value=""
                      >
                        <option value="">Choose from Media Library...</option>
                        {state.media.map((m) => (
                          <option key={m.id} value={m.url}>
                            {m.fileName} ({m.folder})
                          </option>
                        ))}
                      </select>
                      {feature.image && (
                        <div className="admin-upload-preview">
                          <img
                            alt={feature.imageAlt || feature.title || 'Feature preview'}
                            src={feature.image}
                          />
                        </div>
                      )}
                    </div>
                    <div className="admin-row-actions">
                      <button
                        className="admin-chip admin-chip--danger"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            features: prev.features.filter(
                              (_, i) => i !== index,
                            ),
                          }))
                          clearNotices()
                        }}
                        type="button"
                      >
                        Remove Feature
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}

            {activeTab === 'Challenges & Lessons' && (
              <>
                <div className="admin-panel-header">
                  <div>
                    <p className="admin-eyebrow">Challenges & Solutions</p>
                    <p className="admin-section-desc">
                      Pair each technical or teamwork challenge with how you approached it.
                    </p>
                  </div>
                  <button
                    className="admin-btn admin-btn--outline"
                    onClick={() => {
                      setForm((prev) => ({
                        ...prev,
                        challenges: [
                          ...prev.challenges,
                          { challenge: '', solution: '' },
                        ],
                      }))
                      clearNotices()
                    }}
                    type="button"
                  >
                    + Add Challenge
                  </button>
                </div>

                {form.challenges.length === 0 && (
                  <p className="admin-settings-empty">
                    No challenges added yet. Click &ldquo;+ Add Challenge&rdquo; to document key obstacles and solutions.
                  </p>
                )}

                {form.challenges.map((item, index) => (
                  <div
                    className="admin-repeater-card"
                    key={`challenge-${index}`}
                  >
                    <span className="admin-mono-meta">
                      Challenge {String(index + 1).padStart(2, '0')}
                    </span>
                    <label className="admin-field">
                      <span>Challenge</span>
                      <input
                        onChange={(e) => {
                          const next = form.challenges.map((c, i) =>
                            i === index
                              ? { ...c, challenge: e.target.value }
                              : c,
                          )
                          setForm((prev) => ({ ...prev, challenges: next }))
                          clearNotices()
                        }}
                        placeholder="What was difficult?"
                        type="text"
                        value={item.challenge}
                      />
                    </label>
                    <label className="admin-field">
                      <span>Approach & Solution</span>
                      <textarea
                        onChange={(e) => {
                          const next = form.challenges.map((c, i) =>
                            i === index
                              ? { ...c, solution: e.target.value }
                              : c,
                          )
                          setForm((prev) => ({ ...prev, challenges: next }))
                          clearNotices()
                        }}
                        placeholder="How did you solve or mitigate it?"
                        rows={3}
                        value={item.solution}
                      />
                    </label>
                    <div className="admin-row-actions">
                      <button
                        className="admin-chip admin-chip--danger"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            challenges: prev.challenges.filter(
                              (_, i) => i !== index,
                            ),
                          }))
                          clearNotices()
                        }}
                        type="button"
                      >
                        Remove Challenge
                      </button>
                    </div>
                  </div>
                ))}

                <hr />

                <p className="admin-eyebrow">What I Learned</p>
                <label className="admin-field">
                  <span>Lessons Learned (one bullet per line)</span>
                  <textarea
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        lessonsText: e.target.value,
                      }))
                      clearNotices()
                    }}
                    placeholder={
                      'Clear API contracts prevent integration bugs.\nDefensive webhook handling simplifies debugging.'
                    }
                    rows={5}
                    value={form.lessonsText}
                  />
                </label>
              </>
            )}
          </div>
        </div>

        <aside className="admin-editor-sidebar">
          <div className="admin-card admin-panel admin-form">
            <p className="admin-eyebrow">Publishing & Metadata</p>

            <label className="admin-field">
              <span>Publication Status</span>
              <select
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    status: e.target.value as ContentStatus,
                  }))
                }
                value={form.status}
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
                <option value="Archived">Archived</option>
              </select>
            </label>

            <label className="admin-checkbox-row">
              <input
                checked={form.featured}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, featured: e.target.checked }))
                }
                type="checkbox"
              />
              <span>Feature on homepage</span>
            </label>

            <label className="admin-field">
              <span>Category</span>
              <select
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    category: e.target.value as AdminProject['category'],
                  }))
                }
                value={form.category}
              >
                <option value="Web">Web</option>
                <option value="Backend">Backend</option>
                <option value="Systems">Systems</option>
                <option value="Networking">Networking</option>
                <option value="Security">Security</option>
              </select>
            </label>

            <label className="admin-field">
              <span>Display Order</span>
              <input
                min={1}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    displayOrder: Number(e.target.value) || 1,
                  }))
                }
                type="number"
                value={form.displayOrder}
              />
            </label>

            <label className="admin-field">
              <span>Visibility</span>
              <select
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    visibility: e.target.value as ProjectVisibility,
                  }))
                }
                value={form.visibility}
              >
                <option value="Public">Public</option>
                <option value="Unlisted">Unlisted</option>
                <option value="Private">Private</option>
              </select>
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
                    Delete Project
                  </button>
                ) : (
                  <div className="admin-danger-confirm">
                    <p>Permanently remove this project?</p>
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
          <div className="admin-modal-footer-left">
            <button
              className="admin-btn admin-btn--outline"
              disabled={isBusy}
              onClick={() => setPreviewOpen((open) => !open)}
              type="button"
            >
              {previewOpen ? 'Hide Preview' : 'Preview'}
            </button>
          </div>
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
            onClick={() => void saveProject('Draft')}
            variant="outline"
          />
          <AdminSubmitButton
            disabled={isBusy}
            idleLabel={isEditing ? 'Save Changes' : 'Publish Project'}
            isSubmitting={submittingAction === 'publish'}
            loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
            onClick={() => void saveProject('Published')}
          />
        </div>
      )}
    </div>
  )
}
