'use client'

import { useState } from 'react'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import { useAdminStore, type CmsMessage } from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'

type MessageTab = 'Inbox' | 'Unread' | 'Archived' | 'Spam'

export default function AdminMessagesPage() {
  const {
    state,
    toggleMessageRead,
    markMessageRead,
    toggleMessageArchive,
    toggleMessageSpam,
    deleteMessage,
  } = useAdminStore()
  const toast = useAdminToast()

  const [activeTab, setActiveTab] = useState<MessageTab>('Inbox')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(
    state.messages.find((m) => !m.archived && !m.spam)?.id ?? null,
  )
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [busyAction, setBusyAction] = useState(false)

  const unreadCount = state.messages.filter(
    (m) => !m.read && !m.archived && !m.spam,
  ).length
  const archivedCount = state.messages.filter((m) => m.archived && !m.spam).length
  const spamCount = state.messages.filter((m) => m.spam).length

  const normalizedQuery = query.trim().toLowerCase()

  const visibleMessages = state.messages.filter((msg) => {
    const matchesTab =
      activeTab === 'Inbox'
        ? !msg.archived && !msg.spam
        : activeTab === 'Unread'
          ? !msg.read && !msg.archived && !msg.spam
          : activeTab === 'Archived'
            ? msg.archived && !msg.spam
            : msg.spam

    const matchesQuery =
      !normalizedQuery ||
      msg.name.toLowerCase().includes(normalizedQuery) ||
      msg.email.toLowerCase().includes(normalizedQuery) ||
      msg.subject.toLowerCase().includes(normalizedQuery) ||
      msg.body.toLowerCase().includes(normalizedQuery)

    return matchesTab && matchesQuery
  })

  const selected: CmsMessage | null =
    visibleMessages.find((m) => m.id === selectedId) ?? visibleMessages[0] ?? null

  function handleSelectMessage(msg: CmsMessage) {
    setSelectedId(msg.id)
    setMobileDetailOpen(true)
    setConfirmDeleteOpen(false)
    if (!msg.read) {
      void markMessageRead(msg.id, true).catch(() => {})
    }
  }

  async function handleConfirmDelete() {
    if (!selected || busyAction) return
    const target = selected
    setBusyAction(true)
    try {
      await deleteMessage(target.id)
      setConfirmDeleteOpen(false)
      setSelectedId(null)
      setMobileDetailOpen(false)
      toast.success('Message deleted', `“${target.subject}” was removed.`)
    } catch (err) {
      toast.error(
        'Delete failed',
        err instanceof Error ? err.message : 'Could not delete message.',
      )
    } finally {
      setBusyAction(false)
    }
  }

  async function handleToggleArchive(msg: CmsMessage) {
    if (busyAction) return
    setBusyAction(true)
    try {
      await toggleMessageArchive(msg.id)
      toast.success(
        msg.archived ? 'Message restored to Inbox' : 'Message archived',
        msg.subject,
      )
    } catch (err) {
      toast.error(
        'Action failed',
        err instanceof Error ? err.message : 'Please try again.',
      )
    } finally {
      setBusyAction(false)
    }
  }

  async function handleToggleRead(msg: CmsMessage) {
    if (busyAction) return
    setBusyAction(true)
    try {
      await toggleMessageRead(msg.id)
      toast.info(msg.read ? 'Marked as unread' : 'Marked as read', msg.subject)
    } catch (err) {
      toast.error(
        'Action failed',
        err instanceof Error ? err.message : 'Please try again.',
      )
    } finally {
      setBusyAction(false)
    }
  }

  async function handleToggleSpam(msg: CmsMessage) {
    if (busyAction) return
    setBusyAction(true)
    try {
      await toggleMessageSpam(msg.id)
      toast.info(msg.spam ? 'Removed from spam' : 'Marked as spam', msg.subject)
    } catch (err) {
      toast.error(
        'Action failed',
        err instanceof Error ? err.message : 'Please try again.',
      )
    } finally {
      setBusyAction(false)
    }
  }

  const tabs: { key: MessageTab; label: string }[] = [
    { key: 'Inbox', label: 'Inbox' },
    { key: 'Unread', label: `Unread (${unreadCount})` },
    { key: 'Archived', label: `Archived (${archivedCount})` },
    { key: 'Spam', label: `Spam (${spamCount})` },
  ]

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Communication</p>
          <h2>Messages</h2>
          <p className="admin-section-desc">
            Review and respond to recruiter inquiries and portfolio messages.
          </p>
        </div>
        <span className="admin-status admin-status--draft">
          {unreadCount} Unread
        </span>
      </div>

      <div className="admin-card admin-panel">
        <div className="admin-toolbar admin-messages-toolbar">
          <div aria-label="Message folders" className="admin-filter-row" role="group">
            {tabs.map((tab) => (
              <button
                aria-pressed={activeTab === tab.key}
                className={`admin-chip${activeTab === tab.key ? ' is-active' : ''}`}
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key)
                  setMobileDetailOpen(false)
                  setConfirmDeleteOpen(false)
                }}
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="admin-search-wrap">
            <label className="sr-only" htmlFor="admin-messages-search">
              Search messages
            </label>
            <input
              className="admin-search-input"
              id="admin-messages-search"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sender, email, subject, or body..."
              type="search"
              value={query}
            />
          </div>
        </div>

        <div
          className={`admin-two-col admin-messages-grid${mobileDetailOpen && selected ? ' is-mobile-detail-open' : ''}`}
        >
          <div className="admin-messages-list-pane">
            <div className="admin-panel-header">
              <p className="admin-eyebrow">Sender List</p>
              <span className="admin-mono-meta">
                {visibleMessages.length} message{visibleMessages.length === 1 ? '' : 's'}
              </span>
            </div>

            {visibleMessages.length === 0 ? (
              <p className="admin-notif-empty">
                No messages in {activeTab.toLowerCase()}.
              </p>
            ) : (
              <ul className="admin-message-list">
                {visibleMessages.map((msg) => (
                  <li key={msg.id}>
                    <button
                      className={`admin-message-item${selected?.id === msg.id ? ' is-selected' : ''}${!msg.read ? ' is-unread' : ''}`}
                      onClick={() => handleSelectMessage(msg)}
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

          <div className="admin-messages-detail-pane">
            {selected ? (
              <div className="admin-message-detail">
                <button
                  className="admin-mobile-back-btn"
                  onClick={() => setMobileDetailOpen(false)}
                  type="button"
                >
                  ← Back to Messages
                </button>
                <div className="admin-panel-header">
                  <div>
                    <p className="admin-eyebrow">Message Details</p>
                    <h3 className="admin-panel-title">{selected.subject}</h3>
                  </div>
                  <div className="admin-filter-row">
                    <span
                      className={`admin-status ${selected.read ? 'admin-status--archived' : 'admin-status--draft'}`}
                    >
                      {selected.read ? 'Read' : 'Unread'}
                    </span>
                    {selected.archived && (
                      <span className="admin-status admin-status--archived">
                        Archived
                      </span>
                    )}
                    {selected.spam && (
                      <span className="admin-status admin-status--archived">
                        Spam
                      </span>
                    )}
                  </div>
                </div>

                <dl className="admin-message-sender-grid">
                  <div>
                    <dt className="admin-eyebrow">From</dt>
                    <dd>{selected.name}</dd>
                  </div>
                  <div>
                    <dt className="admin-eyebrow">Email</dt>
                    <dd>
                      <a
                        className="admin-inline-link"
                        href={`mailto:${selected.email}`}
                      >
                        {selected.email}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="admin-eyebrow">Received</dt>
                    <dd className="admin-mono-meta">{selected.receivedAt}</dd>
                  </div>
                </dl>

                <p className="admin-message-body">{selected.body}</p>

                {confirmDeleteOpen ? (
                  <div className="admin-confirm-bar" role="alertdialog" aria-label="Confirm message deletion">
                    <div>
                      <strong>Delete message from {selected.name}?</strong>
                      <span>This permanently removes the message from your inbox.</span>
                    </div>
                    <div className="admin-form-actions">
                      <AdminSubmitButton
                        idleLabel="Confirm Delete"
                        isSubmitting={busyAction}
                        loadingLabel="Deleting..."
                        onClick={() => void handleConfirmDelete()}
                        variant="danger"
                      />
                      <button
                        className="admin-btn admin-btn--outline"
                        disabled={busyAction}
                        onClick={() => setConfirmDeleteOpen(false)}
                        type="button"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="admin-form-actions">
                    <a
                      className="admin-btn"
                      href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                    >
                      Reply via Email ↗
                    </a>
                    <button
                      className="admin-btn admin-btn--outline"
                      disabled={busyAction}
                      onClick={() => void handleToggleArchive(selected)}
                      type="button"
                    >
                      {selected.archived ? 'Move to Inbox' : 'Archive'}
                    </button>
                    <button
                      className="admin-btn admin-btn--outline"
                      disabled={busyAction}
                      onClick={() => void handleToggleRead(selected)}
                      type="button"
                    >
                      {selected.read ? 'Mark Unread' : 'Mark Read'}
                    </button>
                    <button
                      className="admin-btn admin-btn--outline"
                      disabled={busyAction}
                      onClick={() => void handleToggleSpam(selected)}
                      type="button"
                    >
                      {selected.spam ? 'Not Spam' : 'Mark Spam'}
                    </button>
                    <button
                      className="admin-btn admin-btn--outline"
                      disabled={busyAction}
                      onClick={() => setConfirmDeleteOpen(true)}
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p className="admin-notif-empty">
                Select a message from the sender list to view details.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
