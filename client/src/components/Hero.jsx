
import { useEffect, useState } from 'react'
import './Hero.css'

const getTitle = (manga) =>
  manga.title?.english ||
  manga.title?.romaji ||
  manga.title?.native ||
  'Untitled Series'

export default function Hero({ mangas = [], onOpen }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [loadedImageId, setLoadedImageId] = useState(null)
  const [failedImageId, setFailedImageId] = useState(null)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(preference.matches)
    updatePreference()
    preference.addEventListener('change', updatePreference)
    return () => preference.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    if (mangas.length < 2 || isHovered || isFocused || reducedMotion) return undefined
    const timer = setTimeout(() => {
      setActiveIndex((current) => (current + 1) % mangas.length)
    }, 6000)
    return () => clearTimeout(timer)
  }, [activeIndex, isFocused, isHovered, mangas.length, reducedMotion])

  if (!mangas.length) return null

  const manga = mangas[activeIndex % mangas.length]
  const title = getTitle(manga)
  const image =
    manga.bannerImage ||
    manga.coverImage?.large ||
    manga.coverImage?.extraLarge ||
    manga.coverImage?.medium
  const coverSet = manga.bannerImage
    ? undefined
    : [
        manga.coverImage?.large && `${manga.coverImage.large} 460w`,
        manga.coverImage?.extraLarge && `${manga.coverImage.extraLarge} 800w`,
      ].filter(Boolean).join(', ') || undefined

  const genres = manga.genres?.slice(0, 4) || []

  const synopsis = manga.description
    ?.replace(/<[^>]*>/g, '')
    .replace(/&#039;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .trim()

  const rating = manga.averageScore
    ? (manga.averageScore / 10).toFixed(1)
    : null

  const format =
    manga.countryOfOrigin === 'KR'
      ? 'MANHWA'
      : manga.countryOfOrigin === 'CN'
        ? 'MANHUA'
        : 'MANGA'

  const handleExplore = () => {
    onOpen?.(manga)
  }

  const setSlide = (index) => {
    setActiveIndex((index + mangas.length) % mangas.length)
  }

  return (
    <section
      className="feature-hero"
      aria-label="Featured manga carousel"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false)
      }}
    >
      {image && failedImageId !== manga.id ? (
        <img
          key={manga.id}
          className={`feature-hero-background ${loadedImageId === manga.id ? 'loaded' : ''}`}
          src={image}
          srcSet={coverSet}
          sizes="(max-width: 680px) 100vw, (max-width: 1000px) 80vw, 1500px"
          alt=""
          aria-hidden="true"
          loading={activeIndex === 0 ? 'eager' : 'lazy'}
          fetchpriority={activeIndex === 0 ? 'high' : 'auto'}
          decoding="async"
          onLoad={() => setLoadedImageId(manga.id)}
          onError={() => setFailedImageId(manga.id)}
        />
      ) : (
        <div className="feature-hero-background feature-hero-background-fallback" />
      )}

      <div className="feature-hero-content" key={manga.id}>
        <div className="feature-hero-eyebrow">
          <span className="feature-hero-eyebrow-mark" />
          <span>Editor's spotlight</span>
        </div>

        <h1 className="feature-hero-title">{title}</h1>

        {genres.length > 0 && (
          <ul className="feature-hero-genres" aria-label="Genres">
            {genres.map((genre, index) => (
              <li className="feature-hero-genre" key={`${genre}-${index}`}>
                {genre}
              </li>
            ))}
          </ul>
        )}

        {synopsis && (
          <p className="feature-hero-description">{synopsis}</p>
        )}

        <div className="feature-hero-meta">
          {rating && (
            <span className="feature-hero-rating">
              <span className="feature-hero-star" aria-hidden="true">★</span>
              <span>{rating}</span>
              <span className="feature-hero-rating-label">/ 10</span>
            </span>
          )}

          {rating && <span className="feature-hero-meta-divider" aria-hidden="true" />}

          <span className="feature-hero-format">{format}</span>

          {manga.status && (
            <>
              <span className="feature-hero-meta-divider" aria-hidden="true" />
              <span className="feature-hero-status">
                {manga.status.replaceAll('_', ' ').toLowerCase()}
              </span>
            </>
          )}
        </div>

        <div className="feature-hero-actions">
          <button
            className="feature-hero-action"
            onClick={handleExplore}
            type="button"
          >
            <span>Explore series</span>
            <span className="feature-hero-action-icon" aria-hidden="true">↗</span>
          </button>
          <span className="feature-hero-caption">Your next great read starts here</span>
        </div>
      </div>

      {mangas.length > 1 && (
        <div className="feature-hero-carousel-controls" role="group" aria-label="Featured manga navigation">
          <button type="button" aria-label="Previous featured manga" onClick={() => setSlide(activeIndex - 1)}>←</button>
          <button type="button" aria-label="Next featured manga" onClick={() => setSlide(activeIndex + 1)}>→</button>
        </div>
      )}

      <div className="feature-hero-footer">
        <span>CURATED FOR MANGA LOVERS</span>
        <span className="feature-hero-footer-line" />
        {mangas.length > 1 && (
          <div className="feature-hero-pagination" role="group" aria-label="Choose featured manga">
            {mangas.map((featured, index) => (
              <button
                key={index}
                type="button"
                className={index === activeIndex ? 'active' : ''}
                aria-label={`Show ${getTitle(featured)}`}
                aria-pressed={index === activeIndex}
                onClick={() => setSlide(index)}
              />
            ))}
          </div>
        )}
        <span>{String(activeIndex + 1).padStart(2, '0')} / FEATURED</span>
      </div>
    </section>
  )
}
