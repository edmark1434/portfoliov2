'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminModal from '@/components/admin/admin-modal'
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
import AdminSkillEditorPage from '@/pages/admin/AdminSkillEditorPage'

export default function AdminSkillsPage() {
  const { state, updateSkill, deleteSkill } = useAdminStore()
  const toast = useAdminToast()
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'All' | SkillCategory>('All')
  const [levelFilter, setLevelFilter] = useState<'All' | SkillExperienceLevel>('All')
  const [pendingDelete, setPendingDelete] = useState<AdminSkill | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [modalState, setModalState] = useState<{
    open: boolean
    recordId: string | null
  }>({ open: false, recordId: null })
  const [modalSubmitting, setModalSubmitting] = useState(false)

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = state.skills
    .filter((skill) => {
      const matchesCategory =
        categoryFilter === 'All' || skill.category === categoryFilter
      const matchesLevel = levelFilter === 'All' || skill.level === levelFilter
      const matchesQuery =
        !normalizedQuery ||
        skill.name.toLowerCase().includes(normalizedQuery) ||
        skill.category.toLowerCase().includes(normalizedQuery) ||
        skill.description.toLowerCase().includes(normalizedQuery)
      return matchesCategory && matchesLevel && matchesQuery
    })
    .sort((a, b) => a.displayOrder - b.displayOrder)

  function getProjectName(projectId: string) {
    if (!projectId) return ''
    return state.projects.find((p) => p.id === projectId)?.title ?? projectId
  }

  function getLabName(labId: string) {
    if (!labId) return ''
    return state.collections.labs.find((l) => l.id === labId)?.title ?? labId
  }

  async function handleToggleVisible(skill: AdminSkill) {
    if (busyId) return
    const nextVisible = !skill.visible
    setBusyId(skill.id)
    try {
      await updateSkill(skill.id, { visible: nextVisible })
      toast.success(
        nextVisible ? 'Skill visible' : 'Skill hidden',
        `“${skill.name}” updated.`,
      )
    } catch (err) {
      toast.error(
        'Update failed',
        err instanceof Error ? err.message : 'Please try again.',
      )
    } finally {
      setBusyId(null)
    }
  }

  async function confirmDelete() {
    if (!pendingDelete || deleting) return
    const target = pendingDelete
    setDeleting(true)
    try {
      await deleteSkill(target.id)
      setPendingDelete(null)
      toast.success('Skill deleted', `“${target.name}” was removed.`)
    } catch (err) {
      toast.error(
        'Delete failed',
        err instanceof Error ? err.message : 'Could not delete skill.',
      )
    } finally {
      setDeleting(false)
    }
  }

  const editingSkill = modalState.recordId
    ? state.skills.find((s) => s.id === modalState.recordId)
    : null

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Skills</h2>
          <p className="admin-section-desc">
            Organize technical skills by category and worded experience level—no percentage bars.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/skills">
            Public Skills ↗
          </Link>
          <button
            className="admin-btn"
            onClick={() => setModalState({ open: true, recordId: null })}
            type="button"
          >
            + Add Skill
          </button>
        </div>
      </div>

      {pendingDelete && (
        <div
          aria-label="Confirm skill deletion"
          className="admin-confirm-bar"
          role="alertdialog"
        >
          <div>
            <strong>Delete “{pendingDelete.name}”?</strong>
            <span>This removes the skill from your CMS workspace.</span>
          </div>
          <div className="admin-form-actions">
            <AdminSubmitButton
              idleLabel="Confirm Delete"
              isSubmitting={deleting}
              loadingLabel="Deleting..."
              onClick={() => void confirmDelete()}
              variant="danger"
            />
            <button
              className="admin-btn admin-btn--outline"
              disabled={deleting}
              onClick={() => setPendingDelete(null)}
              type="button"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="admin-card admin-panel">
        <div className="admin-toolbar">
          <div className="admin-search-wrap">
            <label className="sr-only" htmlFor="admin-skills-search">
              Search skills
            </label>
            <input
              className="admin-search-input"
              id="admin-skills-search"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills by name, category, or description..."
              type="search"
              value={query}
            />
          </div>

          <div className="admin-select-group">
            <label className="sr-only" htmlFor="admin-skills-category">
              Filter by category
            </label>
            <select
              className="admin-select"
              id="admin-skills-category"
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | SkillCategory)
              }
              value={categoryFilter}
            >
              <option value="All">All Categories</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="admin-skills-level">
              Filter by experience level
            </label>
            <select
              className="admin-select"
              id="admin-skills-level"
              onChange={(e) =>
                setLevelFilter(e.target.value as 'All' | SkillExperienceLevel)
              }
              value={levelFilter}
            >
              <option value="All">All Experience Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table admin-table--responsive">
            <thead>
              <tr>
                <th>Skill</th>
                <th>Category</th>
                <th>Level</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr className="admin-empty-row">
                  <td className="admin-empty-cell" colSpan={4}>
                    No skills match your search or filters.
                  </td>
                </tr>
              ) : (
                filtered.map((skill) => {
                  const relatedParts = [
                    skill.relatedProjectId
                      ? `Project: ${getProjectName(skill.relatedProjectId)}`
                      : '',
                    skill.relatedLabId
                      ? `Lab: ${getLabName(skill.relatedLabId)}`
                      : '',
                  ].filter(Boolean)

                  return (
                    <tr key={skill.id}>
                      <td className="admin-cell-primary" data-label="Skill">
                        <div className="admin-project-cell">
                          <button
                            className="admin-project-title admin-inline-btn"
                            onClick={() =>
                              setModalState({ open: true, recordId: skill.id })
                            }
                            style={{ padding: 0, textAlign: 'left' }}
                            type="button"
                          >
                            {skill.name}
                          </button>
                          {!skill.visible && (
                            <span className="admin-status admin-status--archived">
                              Hidden
                            </span>
                          )}
                        </div>
                        <div className="admin-row-sub">
                          #{skill.displayOrder}
                          {relatedParts.length > 0
                            ? ` · ${relatedParts.join(' · ')}`
                            : ''}
                        </div>
                      </td>
                      <td data-label="Category">{skill.category}</td>
                      <td data-label="Level">
                        <span className="admin-status admin-status--published">
                          {skill.level}
                        </span>
                      </td>
                      <td className="admin-td-right admin-cell-actions" data-label="Actions">
                        <div className="admin-row-actions">
                          <button
                            className="admin-inline-btn"
                            onClick={() =>
                              setModalState({ open: true, recordId: skill.id })
                            }
                            type="button"
                          >
                            Edit
                          </button>
                          <button
                            className="admin-inline-btn"
                            disabled={busyId === skill.id}
                            onClick={() => void handleToggleVisible(skill)}
                            type="button"
                          >
                            {skill.visible ? 'Hide' : 'Show'}
                          </button>
                          <button
                            className="admin-inline-btn admin-inline-btn--danger"
                            disabled={busyId === skill.id}
                            onClick={() => setPendingDelete(skill)}
                            type="button"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminModal
        onClose={() => {
          setModalState({ open: false, recordId: null })
          setModalSubmitting(false)
        }}
        open={modalState.open}
        preventClose={modalSubmitting}
        size="lg"
        subtitle={
          editingSkill
            ? `Editing “${editingSkill.name}”`
            : 'Add a technical skill, category, and experience level.'
        }
        title={editingSkill ? 'Edit Skill' : 'Add Skill'}
      >
        <AdminSkillEditorPage
          key={modalState.recordId ?? 'new-skill'}
          modalMode
          onCancel={() => setModalState({ open: false, recordId: null })}
          onSubmittingChange={setModalSubmitting}
          onSuccess={() => {
            setModalState({ open: false, recordId: null })
            setModalSubmitting(false)
          }}
          recordId={modalState.recordId}
        />
      </AdminModal>
    </div>
  )
}
