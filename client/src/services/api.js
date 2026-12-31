async function get(path, params = {}) {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v))
  const res = await fetch(`/api/manga${path}?${query}`)
  if (!res.ok) throw new Error('Could not load titles')
  return res.json()
}
export const getHome = () => get('/home')
export const searchManga = (filters) => get('/search', filters)
