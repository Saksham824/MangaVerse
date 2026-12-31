const FIELDS = `id title{english romaji native} coverImage{medium large extraLarge} bannerImage genres
  averageScore countryOfOrigin description format status startDate{year} chapters volumes
  externalLinks{url site type}`
const cache = new Map()

async function anilist(query, variables = {}) {
  const body = JSON.stringify({ query, variables })
  const hit = cache.get(body)
  if (hit && Date.now() - hit.time < 10 * 60 * 1000) return hit.data
  const res = await fetch('https://graphql.anilist.co', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
  })
  if (!res.ok) throw new Error(`AniList returned ${res.status}`)
  const { data } = await res.json()
  if (cache.size > 200) cache.clear()
  cache.set(body, { data, time: Date.now() })
  return data
}

const list = (args, page = '1') => `Page(page:${page},perPage:18){pageInfo{hasNextPage} media(type:MANGA,isAdult:false,${args}){${FIELDS}}}`

export async function home(req, res, next) {
  try {
    const d = await anilist(`{
      manga:${list('countryOfOrigin:"JP",sort:TRENDING_DESC')}
      manhwa:${list('countryOfOrigin:"KR",sort:TRENDING_DESC')}
      popular:${list('sort:POPULARITY_DESC')}
      latest:${list('status:RELEASING,popularity_greater:500,sort:START_DATE_DESC')}
    }`)
    res.json(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.media])))
  } catch (e) { next(e) }
}

export async function search(req, res, next) {
  try {
    const { q, genre, country } = req.query
    const requestedPage = Number.parseInt(req.query.page, 10)
    const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
    // only send the filters the reader actually chose
    const chosen = [
      q && ['search', 'String', String(q).slice(0, 80)],
      genre && ['genre', 'String', String(genre)],
      country && ['countryOfOrigin', 'CountryCode', String(country)],
    ].filter(Boolean)
    const defs = chosen.map(([n, t]) => `$${n}:${t}`).join(',')
    const args = chosen.map(([n]) => `${n}:$${n}`).concat('sort:POPULARITY_DESC').join(',')
    const d = await anilist(`query${defs ? `(${defs},$page:Int!)` : '($page:Int!)'}{result:${list(args, '$page')}}`,
      { ...Object.fromEntries(chosen.map(([n, , v]) => [n, v])), page })
    res.json({ media: d.result.media, hasNextPage: d.result.pageInfo.hasNextPage })
  } catch (e) { next(e) }
}
