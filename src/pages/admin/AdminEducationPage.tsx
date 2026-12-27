'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminModal from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  formatEducationPeriod,
  useAdminStore,
  type AdminEducation,
  type ContentStatus,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import AdminEducationEditorPage from '@/pages/admin/AdminEducationEditorPage'

export default function AdminEducationPage() {
  const { state, updateEducation, deleteEducation } = useAdminStore()
  const toast = useAdminToast()
  const [pendingDelete, setPendingDelete] = useState<AdminEducation | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [modalState, setModalState] = useState<{
    open: boolean
    recordId: string | null
  }>({ open: false, recordId: null })
  const [modalSubmitting, setModalSubmitting] = useState(false)

  const sorted = [...state.education].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  )

  async function handleTogglePublish(entry: AdminEducation) {
    if (busyId) return
    const nextStatus: ContentStatus =
      entry.status === 'Published' ? 'Draft' : 'Published'
    setBusyId(entry.id)
    try {
      await updateEducation(entry.id, { status: nextStatus })
      toast.success(
        nextStatus === 'Published' ? 'Education published' : 'Education unpublished',
        `“${entry.institution}” is now ${nextStatus}.`,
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
      await deleteEducation(target.id)
      setPendingDelete(null)
      toast.success('Education deleted', `“${target.institution}” was removed.`)
    } catch (err) {
      toast.error(
        'Delete failed',
        err instanceof Error ? err.message : 'Could not delete education.',
      )
    } finally {
      setDeleting(false)
    }
  }

  const editingEntry = modalState.recordId
    ? state.education.find((e) => e.id === modalState.recordId)
    : null

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Education</h2>
          <p className="admin-section-desc">
            Manage your academic background, degrees, and honors.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/experience">
            Public Education ↗
          </Link>
          <button
            className="admin-btn"
            onClick={() => setModalState({ open: true, recordId: null })}
            type="button"
          >
            + Add Education
          </button>
        </div>
      </div>

      {pendingDelete && (
        <div
          aria-label="Confirm education deletion"
          className="admin-confirm-bar"
          role="alertdialog"
        >
          <div>
            <strong>Delete “{pendingDelete.institution}”?</strong>
            <span>This removes the education record from your CMS workspace.</span>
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
        <div className="admin-table-wrap">
          <table className="admin-table admin-table--responsive">
            <thead>
              <tr>
                <th>Institution</th>
                <th>Degree / Program</th>
                <th>Period</th>
                <th>Status</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr className="admin-empty-row">
                  <td className="admin-empty-cell" colSpan={5}>
                    No education records yet. Add your school or degree to get started.
                  </td>
                </tr>
              ) : (
                sorted.map((entry) => (
                  <tr key={entry.id}>
                    <td className="admin-cell-primary" data-label="Institution">
                      <div className="admin-project-cell">
                        <button
                          className="admin-project-title admin-inline-btn"
                          onClick={() =>
                            setModalState({ open: true, recordId: entry.id })
                          }
                          style={{ padding: 0, textAlign: 'left' }}
                          type="button"
                        >
                          {entry.institution}
                        </button>
                        {entry.currentlyEnrolled && (
                          <span className="admin-featured-tag">Enrolled</span>
                        )}
                      </div>
                      <div className="admin-row-sub">
                        #{entry.displayOrder} · {entry.location || 'Location not set'}
                      </div>
                    </td>
                    <td data-label="Degree / Program">{entry.degree}</td>
                    <td className="admin-mono-cell" data-label="Period">
                      {formatEducationPeriod(entry)}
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
            ? `Editing “${editingEntry.institution}”`
            : 'Add a school, degree, or academic program.'
        }
        title={editingEntry ? 'Edit Education' : 'Add Education'}
      >
        <AdminEducationEditorPage
          key={modalState.recordId ?? 'new-education'}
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
