'use client'

import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import {
  MEDIA_FOLDERS,
  useAdminStore,
  type AdminMediaAsset,
  type MediaFileType,
  type MediaFolder,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { detectMediaFileType, resolveUploadMimeType } from '@/lib/media-upload'

type SortOption = 'newest' | 'oldest' | 'name' | 'size'
type ViewMode = 'grid' | 'list'

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function isSupportedAssetFile(file: File): boolean {
  const mime = resolveUploadMimeType(file)
  return mime.startsWith('image/') || mime === 'application/pdf'
}

function readAssetDimensions(file: File): Promise<string> {
  if (resolveUploadMimeType(file) === 'application/pdf') {
    return Promise.resolve('PDF Document')
  }
  const objectUrl = URL.createObjectURL(file)
  return new Promise((resolve) => {
    const image = new Image()
    const finish = (dimensions: string) => {
      URL.revokeObjectURL(objectUrl)
      resolve(dimensions)
    }
    image.onload = () => {
      finish(`${image.naturalWidth} × ${image.naturalHeight}`)
    }
    image.onerror = () => finish('Unknown')
    image.src = objectUrl
  })
}

export default function AdminMediaPage() {
  const {
    state,
    createMediaAsset,
    replaceMediaAsset,
    updateMediaAsset,
    deleteMediaAsset,
  } = useAdminStore()
  const toast = useAdminToast()

  const uploadInputRef = useRef<HTMLInputElement>(null)
  const replaceInputRef = useRef<HTMLInputElement>(null)
  const detailsSectionRef = useRef<HTMLElement>(null)

  const [query, setQuery] = useState('')
  const [folderFilter, setFolderFilter] = useState<'All' | MediaFolder>('All')
  const [typeFilter, setTypeFilter] = useState<'All' | MediaFileType>('All')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [isDragging, setIsDragging] = useState(false)
  const [uploadingCount, setUploadingCount] = useState(0)
  const [uploadError, setUploadError] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(
    state.media[0]?.id ?? null,
  )
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  function getUsageLocations(asset: AdminMediaAsset): string[] {
    const locations: string[] = []
    const url = asset.url
    state.projects.forEach((p) => {
      if (
        p.coverImage === url ||
        p.architectureImage === url ||
        p.gallery.includes(url)
      ) {
        locations.push(`Project: ${p.title}`)
      }
    })
    state.labs.forEach((l) => {
      if (l.diagramImage === url || l.screenshots.includes(url)) {
        locations.push(`Lab: ${l.title}`)
      }
    })
    state.articles.forEach((a) => {
      if (a.coverImage === url) {
        locations.push(`Article: ${a.title}`)
      }
    })
    state.experiences.forEach((e) => {
      if (e.companyLogo === url) {
        locations.push(`Experience: ${e.position}`)
      }
    })
    state.education.forEach((ed) => {
      if (ed.schoolLogo === url) {
        locations.push(`Education: ${ed.institution}`)
      }
    })
    state.skills.forEach((s) => {
      if (s.icon === url) {
        locations.push(`Skill: ${s.name}`)
      }
    })
    state.certificates.forEach((c) => {
      if (c.mediaAssetId === asset.id || c.previewUrl === url) {
        locations.push(`Certificate: ${c.title}`)
      }
    })
    state.settings.techLogos?.forEach((t) => {
      if (t.imageUrl === url) {
        locations.push(`Tech Logo: ${t.name}`)
      }
    })
    if (
      state.profile.photoMediaId === asset.id ||
      state.profile.photoUrl === url ||
      url === '/art/portrait-placeholder.svg'
    ) {
      locations.push('Profile: Photo')
    }
    if (
      state.profile.resumeMediaId === asset.id ||
      state.profile.resumeFileUrl === url
    ) {
      locations.push('Profile: Resume PDF')
    }
    if (
      state.settings.logoUrl === url ||
      state.settings.faviconUrl === url ||
      state.settings.ogImageUrl === url ||
      state.settings.lanyardPhotoUrl === url ||
      state.settings.aboutPhotoUrl === url
    ) {
      locations.push('Settings / Branding')
    }
    return locations
  }

  async function handleFiles(files: FileList | File[]) {
    const targetFolder: MediaFolder =
      folderFilter === 'All' ? 'Projects' : folderFilter
    const selectedFiles = Array.from(files)
    const supportedFiles = selectedFiles.filter(isSupportedAssetFile)
    setUploadError(
      supportedFiles.length === selectedFiles.length
        ? ''
        : 'Only image and PDF files can be uploaded here.',
    )
    setUploadingCount((count) => count + supportedFiles.length)
    await Promise.all(
      supportedFiles.map(async (file) => {
        try {
          const dimensions = await readAssetDimensions(file)
          const created = await createMediaAsset(
            {
              fileName: file.name,
              url: '',
              folder: targetFolder,
              fileType: detectMediaFileType(file),
              sizeBytes: file.size,
              dimensions,
            },
            file,
          )
          setSelectedId(created.id)
        } catch (error) {
          setUploadError(
            error instanceof Error ? error.message : 'Media upload failed.',
          )
        } finally {
          setUploadingCount((count) => Math.max(0, count - 1))
        }
      }),
    )
  }

  function handleUploadChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) {
      void handleFiles(event.target.files)
      event.target.value = ''
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    if (event.dataTransfer.files?.length) {
      void handleFiles(event.dataTransfer.files)
    }
  }

  async function handleReplaceChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !selected) return
    if (!isSupportedAssetFile(file)) {
      setUploadError('Only image or PDF files can replace a media asset.')
      return
    }

    setUploadError('')
    try {
      const dimensions = await readAssetDimensions(file)
      await replaceMediaAsset(selected.id, file, dimensions)
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : 'Media replacement failed.',
      )
    }
  }

  async function handleCopyUrl(asset: AdminMediaAsset) {
    try {
      await navigator.clipboard.writeText(asset.url)
      setCopiedId(asset.id)
      window.setTimeout(() => setCopiedId(null), 2000)
    } catch {
      setCopiedId(null)
    }
  }

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = state.media
    .filter((asset) => {
      const matchesFolder =
        folderFilter === 'All' || asset.folder === folderFilter
      const matchesType =
        typeFilter === 'All' || asset.fileType === typeFilter
      const matchesQuery =
        !normalizedQuery ||
        asset.fileName.toLowerCase().includes(normalizedQuery) ||
        asset.folder.toLowerCase().includes(normalizedQuery) ||
        asset.url.toLowerCase().includes(normalizedQuery)
      return matchesFolder && matchesType && matchesQuery
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.fileName.localeCompare(b.fileName)
      if (sortBy === 'size') return b.sizeBytes - a.sizeBytes
      if (sortBy === 'oldest') return a.uploadedAt.localeCompare(b.uploadedAt)
      return b.uploadedAt.localeCompare(a.uploadedAt)
    })

  const selected =
    filtered.find((asset) => asset.id === selectedId) ?? filtered[0] ?? null
  const selectedUsage = selected ? getUsageLocations(selected) : []

  function handleSelectAsset(id: string) {
    setSelectedId(id)
    setConfirmDeleteOpen(false)
    if (window.innerWidth <= 860) {
      requestAnimationFrame(() => {
        detailsSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        })
      })
    }
  }

  async function handleDeleteSelected() {
    if (!selected) return
    const target = selected
    try {
      await deleteMediaAsset(target.id)
      setConfirmDeleteOpen(false)
      setSelectedId(null)
      toast.success('Media deleted', `“${target.fileName}” was removed.`)
    } catch (err) {
      toast.error(
        'Delete failed',
        err instanceof Error ? err.message : 'Could not delete media asset.',
      )
    }
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Media Library</h2>
          <p className="admin-section-desc">
            Upload, organize, inspect, and copy Vercel Blob URLs for portfolio images, diagrams, and PDFs.
          </p>
        </div>
        <div className="admin-header-btns">
          <input
            accept="image/*,application/pdf,.pdf"
            aria-label="Upload media files"
            className="sr-only"
            multiple
            onChange={handleUploadChange}
            ref={uploadInputRef}
            type="file"
          />
          <button
            className="admin-btn"
            onClick={() => uploadInputRef.current?.click()}
            type="button"
          >
            + Upload Media
          </button>
        </div>
      </div>

      <div
        className={`admin-dropzone${isDragging ? ' is-dragging' : ''}`}
        onDragLeave={() => setIsDragging(false)}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDrop={handleDrop}
      >
        <p>
          Drag and drop image or PDF files here, or{' '}
          <button
            className="admin-inline-btn"
            onClick={() => uploadInputRef.current?.click()}
            type="button"
          >
            browse your computer
          </button>
          .
        </p>
        <span className="admin-mono-meta">
          Uploads into: {folderFilter === 'All' ? 'Projects' : folderFilter} · SVG, PNG, JPEG, WebP, GIF, AVIF · max 10 MB
        </span>
        {uploadingCount > 0 && (
          <p role="status">
            Uploading {uploadingCount} image{uploadingCount === 1 ? '' : 's'}…
          </p>
        )}
        {uploadError && (
          <p className="form-error" role="alert">
            {uploadError}
          </p>
        )}
      </div>

      <div className="admin-card admin-panel">
        <div
          aria-label="Filter media by folder"
          className="admin-filter-row admin-folder-tabs"
          role="group"
        >
          {(['All', ...MEDIA_FOLDERS] as const).map((folder) => (
            <button
              aria-pressed={folderFilter === folder}
              className={`admin-chip${folderFilter === folder ? ' is-active' : ''}`}
              key={folder}
              onClick={() => setFolderFilter(folder)}
              type="button"
            >
              {folder}
            </button>
          ))}
        </div>

        <div className="admin-toolbar">
          <div className="admin-search-wrap">
            <label className="sr-only" htmlFor="admin-media-search">
              Search media files
            </label>
            <input
              className="admin-search-input"
              id="admin-media-search"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search files by name, folder, or path..."
              type="search"
              value={query}
            />
          </div>

          <div className="admin-select-group">
            <label className="sr-only" htmlFor="admin-media-type">
              Filter by file type
            </label>
            <select
              className="admin-select"
              id="admin-media-type"
              onChange={(e) =>
                setTypeFilter(e.target.value as 'All' | MediaFileType)
              }
              value={typeFilter}
            >
              <option value="All">All Types</option>
              <option value="SVG">SVG</option>
              <option value="PNG">PNG</option>
              <option value="JPEG">JPEG</option>
              <option value="WebP">WebP</option>
              <option value="GIF">GIF</option>
              <option value="PDF">PDF</option>
            </select>

            <label className="sr-only" htmlFor="admin-media-sort">
              Sort assets
            </label>
            <select
              className="admin-select"
              id="admin-media-sort"
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              value={sortBy}
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="name">Sort: Name (A–Z)</option>
              <option value="size">Sort: Size (Largest)</option>
            </select>

            <div aria-label="View mode" className="admin-filter-row" role="group">
              <button
                aria-pressed={viewMode === 'grid'}
                className={`admin-chip${viewMode === 'grid' ? ' is-active' : ''}`}
                onClick={() => setViewMode('grid')}
                type="button"
              >
                Grid
              </button>
              <button
                aria-pressed={viewMode === 'list'}
                className={`admin-chip${viewMode === 'list' ? ' is-active' : ''}`}
                onClick={() => setViewMode('list')}
                type="button"
              >
                List
              </button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="admin-notif-empty">
            No media assets match your current filters.
          </p>
        ) : viewMode === 'grid' ? (
          <div className="admin-media-grid">
            {filtered.map((asset) => {
              const isSelected = selected?.id === asset.id
              return (
                <button
                  aria-pressed={isSelected}
                  className={`admin-media-tile${isSelected ? ' is-selected' : ''}`}
                  key={asset.id}
                  onClick={() => handleSelectAsset(asset.id)}
                  type="button"
                >
                  <div className="admin-media-thumb">
                    {asset.fileType === 'PDF' ? (
                      <div className="cert-pdf-preview">
                        <span className="mono-label">PDF</span>
                      </div>
                    ) : (
                      <img alt={asset.fileName} src={asset.url} />
                    )}
                  </div>
                  <div className="admin-media-caption">
                    <strong>{asset.fileName}</strong>
                    <span>
                      {asset.folder} · {asset.fileType}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table admin-table--responsive">
              <thead>
                <tr>
                  <th>Preview</th>
                  <th>File Name</th>
                  <th>Folder</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Dimensions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((asset) => {
                  const isSelected = selected?.id === asset.id
                  return (
                    <tr
                      className={isSelected ? 'admin-row-selected' : undefined}
                      key={asset.id}
                      onClick={() => handleSelectAsset(asset.id)}
                    >
                      <td className="admin-thumb-cell" data-label="Preview">
                        <div className="admin-thumb">
                          {asset.fileType === 'PDF' ? (
                            <span className="mono-label">PDF</span>
                          ) : (
                            <img alt={asset.fileName} src={asset.url} />
                          )}
                        </div>
                      </td>
                      <td className="admin-cell-primary" data-label="File Name">
                        <strong>{asset.fileName}</strong>
                      </td>
                      <td data-label="Folder">{asset.folder}</td>
                      <td className="admin-mono-cell" data-label="Type">{asset.fileType}</td>
                      <td className="admin-mono-cell" data-label="Size">
                        {formatBytes(asset.sizeBytes)}
                      </td>
                      <td className="admin-mono-cell" data-label="Dimensions">{asset.dimensions}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <section
          aria-labelledby="selected-asset-heading"
          className="admin-card admin-panel"
          ref={detailsSectionRef}
        >
          <div className="admin-panel-header">
            <div>
              <p className="admin-eyebrow">Selected Asset Details</p>
              <h2 className="admin-panel-title" id="selected-asset-heading">
                {selected.fileName}
              </h2>
            </div>
            <span className="admin-mono-meta">
              Uploaded {selected.uploadedAt}
            </span>
          </div>

          <div className="admin-asset-details-grid">
            <div className="admin-asset-preview">
              {selected.fileType === 'PDF' ? (
                <div className="cert-pdf-preview">
                  <span className="mono-label">PDF DOCUMENT</span>
                  <strong>{selected.fileName}</strong>
                  <a
                    className="admin-btn admin-btn--outline admin-btn--sm"
                    href={selected.url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Open PDF ↗
                  </a>
                </div>
              ) : (
                <img alt={selected.fileName} src={selected.url} />
              )}
            </div>

            <div className="admin-asset-info">
              <dl className="admin-asset-meta-grid">
                <div>
                  <dt className="admin-eyebrow">Type</dt>
                  <dd>{selected.fileType}</dd>
                </div>
                <div>
                  <dt className="admin-eyebrow">Size</dt>
                  <dd>{formatBytes(selected.sizeBytes)}</dd>
                </div>
                <div>
                  <dt className="admin-eyebrow">Dimensions</dt>
                  <dd>{selected.dimensions}</dd>
                </div>
                <div>
                  <dt className="admin-eyebrow">Folder</dt>
                  <dd>
                    <select
                      aria-label="Move asset to folder"
                      className="admin-select admin-select--compact"
                      onChange={(e) =>
                        updateMediaAsset(selected.id, {
                          folder: e.target.value as MediaFolder,
                        })
                      }
                      value={selected.folder}
                    >
                      {MEDIA_FOLDERS.map((folder) => (
                        <option key={folder} value={folder}>
                          {folder}
                        </option>
                      ))}
                    </select>
                  </dd>
                </div>
              </dl>

              <div className="admin-asset-url-row">
                <span className="admin-eyebrow">URL</span>
                <code className="admin-asset-url">
                  {selected.url.startsWith('data:')
                    ? `${selected.url.slice(0, 64)}…`
                    : selected.url}
                </code>
              </div>

              <div className="admin-asset-usage">
                <span className="admin-eyebrow">Used In</span>
                {selectedUsage.length === 0 ? (
                  <p className="admin-mono-meta">Unused asset — safe to delete</p>
                ) : (
                  <ul className="admin-preview-list">
                    {selectedUsage.map((loc) => (
                      <li key={loc}>{loc}</li>
                    ))}
                  </ul>
                )}
              </div>

              <input
                accept="image/*,application/pdf,.pdf"
                aria-label="Replace selected media asset"
                className="sr-only"
                onChange={handleReplaceChange}
                ref={replaceInputRef}
                type="file"
              />

              {confirmDeleteOpen ? (
                <div className="admin-confirm-bar">
                  <div>
                    <strong>Delete “{selected.fileName}”?</strong>
                    <span>
                      {selectedUsage.length > 0
                        ? `Warning: currently referenced in ${selectedUsage.length} place(s).`
                        : 'This asset is currently unused.'}
                    </span>
                  </div>
                  <div className="admin-form-actions">
                    <button
                      className="admin-btn admin-btn--danger"
                      onClick={handleDeleteSelected}
                      type="button"
                    >
                      Confirm Delete
                    </button>
                    <button
                      className="admin-btn admin-btn--outline"
                      onClick={() => setConfirmDeleteOpen(false)}
                      type="button"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="admin-form-actions">
                  <button
                    className="admin-btn"
                    onClick={() => handleCopyUrl(selected)}
                    type="button"
                  >
                    {copiedId === selected.id ? 'Copied URL' : 'Copy URL'}
                  </button>
                  <button
                    className="admin-btn admin-btn--outline"
                    onClick={() => replaceInputRef.current?.click()}
                    type="button"
                  >
                    Replace
                  </button>
                  <button
                    className="admin-btn admin-btn--outline"
                    onClick={() => setConfirmDeleteOpen(true)}
                    type="button"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
