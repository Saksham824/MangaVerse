
import { useEffect, useRef } from 'react'
import './MangaModal.css'

const types = {
  JP: 'Manga',
  KR: 'Manhwa',
  CN: 'Manhua',
}

export default function MangaModal({ manga, libraryEntry, onSetStatus, onSetProgress, onToggleFavorite, onClose }) {
  const ref = useRef(null)

  const title =
    manga?.title?.english ||
    manga?.title?.romaji ||
    manga?.title?.native ||
    'Untitled Series'

  const cover =
    manga?.coverImage?.large ||
    manga?.coverImage?.medium ||
    manga?.coverImage?.extraLarge

  const genres = manga?.genres || []

  const links =
    manga?.externalLinks?.filter(
      (link) =>
        (link.type === 'STREAMING' || link.type === 'INFO') &&
        link.url
    ) || []

  const description = manga?.description
    ?.replace(/<[^>]*>/g, ' ')
    .replace(/&#039;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()

  const score = manga?.averageScore
    ? (manga.averageScore / 10).toFixed(1)
    : null

  const type = types[manga?.countryOfOrigin] || 'Comic'

  const year = manga?.startDate?.year

  const metadata = [
    manga?.format && {
      label: 'Format',
      value: manga.format.replace(/_/g, ' '),
    },
    manga?.status && {
      label: 'Status',
      value: manga.status.replace(/_/g, ' '),
    },
    year && {
      label: 'Released',
      value: year,
    },
    manga?.chapters != null && {
      label: 'Chapters',
      value: manga.chapters,
    },
    manga?.volumes != null && {
      label: 'Volumes',
      value: manga.volumes,
    },
  ].filter(Boolean)

  useEffect(() => {
    const dialog = ref.current

    if (dialog && !dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog?.open) {
        dialog.close()
      }
    }
  }, [])

  const handleClose = () => {
    if (ref.current?.open) {
      ref.current.close()
    }
  }

  const handleDialogClick = (event) => {
    if (event.target === ref.current) {
      handleClose()
    }
  }

  if (!manga) return null

  return (
    <dialog
      ref={ref}
      className="manga-dialog"
      aria-labelledby="manga-dialog-title"
      onClose={onClose}
      onClick={handleDialogClick}
    >
      <div className="manga-dialog-content">

        {/* =================================
            CINEMATIC HERO
        ================================== */}

        <div
          className="manga-dialog-hero"
          style={
            cover
              ? { '--modal-cover': `url("${cover}")` }
              : undefined
          }
        >
          <div className="manga-dialog-background" />
          <div className="manga-dialog-overlay" />

          {/* Close */}
          <button
            className="manga-dialog-close"
            onClick={handleClose}
            type="button"
            aria-label="Close details"
            autoFocus
          >
            ×
          </button>

          {/* Hero content */}
          <div className="manga-dialog-intro">

            {/* Cover */}
            <div className="manga-dialog-poster">
              {cover ? (
                <img
                  className="manga-dialog-cover"
                  src={cover}
                  alt={`${title} cover`}
                  loading="lazy"
                  fetchpriority="high"
                  decoding="async"
                />
              ) : (
                <div className="manga-dialog-cover manga-dialog-cover-empty">
                  MV
                </div>
              )}

              <span className="manga-dialog-poster-label">
                FEATURED SERIES
              </span>
            </div>

            {/* Heading */}
            <div className="manga-dialog-heading">

              <div className="manga-dialog-kicker">
                <span className="manga-dialog-kicker-line" />
                MANGAVERSE / SERIES DETAILS
              </div>

              <h2 id="manga-dialog-title">
                {title}
              </h2>

              {manga.title?.native && (
                <p className="manga-dialog-native-title">
                  {manga.title.native}
                </p>
              )}

              {/* Badges */}
              <div className="manga-dialog-badges">

                <span className="manga-dialog-type">
                  {type}
                </span>

                {score && (
                  <span className="manga-dialog-score">
                    <span aria-hidden="true">★</span>
                    {score}
                    <span className="manga-dialog-rating-out-of">
                      / 10
                    </span>
                  </span>
                )}

                {manga.status && (
                  <span className="manga-dialog-status">
                    {manga.status.replace(/_/g, ' ')}
                  </span>
                )}

              </div>

              {/* Quick information */}
              <div className="manga-dialog-quick-info">
                {year && <span>{year}</span>}

                {year && manga.format && (
                  <span className="manga-dialog-separator">•</span>
                )}

                {manga.format && (
                  <span>{manga.format.replace(/_/g, ' ')}</span>
                )}

                {manga.chapters != null && (
                  <>
                    <span className="manga-dialog-separator">•</span>
                    <span>{manga.chapters} Chapters</span>
                  </>
                )}
              </div>

            </div>
          </div>

          <div className="manga-dialog-hero-bottom">
            <span>DISCOVER THE STORY</span>
            <span className="manga-dialog-hero-line" />
            <span>MV / 001</span>
          </div>
        </div>

        {/* =================================
            MAIN BODY
        ================================== */}

        <div className="manga-dialog-body">

          <div className="manga-library-controls">
            <button type="button" onClick={() => onToggleFavorite(manga)} aria-pressed={Boolean(libraryEntry?.favorite)}>
              {libraryEntry?.favorite ? '♥ Remove favorite' : '♡ Add to favorites'}
            </button>
            <label>
              Reading status
              <select value={libraryEntry?.status || ''} onChange={(event) => onSetStatus(manga, event.target.value)}>
                <option value="">Not started</option>
                <option value="planned">Plan to read</option>
                <option value="reading">Reading</option>
                <option value="completed">Completed</option>
                <option value="dropped">Dropped</option>
              </select>
            </label>
            <label>
              Chapters read
              <input
                type="number"
                min="0"
                max={manga.chapters || undefined}
                value={libraryEntry?.progress || 0}
                onChange={(event) => {
                  if (event.target.validity.valid) onSetProgress(manga, Number(event.target.value))
                }}
              />
            </label>
          </div>

          {/* Genres */}
          {genres.length > 0 && (
            <div className="manga-dialog-genres-section">
              <span className="manga-dialog-section-label">
                GENRES
              </span>

              <div className="manga-dialog-genres">
                {genres.map((genre) => (
                  <span
                    className="manga-dialog-genre"
                    key={genre}
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Synopsis */}
          <section
            className="manga-dialog-section"
            aria-labelledby="manga-synopsis-title"
          >
            <div className="manga-dialog-section-heading">
              <div>
                <span className="manga-dialog-section-label">
                  THE STORY
                </span>

                <h3 id="manga-synopsis-title">
                  Synopsis
                </h3>
              </div>

              <span className="manga-dialog-section-number">
                01
              </span>
            </div>

            <p className="manga-dialog-description">
              {description || 'No description available for this series yet.'}
            </p>
          </section>

          {/* Metadata */}
          {metadata.length > 0 && (
            <section className="manga-dialog-section">
              <div className="manga-dialog-section-heading">
                <div>
                  <span className="manga-dialog-section-label">
                    SERIES INFORMATION
                  </span>

                  <h3>Details</h3>
                </div>

                <span className="manga-dialog-section-number">
                  02
                </span>
              </div>

              <dl className="manga-dialog-metadata">
                {metadata.map(({ label, value }) => (
                  <div
                    className="manga-dialog-metadata-item"
                    key={label}
                  >
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* External links */}
          {links.length > 0 && (
            <section className="manga-dialog-section">
              <div className="manga-dialog-section-heading">
                <div>
                  <span className="manga-dialog-section-label">
                    EXPLORE FURTHER
                  </span>

                  <h3>External Links</h3>
                </div>

                <span className="manga-dialog-section-number">
                  03
                </span>
              </div>

              <div className="manga-dialog-links">
                {links.map((link) => (
                  <a
                    className="manga-dialog-link"
                    key={`${link.url}-${link.site}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="manga-dialog-link-icon">
                      ↗
                    </span>

                    <span className="manga-dialog-link-content">
                      <strong>
                        {link.type === 'STREAMING'
                          ? 'Read / Watch'
                          : 'More Information'}
                      </strong>

                      <small>{link.site}</small>
                    </span>

                    <span className="manga-dialog-link-arrow">
                      →
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Footer */}
          <div className="manga-dialog-footer">
            <span>
              MANGAVERSE
            </span>

            <span>
              YOUR NEXT STORY STARTS HERE.
            </span>
          </div>

        </div>
      </div>
    </dialog>
  )
}
