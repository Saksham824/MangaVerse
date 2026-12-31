import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import MangaCard from '../components/MangaCard.jsx'
import MangaModal from '../components/MangaModal.jsx'

const filters = [
  ['all', 'All'],
  ['favorite', 'Saved'],
  ['planned', 'Plan to read'],
  ['reading', 'Reading'],
  ['completed', 'Completed'],
  ['dropped', 'Dropped'],
]

export default function Library({
  library,
  libraryError,
  user,
  authAvailable,
  authLoading,
  syncing,
  onOpenAccount,
  onSetStatus,
  onSetProgress,
  onToggleFavorite,
}) {
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  const visibleLibrary = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return library.filter((entry) => {
      const matchesFilter = filter === 'all'
        || (filter === 'favorite' ? entry.favorite : entry.status === filter)
      if (!matchesFilter) return false
      if (!normalizedQuery) return true
      const manga = entry.manga
      const titles = [
        manga.title?.english,
        manga.title?.romaji,
        manga.title?.native,
      ].filter(Boolean)
      return titles.some((title) => title.toLowerCase().includes(normalizedQuery))
    })
  }, [library, filter, query])

  return (
    <div className="library-page">
      <header className="page-header">
        <div className="page-heading">
          <span className="page-eyebrow">
            <span className="page-eyebrow-mark" />
            Your collection
          </span>
          <h1>My <span>Library</span></h1>
          <p>
            {library.length} {library.length === 1 ? 'title' : 'titles'} in your collection
            {user ? ` · Synced to ${user.email}` : ' · Saved on this device'}
          </p>
        </div>
        <div className={`library-sync-status ${syncing ? 'is-syncing' : ''}`} role="status">
          <span className="page-status-dot" />
          {syncing ? 'Syncing your library' : user ? 'Account synced' : 'Private to this device'}
        </div>
      </header>

      {libraryError && <p role="alert">{libraryError}</p>}

      {authLoading ? (
        <section className="library-empty" aria-live="polite">
          <span className="library-empty-icon" aria-hidden="true">◷</span>
          <h2>Loading your collection</h2>
          <p>Checking your account and saved titles…</p>
        </section>
      ) : (
      <>
      <div className="library-toolbar">
        <div className="library-filters" aria-label="Filter saved titles">
          {filters.map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={filter === value ? 'active' : ''}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="search-field library-search">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
            <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            aria-label="Search saved titles"
            placeholder="Search your library"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {library.length === 0 ? (
        <section className="library-empty">
          <span className="library-empty-icon" aria-hidden="true">▤</span>
          <h2>{user ? 'Your collection is ready' : 'Start building your collection'}</h2>
          <p>
            {user
              ? 'Your account is signed in, but no titles have been saved yet. Add a favorite or choose a reading status on any title.'
              : 'Save titles on this device without an account. Sign in anytime to sync your collection across devices.'}
          </p>
          <div className="library-empty-actions">
            <Link className="library-discover-link" to="/">Discover manga</Link>
            {!user && (
              <button
                className="library-account-link"
                type="button"
                onClick={onOpenAccount}
              >
                {authAvailable ? 'Sign in / Create account' : 'Set up account sync'}
              </button>
            )}
          </div>
        </section>
      ) : visibleLibrary.length === 0 ? (
        <section className="library-empty">
          <span className="library-empty-icon" aria-hidden="true">⌕</span>
          <h2>No titles found</h2>
          <p>Try a different filter or search, or clear your search to see your full collection.</p>
        </section>
      ) : (
        <section>
          <h2>
            {filters.find(([value]) => value === filter)?.[1]} collection
            <span className="library-result-count">{visibleLibrary.length}</span>
          </h2>
          <div className="grid library-grid">
            {visibleLibrary.map((entry) => (
              <div className="library-item" key={entry.manga.id}>
                <MangaCard manga={entry.manga} onOpen={setSelected} />
                <div className="library-item-actions">
                  <select
                    aria-label={`Reading status for ${entry.manga.title?.english || entry.manga.title?.romaji || 'title'}`}
                    value={entry.status || ''}
                    onChange={(event) => onSetStatus(entry.manga, event.target.value)}
                  >
                    <option value="">No status</option>
                    <option value="planned">Plan to read</option>
                    <option value="reading">Reading</option>
                    <option value="completed">Completed</option>
                    <option value="dropped">Dropped</option>
                  </select>
                  <span className="library-progress">{entry.progress || 0} ch.</span>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(entry.manga)}
                    aria-pressed={entry.favorite}
                  >
                    {entry.favorite ? '♥ Saved' : '♡ Save'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {selected && (
        <MangaModal
          manga={selected}
          libraryEntry={library.find((entry) => entry.manga.id === selected.id)}
          onSetStatus={onSetStatus}
          onSetProgress={onSetProgress}
          onToggleFavorite={onToggleFavorite}
          onClose={() => setSelected(null)}
        />
      )}
      </>
      )}
    </div>
  )
}
