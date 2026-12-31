
import { useState } from 'react'
import './MangaCard.css'

const types = {
  JP: 'Manga',
  KR: 'Manhwa',
  CN: 'Manhua',
}

export default function MangaCard({ manga, onOpen }) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)

  if (!manga) return null

  const title =
    manga.title?.english ||
    manga.title?.romaji ||
    manga.title?.native ||
    'Untitled Series'

  const type = types[manga.countryOfOrigin] || 'Comic'

  const coverSources = [
    [manga.coverImage?.medium, 230],
    [manga.coverImage?.large, 460],
    [manga.coverImage?.extraLarge, 800],
  ].filter(([url], index, sources) =>
    url && sources.findIndex(([candidate]) => candidate === url) === index
  )
  const cover = coverSources[0]?.[0]
  const coverSrcSet = coverSources.length > 1
    ? coverSources.map(([url, width]) => `${url} ${width}w`).join(', ')
    : undefined

  const score = manga.averageScore
    ? (manga.averageScore / 10).toFixed(1)
    : null

  const handleOpen = () => {
    onOpen?.(manga)
  }

  return (
    <button
      className="manga-card"
      onClick={handleOpen}
      type="button"
      aria-label={`Explore ${title}`}
    >
      {/* Cover */}
      <span className="manga-card-art">

        {/* Loading skeleton */}
        {cover && !imageLoaded && !imageError && (
          <span className="manga-card-skeleton" />
        )}

        {/* Cover Image */}
        {cover && !imageError ? (
          <img
            className={`manga-card-image ${imageLoaded ? 'loaded' : ''}`}
            src={cover}
            srcSet={coverSrcSet}
            sizes="(max-width: 560px) 39vw, (max-width: 1000px) 22vw, 180px"
            alt={`${title} cover`}
            loading="lazy"
            fetchpriority="low"
            decoding="async"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
          />
        ) : (
          <span className="manga-card-placeholder">
            <span>MV</span>
            <small>NO COVER AVAILABLE</small>
          </span>
        )}

        {/* Image overlay */}
        <span className="manga-card-overlay" />

        {/* Type badge */}
        <span className="manga-card-type">
          <span className="manga-card-type-dot" />
          {type}
        </span>

        {/* Rating */}
        {score && (
          <span className="manga-card-rating">
            <span aria-hidden="true">★</span>
            {score}
          </span>
        )}

        {/* Hover action */}
        <span className="manga-card-open" aria-hidden="true">
          ↗
        </span>

        {/* Bottom cover decoration */}
        <span className="manga-card-cover-bottom">
          <span>DISCOVER SERIES</span>
        </span>
      </span>

      {/* Information */}
      <span className="manga-card-info">
        <strong className="manga-card-title">
          {title}
        </strong>

        <span className="manga-card-meta">
          <span>{type}</span>

          {score && (
            <>
              <span className="manga-card-meta-dot">•</span>
              <span className="manga-card-score">
                ★ {score}/10
              </span>
            </>
          )}
        </span>
      </span>
    </button>
  )
}
