'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminModal from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  LAB_CATEGORIES,
  useAdminStore,
  type AdminLab,
  type ContentStatus,
  type LabCategory,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import AdminLabEditorPage from '@/pages/admin/AdminLabEditorPage'

const statuses: ('All' | ContentStatus)[] = [
  'All',
  'Published',
  'Draft',
  'Archived',
]

export default function AdminLabsPage() {
  const { state, updateLab, deleteLab } = useAdminStore()
  const toast = useAdminToast()
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'All' | LabCategory>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All')
  const [pendingDelete, setPendingDelete] = useState<AdminLab | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [modalState, setModalState] = useState<{
    open: boolean
    recordId: string | null
  }>({ open: false, recordId: null })
  const [modalSubmitting, setModalSubmitting] = useState(false)

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = state.labs.filter((lab) => {
    const matchesCategory =
      categoryFilter === 'All' || lab.category === categoryFilter
    const matchesStatus = statusFilter === 'All' || lab.status === statusFilter
    const matchesQuery =
      !normalizedQuery ||
      lab.title.toLowerCase().includes(normalizedQuery) ||
      lab.slug.toLowerCase().includes(normalizedQuery) ||
      lab.tools.some((t) => t.toLowerCase().includes(normalizedQuery))
    return matchesCategory && matchesStatus && matchesQuery
  })

  async function handleTogglePublish(lab: AdminLab) {
    if (busyId) return
    const nextStatus: ContentStatus =
      lab.status === 'Published' ? 'Draft' : 'Published'
    setBusyId(lab.id)
    try {
      await updateLab(lab.id, { status: nextStatus })
      toast.success(
        nextStatus === 'Published' ? 'Lab published' : 'Lab unpublished',
        `“${lab.title}” is now ${nextStatus}.`,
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
      await deleteLab(target.id)
      setPendingDelete(null)
      toast.success('Lab deleted', `“${target.title}” was removed.`)
    } catch (err) {
      toast.error(
        'Delete failed',
        err instanceof Error ? err.message : 'Could not delete lab.',
      )
    } finally {
      setDeleting(false)
    }
  }

  const editingLab = modalState.recordId
    ? state.labs.find((l) => l.id === modalState.recordId)
    : null

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Labs & Case Studies</h2>
          <p className="admin-section-desc">
            Document completed hands-on networking, Linux, systems, and security labs.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/labs">
            Public Labs ↗
          </Link>
          <button
            className="admin-btn"
            onClick={() => setModalState({ open: true, recordId: null })}
            type="button"
          >
            + Add Lab
          </button>
        </div>
      </div>

      {pendingDelete && (
        <div
          aria-label="Confirm lab deletion"
          className="admin-confirm-bar"
          role="alertdialog"
        >
          <div>
            <strong>Delete “{pendingDelete.title}”?</strong>
            <span>This removes the lab record from your CMS workspace.</span>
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
            <label className="sr-only" htmlFor="admin-labs-search">
              Search labs
            </label>
            <input
              className="admin-search-input"
              id="admin-labs-search"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search labs by title, slug, or tools..."
              type="search"
              value={query}
            />
          </div>

          <div className="admin-select-group">
            <label className="sr-only" htmlFor="admin-labs-category">
              Filter by category
            </label>
            <select
              className="admin-select"
              id="admin-labs-category"
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | LabCategory)
              }
              value={categoryFilter}
            >
              <option value="All">All Categories</option>
              {LAB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="admin-labs-status">
              Filter by status
            </label>
            <select
              className="admin-select"
              id="admin-labs-status"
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
                <th>Lab Name</th>
                <th>Category</th>
                <th>Status</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr className="admin-empty-row">
                  <td className="admin-empty-cell" colSpan={4}>
                    No labs match your current search or filters.
                  </td>
                </tr>
              ) : (
                filtered.map((lab) => (
                  <tr key={lab.id}>
                    <td className="admin-cell-primary" data-label="Lab Name">
                      <div className="admin-project-cell">
                        <button
                          className="admin-project-title admin-inline-btn"
                          onClick={() =>
                            setModalState({ open: true, recordId: lab.id })
                          }
                          style={{ padding: 0, textAlign: 'left' }}
                          type="button"
                        >
                          {lab.title}
                        </button>
                        {lab.difficulty && (
                          <span className="admin-featured-tag">
                            {lab.difficulty}
                          </span>
                        )}
                      </div>
                      <div className="admin-row-sub">
                        /labs/{lab.slug} · {lab.visibility}
                      </div>
                    </td>
                    <td data-label="Category">{lab.category}</td>
                    <td data-label="Status">
                      <span
                        className={`admin-status admin-status--${lab.status.toLowerCase()}`}
                      >
                        {lab.status}
                      </span>
                    </td>
                    <td className="admin-td-right admin-cell-actions" data-label="Actions">
                      <div className="admin-row-actions">
                        <button
                          className="admin-inline-btn"
                          onClick={() =>
                            setModalState({ open: true, recordId: lab.id })
                          }
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          className="admin-inline-btn"
                          disabled={busyId === lab.id}
                          onClick={() => void handleTogglePublish(lab)}
                          type="button"
                        >
                          {lab.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          className="admin-inline-btn admin-inline-btn--danger"
                          disabled={busyId === lab.id}
                          onClick={() => setPendingDelete(lab)}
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
        size="xl"
        subtitle={
          editingLab
            ? `Editing “${editingLab.title}”`
            : 'Document a hands-on networking, Linux, systems, or security lab.'
        }
        title={editingLab ? 'Edit Lab' : 'Add Lab'}
      >
        <AdminLabEditorPage
          key={modalState.recordId ?? 'new-lab'}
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
