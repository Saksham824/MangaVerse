import { useState } from 'react'
import './AccountDialog.css'

export default function AccountDialog({ user, authAvailable, signIn, signUp, signOut, onClose }) {
  const [mode, setMode] = useState('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const result = mode === 'sign-in'
        ? await signIn(email, password)
        : await signUp(email, password)
      if (result.error) throw result.error
      if (mode === 'sign-up' && !result.data.session) {
        setMessage('Account created. Check your email to confirm it, then sign in.')
        return
      }
      onClose()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      onClose()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <div className="account-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="account-dialog" role="dialog" aria-modal="true" aria-labelledby="account-title">
        <button className="account-close" type="button" aria-label="Close account dialog" onClick={onClose}>×</button>
        <span className="account-eyebrow">MANGAVERSE ACCOUNT</span>
        <h2 id="account-title">{user ? 'Your account' : mode === 'sign-in' ? 'Welcome back' : 'Create an account'}</h2>
        {user ? (
          <>
            <p className="account-description">Signed in as {user.email}. Your library and appearance preferences are synced to your account.</p>
            <button className="account-primary" type="button" onClick={handleSignOut}>Sign out</button>
          </>
        ) : !authAvailable ? (
          <p className="account-description">Account sync needs Supabase configuration. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to <code>client/.env</code>, then run <code>client/supabase-schema.sql</code> in your Supabase SQL editor.</p>
        ) : (
          <form className="account-form" onSubmit={handleSubmit}>
            <p className="account-description">{mode === 'sign-in' ? 'Sign in to sync your manga library and appearance preferences.' : 'Create an account to keep your library and appearance across devices.'}</p>
            <label>Email<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label>Password<input type="password" autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'} minLength="8" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            {message && <p className="account-message" role="alert">{message}</p>}
            <button className="account-primary" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'sign-in' ? 'Sign in' : 'Create account'}</button>
            <button className="account-switch" type="button" onClick={() => { setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in'); setMessage('') }}>
              {mode === 'sign-in' ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
            </button>
          </form>
        )}
        {message && user && <p className="account-message" role="alert">{message}</p>}
      </section>
    </div>
  )
}
