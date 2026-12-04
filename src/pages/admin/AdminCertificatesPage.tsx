'use client'

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CertificateDetailModal from '@/components/certificates/certificate-detail-modal'
import {
  useAdminStore,
  type AdminCertificate,
} from '@/context/admin-store'
import {
  CERTIFICATE_CATEGORIES,
  getCertificateYear,
  getCredentialStatus,
  type CertificateFilter,
} from '@/data/certificates'

type StatusFilter = 'All' | 'Published' | 'Draft'
type SortOption = 'order' | 'date-desc' | 'date-asc'

export default function AdminCertificatesPage() {
  const { state, updateCertificate, deleteCertificate } = useAdminStore()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<CertificateFilter>('All')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All')
  const [sortBy, setSortBy] = useState<SortOption>('order')
  const [pendingDelete, setPendingDelete] = useState<AdminCertificate | null>(
    null,
  )
  const [previewCert, setPreviewCert] = useState<AdminCertificate | null>(null)

  const totalCount = state.certificates.length
  const publishedCount = state.certificates.filter((c) => c.isPublished).length
  const draftCount = totalCount - publishedCount
  const categoryCount = new Set(state.certificates.map((c) => c.category)).size

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const rows = state.certificates.filter((cert) => {
      const matchesQuery =
        !q ||
        cert.title.toLowerCase().includes(q) ||
        cert.issuer.toLowerCase().includes(q) ||
        cert.credentialId.toLowerCase().includes(q)
      const matchesCat =
        categoryFilter === 'All' || cert.category === categoryFilter
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Published' ? cert.isPublished : !cert.isPublished)
      return matchesQuery && matchesCat && matchesStatus
    })

    return rows.sort((a, b) => {
      if (sortBy === 'date-desc') return b.issueDate.localeCompare(a.issueDate)
      if (sortBy === 'date-asc') return a.issueDate.localeCompare(b.issueDate)
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder
      return b.issueDate.localeCompare(a.issueDate)
    })
  }, [categoryFilter, search, sortBy, state.certificates, statusFilter])

  function handleMoveOrder(cert: AdminCertificate, direction: -1 | 1) {
    const nextOrder = Math.max(0, cert.sortOrder + direction)
    updateCertificate(cert.id, { sortOrder: nextOrder })
  }

  function confirmDelete() {
    if (!pendingDelete) return
    deleteCertificate(pendingDelete.id)
    setPendingDelete(null)
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Certificates & Achievements</h2>
          <p className="admin-section-desc">
            Manage certifications, training records, verification links, and
            homepage featured credentials.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/certificates">
            Public Certificates ↗
          </Link>
          <Link className="admin-btn" to="/admin/certificates/new">
            + Add Certificate
          </Link>
        </div>
      </div>

      {/* Dashboard Stats */}
      <div className="admin-kpi-grid">
        <div className="admin-card admin-kpi-card">
          <span className="admin-kpi-label">Total Certificates</span>
          <strong className="admin-kpi-value">{totalCount}</strong>
        </div>
        <div className="admin-card admin-kpi-card">
          <span className="admin-kpi-label">Published</span>
          <strong className="admin-kpi-value">{publishedCount}</strong>
        </div>
        <div className="admin-card admin-kpi-card">
          <span className="admin-kpi-label">Drafts</span>
          <strong className="admin-kpi-value">{draftCount}</strong>
        </div>
        <div className="admin-card admin-kpi-card">
          <span className="admin-kpi-label">Categories</span>
          <strong className="admin-kpi-value">{categoryCount}</strong>
        </div>
      </div>

      {pendingDelete && (
        <div
          aria-label="Confirm certificate deletion"
          className="admin-confirm-bar"
          role="alertdialog"
        >
          <div>
            <strong>Delete “{pendingDelete.title}”?</strong>
            <span>This removes the certificate record permanently.</span>
          </div>
          <div className="admin-form-actions">
            <button
              className="admin-btn admin-btn--danger"
              onClick={confirmDelete}
              type="button"
            >
              Confirm Delete
            </button>
            <button
              className="admin-btn admin-btn--outline"
              onClick={() => setPendingDelete(null)}
              type="button"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Search, Category Filter, Status Filter & Sorting */}
      <div className="admin-card admin-panel">
        <div className="admin-cert-toolbar">
          <input
            aria-label="Search certificates"
            className="admin-input admin-cert-search"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title, issuer, or credential ID..."
            type="search"
            value={search}
          />

          <select
            aria-label="Filter by category"
            className="admin-input admin-cert-select"
            onChange={(event) =>
              setCategoryFilter(event.target.value as CertificateFilter)
            }
            value={categoryFilter}
          >
            <option value="All">All Categories</option>
            {CERTIFICATE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            className="admin-input admin-cert-select"
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            value={statusFilter}
          >
            <option value="All">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>

          <select
            aria-label="Sort certificates"
            className="admin-input admin-cert-select"
            onChange={(event) => setSortBy(event.target.value as SortOption)}
            value={sortBy}
          >
            <option value="order">Sort: Display Order</option>
            <option value="date-desc">Sort: Issue Date (Newest)</option>
            <option value="date-asc">Sort: Issue Date (Oldest)</option>
          </select>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Certificate</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
                <th>Order</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((cert) => {
                const credStatus = getCredentialStatus(cert)
                return (
                  <tr key={cert.id}>
                    <td>
                      <div className="admin-table-title">
                        <strong>{cert.title}</strong>
                        <span>
                          {cert.issuer} · {credStatus}
                          {cert.isFeatured ? ' · Featured' : ''}
                        </span>
                      </div>
                    </td>
                    <td>{cert.category}</td>
                    <td>{getCertificateYear(cert.issueDate)}</td>
                    <td>
                      <span
                        className={`admin-status-pill ${
                          cert.isPublished
                            ? 'admin-status-pill--published'
                            : 'admin-status-pill--draft'
                        }`}
                      >
                        {cert.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-order-controls">
                        <span className="mono-label">{cert.sortOrder}</span>
                        <button
                          aria-label={`Move ${cert.title} up`}
                          className="admin-chip"
                          onClick={() => handleMoveOrder(cert, -1)}
                          type="button"
                        >
                          ↑
                        </button>
                        <button
                          aria-label={`Move ${cert.title} down`}
                          className="admin-chip"
                          onClick={() => handleMoveOrder(cert, 1)}
                          type="button"
                        >
                          ↓
                        </button>
                      </div>
                    </td>
                    <td className="admin-th-right">
                      <div className="admin-row-actions">
                        <button
                          className="admin-chip"
                          onClick={() => setPreviewCert(cert)}
                          type="button"
                        >
                          Preview
                        </button>
                        <button
                          className="admin-chip"
                          onClick={() =>
                            updateCertificate(cert.id, {
                              isFeatured: !cert.isFeatured,
                            })
                          }
                          type="button"
                        >
                          {cert.isFeatured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button
                          className="admin-chip"
                          onClick={() =>
                            updateCertificate(cert.id, {
                              isPublished: !cert.isPublished,
                            })
                          }
                          type="button"
                        >
                          {cert.isPublished ? 'Unpublish' : 'Publish'}
                        </button>
                        <Link
                          className="admin-chip"
                          to={`/admin/certificates/${cert.id}/edit`}
                        >
                          Edit
                        </Link>
                        <button
                          className="admin-chip admin-chip--danger"
                          onClick={() => setPendingDelete(cert)}
                          type="button"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td className="admin-empty-cell" colSpan={6}>
                    No certificates match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CertificateDetailModal
        certificate={previewCert}
        onClose={() => setPreviewCert(null)}
      />
    </div>
  )
}
