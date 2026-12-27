'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminModal from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  formatExperiencePeriod,
  useAdminStore,
  type AdminExperience,
  type ContentStatus,
  type EmploymentType,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import AdminExperienceEditorPage from '@/pages/admin/AdminExperienceEditorPage'

const employmentTypes: ('All' | EmploymentType)[] = [
  'All',
  'Internship',
  'Freelance',
  'Project',
  'Volunteer',
]

const statuses: ('All' | ContentStatus)[] = [
  'All',
  'Published',
  'Draft',
  'Archived',
]

export default function AdminExperiencePage() {
  const { state, updateExperience, deleteExperience } = useAdminStore()
  const toast = useAdminToast()
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<'All' | EmploymentType>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All')
  const [pendingDelete, setPendingDelete] = useState<AdminExperience | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [modalState, setModalState] = useState<{
    open: boolean
    recordId: string | null
  }>({ open: false, recordId: null })
  const [modalSubmitting, setModalSubmitting] = useState(false)

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = state.experiences
    .filter((entry) => {
      const matchesType =
        typeFilter === 'All' || entry.employmentType === typeFilter
      const matchesStatus =
        statusFilter === 'All' || entry.status === statusFilter
      const matchesQuery =
        !normalizedQuery ||
        entry.position.toLowerCase().includes(normalizedQuery) ||
        entry.organization.toLowerCase().includes(normalizedQuery) ||
        entry.technologies.some((t) => t.toLowerCase().includes(normalizedQuery))
      return matchesType && matchesStatus && matchesQuery
    })
    .sort((a, b) => a.displayOrder - b.displayOrder)

  async function handleTogglePublish(entry: AdminExperience) {
    if (busyId) return
    const nextStatus: ContentStatus =
      entry.status === 'Published' ? 'Draft' : 'Published'
    setBusyId(entry.id)
    try {
      await updateExperience(entry.id, { status: nextStatus })
      toast.success(
        nextStatus === 'Published' ? 'Experience published' : 'Experience unpublished',
        `“${entry.position}” is now ${nextStatus}.`,
      )
    } catch (err) {
      toast.error(
        'Status update failed',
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
      await deleteExperience(target.id)
      setPendingDelete(null)
      toast.success('Experience deleted', `“${target.position}” was removed.`)
    } catch (err) {
      toast.error(
        'Delete failed',
        err instanceof Error ? err.message : 'Could not delete experience.',
      )
    } finally {
      setDeleting(false)
    }
  }

  const editingEntry = modalState.recordId
    ? state.experiences.find((e) => e.id === modalState.recordId)
    : null

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Experience</h2>
          <p className="admin-section-desc">
            Manage internships, freelance engagements, project leadership, and volunteer roles.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/experience">
            Public Experience ↗
          </Link>
          <button
            className="admin-btn"
            onClick={() => setModalState({ open: true, recordId: null })}
            type="button"
          >
            + Add Experience
          </button>
        </div>
      </div>

      {pendingDelete && (
        <div
          aria-label="Confirm experience deletion"
          className="admin-confirm-bar"
          role="alertdialog"
        >
          <div>
            <strong>
              Delete “{pendingDelete.position}” at {pendingDelete.organization}?
            </strong>
            <span>This removes the entry from your CMS workspace.</span>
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
            <label className="sr-only" htmlFor="admin-experience-search">
              Search experience
            </label>
            <input
              className="admin-search-input"
              id="admin-experience-search"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search position, organization, or tools..."
              type="search"
              value={query}
            />
          </div>

          <div className="admin-select-group">
            <label className="sr-only" htmlFor="admin-experience-type">
              Filter by employment type
            </label>
            <select
              className="admin-select"
              id="admin-experience-type"
              onChange={(e) =>
                setTypeFilter(e.target.value as 'All' | EmploymentType)
              }
              value={typeFilter}
            >
              {employmentTypes.map((type) => (
                <option key={type} value={type}>
                  {type === 'All' ? 'All Types' : type}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="admin-experience-status">
              Filter by status
            </label>
            <select
              className="admin-select"
              id="admin-experience-status"
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | ContentStatus)
              }
              value={statusFilter}
            >
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Statuses' : st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table admin-table--responsive">
            <thead>
              <tr>
                <th>Position</th>
                <th>Organization</th>
                <th>Period</th>
                <th>Status</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr className="admin-empty-row">
                  <td className="admin-empty-cell" colSpan={5}>
                    No experience entries match your search or filters.
                  </td>
                </tr>
              ) : (
                filtered.map((entry) => (
                  <tr key={entry.id}>
                    <td className="admin-cell-primary" data-label="Position">
                      <div className="admin-project-cell">
                        <button
                          className="admin-project-title admin-inline-btn"
                          onClick={() =>
                            setModalState({ open: true, recordId: entry.id })
                          }
                          style={{ padding: 0, textAlign: 'left' }}
                          type="button"
                        >
                          {entry.position}
                        </button>
                        <span className="admin-featured-tag">
                          {entry.employmentType}
                        </span>
                      </div>
                      <div className="admin-row-sub">
                        #{entry.displayOrder} · {entry.location || 'Location not set'}
                      </div>
                    </td>
                    <td data-label="Organization">{entry.organization}</td>
                    <td className="admin-mono-cell" data-label="Period">
                      {formatExperiencePeriod(entry)}
                    </td>
                    <td data-label="Status">
                      <span
                        className={`admin-status admin-status--${entry.status.toLowerCase()}`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="admin-td-right admin-cell-actions" data-label="Actions">
                      <div className="admin-row-actions">
                        <button
                          className="admin-inline-btn"
                          onClick={() =>
                            setModalState({ open: true, recordId: entry.id })
                          }
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          className="admin-inline-btn"
                          disabled={busyId === entry.id}
                          onClick={() => void handleTogglePublish(entry)}
                          type="button"
                        >
                          {entry.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          className="admin-inline-btn admin-inline-btn--danger"
                          disabled={busyId === entry.id}
                          onClick={() => setPendingDelete(entry)}
                          type="button"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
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
          editingEntry
            ? `Editing “${editingEntry.position}” at ${editingEntry.organization}`
            : 'Add an internship, freelance role, or project engagement.'
        }
        title={editingEntry ? 'Edit Experience' : 'Add Experience'}
      >
        <AdminExperienceEditorPage
          key={modalState.recordId ?? 'new-experience'}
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
