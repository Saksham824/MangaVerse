import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getHome, searchManga } from '../services/api.js'
import Hero from '../components/Hero.jsx'
import FilterDropdown from '../components/FilterDropdown.jsx'
import MangaCard from '../components/MangaCard.jsx'
import MangaModal from '../components/MangaModal.jsx'

const genres = ['Action','Adventure','Comedy','Drama','Fantasy','Horror','Mystery','Romance','Sci-Fi','Slice of Life','Sports','Supernatural']
const rows = [['trending','Trending manga','manga'],['manhwa','Trending manhwa','manhwa'],['popular','All-time popular','popular'],['latest','New releases','latest']]

export default function Home({ library, libraryError, onSetStatus, onSetProgress, onToggleFavorite }) {
  const location = useLocation()
  const [home, setHome] = useState(null)
  const [filters, setFilters] = useState({ q: '', genre: '', country: '' })
  const [feed, setFeed] = useState({ items: [], page: 0, hasNextPage: false, loading: false, error: '' })
  const [selected, setSelected] = useState(null)
  const [homeError, setHomeError] = useState('')
  const [recommendations, setRecommendations] = useState([])
  const [recommendationGenre, setRecommendationGenre] = useState('')
  const [recommendationError, setRecommendationError] = useState('')
  const filtering = Boolean(filters.q || filters.genre || filters.country)
  const requestId = useRef(0)
  const loadingMore = useRef(false)
  const sentinel = useRef(null)

  useEffect(() => {
    const sectionId = location.hash.slice(1)
    if (!sectionId) return undefined

    const frame = requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
    })
    return () => cancelAnimationFrame(frame)
  }, [location.hash, home])

  useEffect(() => { getHome().then(setHome).catch((e) => setHomeError(e.message)) }, [])
  useEffect(() => {
    let stale = false
    const currentRequest = ++requestId.current
    loadingMore.current = false
    setFeed({ items: [], page: 0, hasNextPage: false, loading: true, error: '' })
    const loadFirstPage = () => {
      searchManga({ ...filters, page: 1 })
        .then((data) => {
          if (!stale) setFeed({ items: data.media, page: 1, hasNextPage: data.hasNextPage, loading: false, error: '' })
        })
        .catch((e) => {
          if (!stale) setFeed({ items: [], page: 0, hasNextPage: false, loading: false, error: e.message })
        })
    }
    const timer = filtering ? setTimeout(loadFirstPage, 400) : null
    if (!filtering) loadFirstPage()
    return () => {
      stale = true
      if (timer) clearTimeout(timer)
      if (requestId.current === currentRequest) requestId.current++
    }
  }, [filters, filtering])

  const loadMore = useCallback(async () => {
    if ((feed.page > 0 && !feed.hasNextPage) || feed.loading || loadingMore.current) return
    loadingMore.current = true
    const currentRequest = requestId.current
    const nextPage = feed.page + 1
    setFeed((current) => ({ ...current, loading: true, error: '' }))
    try {
      const data = await searchManga({ ...filters, page: nextPage })
      if (requestId.current !== currentRequest) return
      setFeed((current) => ({
        items: [...current.items, ...data.media.filter((item) => !current.items.some((existing) => existing.id === item.id))],
        page: nextPage,
        hasNextPage: data.hasNextPage,
        loading: false,
        error: '',
      }))
    } catch (e) {
      if (requestId.current === currentRequest) setFeed((current) => ({ ...current, loading: false, error: e.message }))
    } finally {
      loadingMore.current = false
    }
  }, [feed, filters])

  useEffect(() => {
    const target = sentinel.current
    if (!target || !feed.hasNextPage || feed.loading || feed.page === 0 || feed.error) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) loadMore() },
      { rootMargin: '500px' }
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [feed, loadMore])

  useEffect(() => {
    const genreCounts = new Map()
    for (const entry of library) {
      for (const genre of entry.manga.genres || []) {
        genreCounts.set(genre, (genreCounts.get(genre) || 0) + 1)
      }
    }
    const topGenre = [...genreCounts].sort((a, b) => b[1] - a[1])[0]?.[0]
    if (!topGenre) {
      setRecommendations([])
      setRecommendationGenre('')
      setRecommendationError('')
      return
    }
    let stale = false
    setRecommendationGenre(topGenre)
    searchManga({ genre: topGenre, page: 1 })
      .then((data) => {
        if (stale) return
        const savedIds = new Set(library.map((entry) => entry.manga.id))
        setRecommendations(data.media.filter((manga) => !savedIds.has(manga.id)))
        setRecommendationError('')
      })
      .catch((error) => {
        if (!stale) setRecommendationError(error.message)
      })
    return () => { stale = true }
  }, [library])

  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value })
  const cards = (list) => list.map((m) => <MangaCard key={m.id} manga={m} onOpen={setSelected} />)
  const featuredManga = home
    ? [...new Map(home.manga.map((manga) => [String(manga.id), manga])).values()].slice(0, 5)
    : []
  const recommendationSection = (
    <section className="recommendations">
      <h2>{recommendationGenre ? `Picked for your ${recommendationGenre} taste` : 'For your next read'}</h2>
      {recommendationError && <p role="alert">Could not load recommendations: {recommendationError}</p>}
      {!recommendationGenre && <p>Save titles to your library to get recommendations matched to your favorite genres.</p>}
      {recommendationGenre && recommendations.length > 0 && <div className="grid">{cards(recommendations)}</div>}
      {recommendationGenre && !recommendationError && recommendations.length === 0 && <p>No new recommendations for this genre yet.</p>}
    </section>
  )
  const infiniteSection = (
    <section className="infinite-feed">
      <h2>{filtering ? 'Results' : 'Discover more'}</h2>
      {feed.items.length > 0 && <div className="grid">{cards(feed.items)}</div>}
      {feed.loading && feed.page === 0 && <p>{filtering ? 'Searching…' : 'Loading titles…'}</p>}
      {!feed.loading && !feed.error && feed.page > 0 && feed.items.length === 0 && <p>No titles match. Try another name or genre.</p>}
      {feed.error && (
        <p role="alert">
          Could not load titles. <button type="button" onClick={loadMore}>Try again</button>
        </p>
      )}
      {feed.loading && feed.page > 0 && <p className="infinite-status" aria-live="polite">Loading more titles…</p>}
      {!feed.hasNextPage && feed.page > 0 && !feed.error && feed.items.length > 0 && <p className="infinite-status">You’ve reached the end.</p>}
      {feed.hasNextPage && <div className="infinite-sentinel" ref={sentinel} aria-hidden="true" />}
    </section>
  )

  return (
    <div id="top" className="home-page">
      

      <div className="filters">
        <label className="search-field">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
            <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <input type="search" aria-label="Search titles" placeholder="Search manga or manhwa" value={filters.q} onChange={set('q')} />
        </label>
        <FilterDropdown
          label="Genre"
          value={filters.genre}
          options={[{ value: '', label: 'All genres' }, ...genres.map((genre) => ({ value: genre, label: genre }))]}
          onChange={(value) => setFilters({ ...filters, genre: value })}
        />
        <FilterDropdown
          label="Type"
          value={filters.country}
          options={[
            { value: '', label: 'All types' },
            { value: 'JP', label: 'Manga' },
            { value: 'KR', label: 'Manhwa' },
          ]}
          onChange={(value) => setFilters({ ...filters, country: value })}
        />
      </div>
      {homeError && <p role="alert">{homeError}. Check that the server is running, then reload.</p>}
      {libraryError && <p role="alert">{libraryError}</p>}
      {!filtering && (!home ? (!homeError && <p>Loading titles…</p>) : (
        <>
          {featuredManga.length > 0 && <Hero mangas={featuredManga} onOpen={setSelected} />}
          {rows.map(([id, label, key]) => (
            <section key={id} id={id}><h2>{label}</h2><div className="row">{cards(home[key])}</div></section>
          ))}
        </>
      ))}
      {filtering ? (
        infiniteSection
      ) : (
        <>{recommendationSection}{infiniteSection}</>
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
    </div>
  )
}
