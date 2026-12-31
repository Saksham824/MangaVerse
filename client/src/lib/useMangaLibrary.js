import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase.js'
import { defaultAppearancePalette, isAppearancePalette } from './appearance.js'

const GUEST_KEY = 'mangaverse-library'
const USER_KEY_PREFIX = 'mangaverse-library:'
const statuses = new Set(['planned', 'reading', 'completed', 'dropped'])

function storageKey(user) {
  return user ? `${USER_KEY_PREFIX}${user.id}` : GUEST_KEY
}

function readLibrary(key) {
  const value = localStorage.getItem(key)
  if (!value) return []
  const parsed = JSON.parse(value)
  if (!Array.isArray(parsed)) throw new Error('Saved library data is invalid')
  return parsed
}

function mergeLibraries(primary, secondary) {
  const entries = new Map()
  for (const entry of [...primary, ...secondary]) {
    const id = entry?.manga?.id
    if (!id) continue
    const current = entries.get(id)
    if (!current || Date.parse(entry.updatedAt || '') >= Date.parse(current.updatedAt || '')) {
      entries.set(id, entry)
    }
  }
  return [...entries.values()]
}

function toDatabaseRow(entry, userId) {
  return {
    user_id: userId,
    manga_id: entry.manga.id,
    status: entry.status,
    favorite: entry.favorite,
    progress: entry.progress,
    manga: entry.manga,
    updated_at: entry.updatedAt,
  }
}

export default function useMangaLibrary() {
  const [library, setLibrary] = useState([])
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(Boolean(supabase))
  const [theme, setTheme] = useState('dark')
  const [palette, setPalette] = useState(defaultAppearancePalette)
  const [libraryError, setLibraryError] = useState('')
  const [syncing, setSyncing] = useState(false)
  const themeSyncUser = useRef(null)
  const paletteSyncUser = useRef(null)

  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem('mangaverse-theme')
      if (storedTheme === 'light' || storedTheme === 'dark') setTheme(storedTheme)
      const storedPalette = localStorage.getItem('mangaverse-palette')
      if (isAppearancePalette(storedPalette)) setPalette(storedPalette)
      setLibrary(readLibrary(GUEST_KEY))
    } catch (error) {
      setLibraryError(`Could not read saved preferences: ${error.message}`)
    }
  }, [])

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return undefined
    }
    let active = true
    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (error) throw error
        if (active) {
          setUser(data.session?.user || null)
          setAuthLoading(false)
        }
      })
      .catch((error) => {
        if (active) {
          setLibraryError(`Could not restore your account session: ${error.message}`)
          setAuthLoading(false)
        }
      })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
      setAuthLoading(false)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let active = true
    const key = storageKey(user)
    try {
      setLibrary(readLibrary(key))
      if (!user) return () => { active = false }
    } catch (error) {
      setLibraryError(`Could not read your saved library: ${error.message}`)
      return () => { active = false }
    }

    setSyncing(true)
    supabase
      .from('manga_library')
      .select('manga_id,status,favorite,progress,manga,updated_at')
      .eq('user_id', user.id)
      .then(async ({ data, error }) => {
        if (error) throw error
        const remote = data.map((row) => ({
          manga: row.manga,
          status: row.status,
          favorite: row.favorite,
          progress: row.progress,
          updatedAt: row.updated_at,
        }))
        const guest = readLibrary(GUEST_KEY)
        const merged = mergeLibraries(remote, [...readLibrary(key), ...guest])
        if (!active) return
        setLibrary(merged)
        localStorage.setItem(key, JSON.stringify(merged))
        if (guest.length) {
          const { error: saveError } = await supabase
            .from('manga_library')
            .upsert(merged.map((entry) => toDatabaseRow(entry, user.id)), { onConflict: 'user_id,manga_id' })
          if (saveError) throw saveError
          localStorage.removeItem(GUEST_KEY)
        }
        if (active) setLibraryError('')
      })
      .catch((error) => {
        if (active) setLibraryError(`Could not sync your library: ${error.message}`)
      })
      .finally(() => {
        if (active) setSyncing(false)
      })

    return () => { active = false }
  }, [user])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.setAttribute('content', theme === 'dark' ? '#08090e' : '#f4f3f2')
    try {
      localStorage.setItem('mangaverse-theme', theme)
    } catch (error) {
      setLibraryError(`Could not save your theme preference: ${error.message}`)
    }
    if (user && supabase) {
      if (themeSyncUser.current !== user.id) {
        themeSyncUser.current = user.id
        return
      }
      if (user.user_metadata?.mangaverseTheme === theme) return
      supabase.auth.updateUser({ data: { mangaverseTheme: theme } })
        .then(({ error }) => {
          if (error) setLibraryError(`Could not sync your theme preference: ${error.message}`)
        })
    }
  }, [theme, user])

  useEffect(() => {
    document.documentElement.dataset.palette = palette
    try {
      localStorage.setItem('mangaverse-palette', palette)
    } catch (error) {
      setLibraryError(`Could not save your appearance preference: ${error.message}`)
    }
    if (user && supabase) {
      if (paletteSyncUser.current !== user.id) {
        paletteSyncUser.current = user.id
        return
      }
      if (user.user_metadata?.mangaversePalette === palette) return
      supabase.auth.updateUser({ data: { mangaversePalette: palette } })
        .then(({ error }) => {
          if (error) setLibraryError(`Could not sync your appearance preference: ${error.message}`)
        })
    }
  }, [palette, user])

  useEffect(() => {
    const savedTheme = user?.user_metadata?.mangaverseTheme
    if (savedTheme === 'light' || savedTheme === 'dark') setTheme(savedTheme)
    else if (user && supabase) {
      supabase.auth.updateUser({ data: { mangaverseTheme: theme } })
        .then(({ error }) => {
          if (error) setLibraryError(`Could not sync your theme preference: ${error.message}`)
        })
    }
    const savedPalette = user?.user_metadata?.mangaversePalette
    if (isAppearancePalette(savedPalette)) setPalette(savedPalette)
    else if (user && supabase) {
      supabase.auth.updateUser({ data: { mangaversePalette: palette } })
        .then(({ error }) => {
          if (error) setLibraryError(`Could not sync your appearance preference: ${error.message}`)
        })
    }
  }, [user])

  const updateEntry = useCallback(async (manga, updates) => {
    const existing = library.find((entry) => entry.manga.id === manga.id)
    const entry = {
      manga,
      status: updates.status === undefined ? (existing?.status || null) : updates.status,
      favorite: updates.favorite === undefined ? Boolean(existing?.favorite) : updates.favorite,
      progress: updates.progress === undefined ? (existing?.progress || 0) : updates.progress,
      updatedAt: new Date().toISOString(),
    }
    if (entry.status && !statuses.has(entry.status)) throw new Error('Choose a valid reading status')
    if (!Number.isInteger(entry.progress) || entry.progress < 0) throw new Error('Chapter progress must be a non-negative whole number')
    const next = entry.status || entry.favorite || entry.progress > 0
      ? [...library.filter((item) => item.manga.id !== manga.id), entry]
      : library.filter((item) => item.manga.id !== manga.id)
    setLibrary(next)
    setLibraryError('')
    try {
      localStorage.setItem(storageKey(user), JSON.stringify(next))
    } catch (error) {
      setLibraryError(`Could not save your library locally: ${error.message}`)
    }

    if (!user || !supabase) return
    setSyncing(true)
    try {
      const result = entry.status || entry.favorite || entry.progress > 0
        ? await supabase.from('manga_library').upsert(toDatabaseRow(entry, user.id), { onConflict: 'user_id,manga_id' })
        : await supabase.from('manga_library').delete().eq('user_id', user.id).eq('manga_id', manga.id)
      if (result.error) throw result.error
    } catch (error) {
      setLibraryError(`Could not sync this title: ${error.message}`)
    } finally {
      setSyncing(false)
    }
  }, [library, user])

  const setStatus = useCallback((manga, status) => (
    updateEntry(manga, { status: status || null })
  ), [updateEntry])

  const setProgress = useCallback((manga, progress) => (
    updateEntry(manga, { progress })
  ), [updateEntry])

  const toggleFavorite = useCallback((manga) => {
    const existing = library.find((entry) => entry.manga.id === manga.id)
    return updateEntry(manga, { favorite: !existing?.favorite })
  }, [library, updateEntry])

  const toggleTheme = useCallback(() => {
    setTheme((current) => current === 'dark' ? 'light' : 'dark')
  }, [])

  const signIn = useCallback((email, password) => {
    if (!supabase) throw new Error('Add your Supabase URL and anon key to client/.env to enable accounts')
    return supabase.auth.signInWithPassword({ email, password })
  }, [])

  const signUp = useCallback((email, password) => {
    if (!supabase) throw new Error('Add your Supabase URL and anon key to client/.env to enable accounts')
    return supabase.auth.signUp({ email, password })
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) {
      setLibraryError(`Could not sign out: ${error.message}`)
      throw error
    }
  }, [])

  return {
    library,
    user,
    authLoading,
    theme,
    palette,
    syncing,
    libraryError,
    authAvailable: Boolean(supabase),
    setStatus,
    setProgress,
    toggleFavorite,
    toggleTheme,
    setPalette,
    signIn,
    signUp,
    signOut,
  }
}
