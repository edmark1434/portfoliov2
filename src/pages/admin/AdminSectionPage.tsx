'use client'

import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  useAdminStore,
  type CmsItem,
  type CollectionKey,
  type ContentStatus,
} from '@/context/admin-store'

type SectionKind =
  | CollectionKey
  | 'overview'
  | 'messages'
  | 'profile'
  | 'settings'
  | 'security'

const collectionMeta: Record<
  CollectionKey,
  {
    title: string
    singular: string
    description: string
    categoryPlaceholder: string
    subtitlePlaceholder: string
    publicPath: string
  }
> = {
  projects: {
    title: 'Projects',
    singular: 'Project',
    description: 'Manage portfolio projects, case studies, and publication status.',
    categoryPlaceholder: 'Web, Backend, Systems, Networking, Security',
    subtitlePlaceholder: 'Short one-line summary',
    publicPath: '/projects',
  },
  experience: {
    title: 'Experience',
    singular: 'Experience Entry',
    description: 'Manage internships, freelance engagements, and leadership roles.',
    categoryPlaceholder: 'Internship, Freelance, Leadership',
    subtitlePlaceholder: 'Organization · dates',
    publicPath: '/experience',
  },
  education: {
    title: 'Education',
    singular: 'Education Entry',
    description: 'Manage degree details, coursework, and academic credentials.',
    categoryPlaceholder: 'University, Certification',
    subtitlePlaceholder: 'Degree or program name',
    publicPath: '/experience',
  },
  skills: {
    title: 'Skills',
    singular: 'Skill',
    description: 'Manage technical skills and worded experience levels.',
    categoryPlaceholder: 'Development, IT Support, Networking, Systems',
    subtitlePlaceholder: 'Project Experience, Hands-on Practice, Practiced',
    publicPath: '/skills',
  },
  labs: {
    title: 'Labs & Case Studies',
    singular: 'Lab',
    description: 'Publish hands-on networking, Linux, systems, and security labs.',
    categoryPlaceholder: 'Networking Lab, System Administration, Security & Monitoring',
    subtitlePlaceholder: 'Key highlights separated by ·',
    publicPath: '/labs',
  },
  blog: {
    title: 'Blog / Articles',
    singular: 'Article',
    description: 'Write and organize technical notes, guides, and project write-ups.',
    categoryPlaceholder: 'Backend, IT Support, Networking, Systems',
    subtitlePlaceholder: 'Short subtitle or summary',
    publicPath: '/explore',
  },
  media: {
    title: 'Media Library',
    singular: 'Media Asset',
    description: 'Track illustrations, screenshots, and portfolio asset paths.',
    categoryPlaceholder: 'Portrait, Project Cover, Lab Visual, Screenshot',
    subtitlePlaceholder: 'Asset path (e.g. /art/project-one.svg)',
    publicPath: '/projects',
  },
}

const publicPages = [
  { name: 'Home', path: '/', status: 'Published', note: 'Hero, highlights, featured projects, experience, CTA' },
  { name: 'About', path: '/about', status: 'Published', note: 'Introduction, 2023–2026 timeline, principles, career direction' },
  { name: 'Projects', path: '/projects', status: 'Published', note: 'Searchable catalog + individual /projects/:slug detail pages' },
  { name: 'Skills', path: '/skills', status: 'Published', note: 'Category filters & worded experience cards' },
  { name: 'Experience', path: '/experience', status: 'Published', note: 'Internship, freelance, capstone PM, CTU education' },
  { name: 'Labs & Learning', path: '/labs', status: 'Published', note: 'Hands-on labs + individual /labs/:slug write-ups' },
  { name: 'Contact', path: '/contact', status: 'Published', note: 'Direct links, resume CTA, validated contact form' },
]

function CollectionCrudView({ collection }: { collection: CollectionKey }) {
  const { state, createItem, updateItem, deleteItem } = useAdminStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const meta = collectionMeta[collection]
  const items = state.collections[collection]

  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All')
  const [formOpen, setFormOpen] = useState(searchParams.get('new') === '1')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState<ContentStatus>('Draft')
  const [notes, setNotes] = useState('')

  const filteredItems =
    statusFilter === 'All'
      ? items
      : items.filter((item) => item.status === statusFilter)

  function openCreate() {
    setEditingId(null)
    setTitle('')
    setSubtitle('')
    setCategory('')
    setStatus('Draft')
    setNotes('')
    setFormOpen(true)
  }

  function openEdit(item: CmsItem) {
    setEditingId(item.id)
    setTitle(item.title)
    setSubtitle(item.subtitle)
    setCategory(item.category)
    setStatus(item.status)
    setNotes(item.notes)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditingId(null)
    if (searchParams.get('new')) {
      setSearchParams({})
    }
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim()) return

    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim() || '—',
      category: category.trim() || 'General',
      status,
      notes: notes.trim(),
    }

    if (editingId) {
      updateItem(collection, editingId, payload)
    } else {
      createItem(collection, payload)
    }

    closeForm()
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <p className="admin-section-desc">{meta.description}</p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to={meta.publicPath}>
            Preview Page ↗
          </Link>
          <button className="admin-btn" onClick={openCreate} type="button">
            + New {meta.singular}
          </button>
        </div>
      </div>

      {formOpen && (
        <form className="admin-card admin-panel admin-form" onSubmit={handleSave}>
          <div className="admin-panel-header">
            <p className="admin-eyebrow">
              {editingId ? `Edit ${meta.singular}` : `Create ${meta.singular}`}
            </p>
            <button
              className="admin-inline-btn"
              onClick={closeForm}
              type="button"
            >
              Cancel
            </button>
          </div>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Title</span>
              <input
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`${meta.singular} title`}
                required
                type="text"
                value={title}
              />
            </label>

            <label className="admin-field">
              <span>Category</span>
              <input
                onChange={(e) => setCategory(e.target.value)}
                placeholder={meta.categoryPlaceholder}
                type="text"
                value={category}
              />
            </label>

            <label className="admin-field">
              <span>Subtitle / Metadata</span>
              <input
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder={meta.subtitlePlaceholder}
                type="text"
                value={subtitle}
              />
            </label>

            <label className="admin-field">
              <span>Status</span>
              <select
                onChange={(e) => setStatus(e.target.value as ContentStatus)}
                value={status}
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>
            </label>
          </div>

          <label className="admin-field">
            <span>Summary / Notes</span>
            <textarea
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Short description or notes"
              rows={3}
              value={notes}
            />
          </label>

          <div className="admin-form-actions">
            <button className="admin-btn" type="submit">
              {editingId ? 'Save Changes' : `Create ${meta.singular}`}
            </button>
            <button
              className="admin-btn admin-btn--outline"
              onClick={closeForm}
              type="button"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-card admin-panel">
        <div className="admin-panel-header">
          <div className="admin-filter-row" role="group" aria-label="Filter by status">
            {(['All', 'Published', 'Draft', 'Archived'] as const).map((tab) => (
              <button
                aria-pressed={statusFilter === tab}
                className={`admin-chip${statusFilter === tab ? ' is-active' : ''}`}
                key={tab}
                onClick={() => setStatusFilter(tab)}
                type="button"
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="admin-mono-meta">{filteredItems.length} items</span>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table admin-table--responsive">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Updated</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr className="admin-empty-row">
                  <td className="admin-empty-cell" colSpan={5}>
                    No {meta.title.toLowerCase()} in this status yet.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td className="admin-cell-primary" data-label="Title">
                      <strong>{item.title}</strong>
                      <div className="admin-row-sub">{item.subtitle}</div>
                    </td>
                    <td data-label="Category">{item.category}</td>
                    <td data-label="Status">
                      <span className={`admin-status admin-status--${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="admin-mono-cell" data-label="Updated">{item.updatedAt}</td>
                    <td className="admin-td-right admin-cell-actions" data-label="Actions">
                      <div className="admin-row-actions">
                        <button
                          className="admin-inline-btn"
                          onClick={() => openEdit(item)}
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          className="admin-inline-btn admin-inline-btn--danger"
                          onClick={() => deleteItem(collection, item.id)}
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
    </div>
  )
}

function MessagesView() {
  const { state, toggleMessageRead, deleteMessage } = useAdminStore()
  const [selectedId, setSelectedId] = useState<string | null>(
    state.messages[0]?.id ?? null,
  )

  const selected =
    state.messages.find((m) => m.id === selectedId) ?? state.messages[0] ?? null

  return (
    <div className="admin-two-col admin-messages-grid">
      <div className="admin-card admin-panel">
        <div className="admin-panel-header">
          <p className="admin-eyebrow">Inbox</p>
          <span className="admin-mono-meta">
            {state.messages.filter((m) => !m.read).length} unread
          </span>
        </div>

        {state.messages.length === 0 ? (
          <p className="admin-notif-empty">No messages in your inbox.</p>
        ) : (
          <ul className="admin-message-list">
            {state.messages.map((msg) => (
              <li key={msg.id}>
                <button
                  className={`admin-message-item${selected?.id === msg.id ? ' is-selected' : ''}${!msg.read ? ' is-unread' : ''}`}
                  onClick={() => setSelectedId(msg.id)}
                  type="button"
                >
                  <div className="admin-message-top">
                    <strong>{msg.name}</strong>
                    <span className="admin-mono-meta">{msg.receivedAt}</span>
                  </div>
                  <span className="admin-message-subject">{msg.subject}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="admin-card admin-panel">
        {selected ? (
          <div className="admin-message-detail">
            <div className="admin-panel-header">
              <div>
                <p className="admin-eyebrow">
                  {selected.read ? 'Read' : 'Unread message'}
                </p>
                <h2 className="admin-panel-title">{selected.subject}</h2>
              </div>
              <span className="admin-mono-meta">{selected.receivedAt}</span>
            </div>

            <div className="admin-message-meta">
              <span>From: {selected.name}</span>
              <span>{selected.email}</span>
            </div>

            <p className="admin-message-body">{selected.body}</p>

            <div className="admin-form-actions">
              <a
                className="admin-btn"
                href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
              >
                Reply via Email ↗
              </a>
              <button
                className="admin-btn admin-btn--outline"
                onClick={() => toggleMessageRead(selected.id)}
                type="button"
              >
                {selected.read ? 'Mark as Unread' : 'Mark as Read'}
              </button>
              <button
                className="admin-btn admin-btn--outline"
                onClick={() => deleteMessage(selected.id)}
                type="button"
              >
                Delete
              </button>
            </div>
          </div>
        ) : (
          <p className="admin-notif-empty">Select a message to read.</p>
        )}
      </div>
    </div>
  )
}

function WebsiteOverviewView() {
  return (
    <div className="admin-card admin-panel">
      <div className="admin-panel-header">
        <div>
          <p className="admin-eyebrow">Public routes</p>
          <h2 className="admin-panel-title">Website structure & status</h2>
        </div>
        <Link className="admin-btn" to="/">
          Open Live Site ↗
        </Link>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table admin-table--responsive">
          <thead>
            <tr>
              <th>Page</th>
              <th>Route</th>
              <th>Status</th>
              <th>Summary</th>
              <th className="admin-th-right">Preview</th>
            </tr>
          </thead>
          <tbody>
            {publicPages.map((page) => (
              <tr key={page.path}>
                <td className="admin-cell-primary" data-label="Page">
                  <strong>{page.name}</strong>
                </td>
                <td className="admin-mono-cell" data-label="Route">{page.path}</td>
                <td data-label="Status">
                  <span className="admin-status admin-status--published">
                    {page.status}
                  </span>
                </td>
                <td data-label="Summary">{page.note}</td>
                <td className="admin-td-right admin-cell-actions" data-label="Preview">
                  <div className="admin-row-actions">
                    <Link className="admin-inline-link" to={page.path}>
                      View ↗
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ProfileView() {
  const { state, updateProfile } = useAdminStore()
  const [form, setForm] = useState(state.profile)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    try {
      await updateProfile(form)
      setSaved(true)
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Profile changes could not be saved.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="admin-card admin-panel admin-form" onSubmit={handleSubmit}>
      <div className="admin-panel-header">
        <div>
          <p className="admin-eyebrow">Configuration</p>
          <h2 className="admin-panel-title">Profile details</h2>
        </div>
      </div>

      <div className="admin-form-grid">
        <label className="admin-field">
          <span>Display Name</span>
          <input
            onChange={(e) => {
              setSaved(false)
              setForm({ ...form, fullName: e.target.value })
            }}
            type="text"
            value={form.fullName}
          />
        </label>
        <label className="admin-field">
          <span>Contact Email</span>
          <input
            onChange={(e) => {
              setSaved(false)
              setForm({ ...form, email: e.target.value })
            }}
            type="email"
            value={form.email}
          />
        </label>
        <label className="admin-field">
          <span>Location</span>
          <input
            onChange={(e) => {
              setSaved(false)
              setForm({ ...form, location: e.target.value })
            }}
            type="text"
            value={form.location}
          />
        </label>
        <label className="admin-field">
          <span>Availability Label</span>
          <input
            onChange={(e) => {
              setSaved(false)
              setForm({ ...form, availability: e.target.value })
            }}
            type="text"
            value={form.availability}
          />
        </label>
      </div>

      <label className="admin-field">
        <span>Hero Headline</span>
        <textarea
          onChange={(e) => {
            setSaved(false)
            setForm({ ...form, headline: e.target.value })
          }}
          rows={2}
          value={form.headline}
        />
      </label>

      {saved && (
        <p className="admin-saved-banner" role="status">
          Profile changes saved.
        </p>
      )}
      {error && (
        <p className="admin-alert-banner" role="alert">
          {error}
        </p>
      )}

      <div className="admin-form-actions">
        <button className="admin-btn" disabled={saving} type="submit">
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </div>
    </form>
  )
}

function SettingsView() {
  return null
}

function SecurityView() {
  return (
    <div className="admin-card admin-panel">
      <div className="admin-panel-header">
        <div>
          <p className="admin-eyebrow">Configuration</p>
          <h2 className="admin-panel-title">Security & access checklist</h2>
        </div>
      </div>

      <ul className="admin-activity-list">
        <li className="admin-activity-row">
          <div>
            <strong>Local Workspace Mode</strong>
            <span>
              CMS edits are currently stored in browser localStorage. Connect a backend
              auth layer before deploying public admin routes.
            </span>
          </div>
          <span className="admin-status admin-status--draft">Local</span>
        </li>
        <li className="admin-activity-row">
          <div>
            <strong>Contact Form Spam Protection</strong>
            <span>Honeypot field and minimum submit timing are active on /contact.</span>
          </div>
          <span className="admin-status admin-status--published">Active</span>
        </li>
        <li className="admin-activity-row">
          <div>
            <strong>Database Migrations</strong>
            <span>PostgreSQL migration scripts are configured in package.json (`db:migrate`).</span>
          </div>
          <span className="admin-status admin-status--published">Ready</span>
        </li>
      </ul>
    </div>
  )
}

export default function AdminSectionPage({ section }: { section: SectionKind }) {
  switch (section) {
    case 'overview':
      return <WebsiteOverviewView />
    case 'messages':
      return <MessagesView />
    case 'profile':
      return <ProfileView />
    case 'settings':
      return <SettingsView />
    case 'security':
      return <SecurityView />
    default:
      return <CollectionCrudView collection={section} />
  }
}
