import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { appearancePalettes } from '../lib/appearance.js'
import './Sidebar.css'

const links = [
  ['top', 'Home', 'M3 10.5 12 3l9 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-9ZM9 21v-6h6v6'],
  ['trending', 'Trending', 'M3 17l6-6 4 4 8-9M15 6h6v6'],
  ['popular', 'Popular', 'M12 3.5l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3.5Z'],
  ['latest', 'New Releases', 'M12 8v4l2.8 1.8M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z'],
  ['/library', 'My Library', 'M5 4.5h14v16H5zM8 8h8M8 12h8M8 16h5'],
  ['/about', 'About', 'M12 16v-4m0-4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z'],
  ['/contact', 'Contact', 'M4 5h16v14H4zM4 7l8 6 8-6'],
]

function SidebarIcon({ path }) {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}

export default function Sidebar({ user, theme, palette, syncing, onOpenAccount, onSignOut, onToggleTheme, onChangePalette }) {
  const [activeSection, setActiveSection] = useState('top')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection(location.pathname)
      return undefined
    }

    const sections = links
      .filter(([id]) => !id.startsWith('/'))
      .map(([id]) => document.getElementById(id))
      .filter(Boolean)

    if (!sections.length) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActiveSection(visible.target.id)
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.15, 0.3, 0.5, 0.75] }
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [location.pathname])

  useEffect(() => {
    document.body.classList.toggle('sidebar-menu-open', mobileOpen)
    return () => document.body.classList.remove('sidebar-menu-open')
  }, [mobileOpen])

  const handleNavigation = (id) => {
    setActiveSection(id)
    setMobileOpen(false)
  }

  return (
    <>
      <button
        className={`sidebar-mobile-toggle ${mobileOpen ? 'is-open' : ''}`}
        type="button"
        aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((current) => !current)}
      >
        <span />
        <span />
        <span />
      </button>
      {mobileOpen && (
        <button
          className="sidebar-overlay"
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <nav className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`} aria-label="Main navigation">
        <Link className="logo" to="/#top" aria-label="MangaVerse home" onClick={() => handleNavigation('top')}>
          <img className="logo-image" src="/images/mangaverse-logo.png" alt="MangaVerse" />
        </Link>
        <div className="sidebar-divider" />
        <span className="sidebar-label">EXPLORE</span>
        <div className="sidebar-links">
          {links.map(([id, label, icon]) => {
            const isRoute = id.startsWith('/')
            const isActive = isRoute ? location.pathname === id : activeSection === id
            return (
              <Link
                key={id}
                to={isRoute ? id : `/#${id}`}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavigation(id)}
              >
                <span className="sidebar-link-indicator" />
                <SidebarIcon path={icon} />
                <span className="sidebar-link-text">{label}</span>
                {id === 'latest' && <span className="sidebar-new">NEW</span>}
                <svg className="sidebar-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </Link>
            )
          })}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <div className="sidebar-promo-icon" aria-hidden="true">✦</div>
            <div className="sidebar-promo-content">
              <strong>Discover more</strong>
              <span>Your next obsession awaits.</span>
            </div>
          </div>
          <div className="sidebar-appearance">
            <button
              className="sidebar-action sidebar-appearance-toggle"
              type="button"
              aria-expanded={appearanceOpen}
              aria-controls="sidebar-palette-options"
              onClick={() => setAppearanceOpen((current) => !current)}
            >
              <span aria-hidden="true">◉</span>
              <span className="sidebar-appearance-label">Appearance</span>
              <span className="sidebar-appearance-current">
                {appearancePalettes.find((option) => option.id === palette)?.label}
              </span>
              <span className={`sidebar-appearance-chevron ${appearanceOpen ? 'is-open' : ''}`} aria-hidden="true">⌄</span>
            </button>
            {appearanceOpen && (
              <div className="sidebar-palette-options" id="sidebar-palette-options" aria-label="Choose a color palette">
                {appearancePalettes.map((option) => (
                  <button
                    className="sidebar-palette-option"
                    key={option.id}
                    type="button"
                    aria-pressed={palette === option.id}
                    onClick={() => onChangePalette(option.id)}
                  >
                    <span className="sidebar-palette-swatch" style={{ '--palette-color': option.color }} aria-hidden="true" />
                    <span>{option.label}</span>
                    {palette === option.id && <span className="sidebar-palette-check" aria-hidden="true">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="sidebar-actions">
            <button className="sidebar-action" type="button" onClick={onToggleTheme}>
              <span aria-hidden="true">{theme === 'dark' ? '☼' : '☾'}</span>
              {theme === 'dark' ? 'Light theme' : 'Dark theme'}
            </button>
            <button className="sidebar-action" type="button" onClick={user ? onSignOut : onOpenAccount}>
              <span aria-hidden="true">{user ? '↪' : '◎'}</span>
              <span className="sidebar-action-text">{user?.email || 'Sign in / Sync'}</span>
            </button>
          </div>
          <div className="sidebar-footer">
            <span className="sidebar-status-dot" />
            <span>{syncing ? 'Syncing library…' : user ? 'Library synced' : 'Saved on this device'}</span>
          </div>
        </div>
      </nav>
    </>
  )
}
