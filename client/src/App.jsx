import Sidebar from './components/Sidebar.jsx'
import AccountDialog from './components/AccountDialog.jsx'
import Home from './pages/Home.jsx'
import Library from './pages/Library.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import { useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import useMangaLibrary from './lib/useMangaLibrary.js'

export default function App() {
  const [accountOpen, setAccountOpen] = useState(false)
  const account = useMangaLibrary()

  return (
    <BrowserRouter>
      <div className="shell">
        <Sidebar
          user={account.user}
          theme={account.theme}
          palette={account.palette}
          syncing={account.syncing}
          onOpenAccount={() => setAccountOpen(true)}
          onSignOut={() => account.signOut().catch(() => {})}
          onToggleTheme={account.toggleTheme}
          onChangePalette={account.setPalette}
        />
        <main>
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  library={account.library}
                  libraryError={account.libraryError}
                  onSetStatus={account.setStatus}
                  onSetProgress={account.setProgress}
                  onToggleFavorite={account.toggleFavorite}
                />
              }
            />
            <Route
              path="/library"
              element={
                <Library
                  library={account.library}
                  libraryError={account.libraryError}
                  user={account.user}
                  authAvailable={account.authAvailable}
                  authLoading={account.authLoading}
                  syncing={account.syncing}
                  onOpenAccount={() => setAccountOpen(true)}
                  onSetStatus={account.setStatus}
                  onSetProgress={account.setProgress}
                  onToggleFavorite={account.toggleFavorite}
                />
              }
            />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/my-library" element={<Navigate to="/library" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="site-footer">
          <div className="site-footer-inner">
            <Link to="/" className="site-footer-brand">Manga<span>Verse</span></Link>
            <p>A home for your next favorite story.</p>
            <nav aria-label="Footer navigation">
              <Link to="/about">About</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/library">My Library</Link>
            </nav>
            <small>© {new Date().getFullYear()} MangaVerse</small>
          </div>
        </footer>
        {accountOpen && (
          <AccountDialog
            user={account.user}
            authAvailable={account.authAvailable}
            signIn={account.signIn}
            signUp={account.signUp}
            signOut={account.signOut}
            onClose={() => setAccountOpen(false)}
          />
        )}
      </div>
    </BrowserRouter>
  )
}
