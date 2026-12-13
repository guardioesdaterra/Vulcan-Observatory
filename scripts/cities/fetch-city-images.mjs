// Lead image of each city's Wikipedia article (pt first, en fallback) + Commons credit data.
// Usage: node scripts/cities/fetch-city-images.mjs && for f in /tmp/city-*.src; do magick $f -resize '1000x>' -quality 80 public/img/cities/$(basename $f .src | sed 's/city-//').webp; done
// -> public/img/cities/<slug>.webp and content/city-photos.json (author, license, Commons page per image)
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs'
// ONLY="City A,City B" fetches just those cities and merges them into the existing content/city-photos.json.
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const UA = { 'user-agent': 'Vulcan-Observatory/1.0 (https://github.com/guardioesdaterra/Vulcan-Observatory; guardioesdaterra@users.noreply.github.com)' }
const CITIES = { 'Caldas': ['Caldas (Minas Gerais)', 'Caldas, Minas Gerais'], 'Poços de Caldas': ['Poços de Caldas', 'Poços de Caldas'], 'Águas da Prata': ['Águas da Prata', 'Águas da Prata'], 'Andradas': ['Andradas', 'Andradas'], 'Santa Rita de Caldas': ['Santa Rita de Caldas', 'Santa Rita de Caldas'], 'São João da Boa Vista': ['São João da Boa Vista', 'São João da Boa Vista'], 'Ibitiura de Minas': ['Ibitiúra de Minas', 'Ibitiúra de Minas'], 'Bandeira do Sul': ['Bandeira do Sul', 'Bandeira do Sul'], 'Divinolândia': ['Divinolândia', 'Divinolândia'], 'Santo Antônio do Jardim': ['Santo Antônio do Jardim', 'Santo Antônio do Jardim'], 'Botelhos': ['Botelhos', 'Botelhos'], 'São Sebastião da Grama': ['São Sebastião da Grama', 'São Sebastião da Grama'], 'Vargem Grande do Sul': ['Vargem Grande do Sul', 'Vargem Grande do Sul'] }
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const strip = (h) => String(h || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim()
const j = async (u) => (await fetch(u, { headers: UA })).json()
async function lead(lang, title) {
  const r = await j(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name|original&titles=${encodeURIComponent(title)}`)
  const p = Object.values(r.query?.pages || {})[0]
  return p?.pageimage ? { file: p.pageimage, page: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent((p.title || title).replace(/ /g, '_'))}`, lang } : null
}
// A flag, coat of arms or locator map is not a photo: if the lead image is one, use the first real photo (jpg) of the article and say so.
const NOT_PHOTO = /bandeira|flag|bras[aã]o|coat|map|mapa|locator|logo|\.svg$|\.png$|\.gif$|brasao|escudo/i
async function firstPhoto(lang, title) {
  const r = await j(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=images&imlimit=60&titles=${encodeURIComponent(title)}`)
  const p = Object.values(r.query?.pages || {})[0]
  const f = (p?.images || []).map((i) => i.title.replace(/^[^:]+:/, '').replace(/ /g, '_')).find((n) => /\.jpe?g$/i.test(n) && !NOT_PHOTO.test(n))
  return f ? { file: f, page: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent((p.title || title).replace(/ /g, '_'))}`, lang, fallback: true } : null
}
async function credit(file) {
  const r = await j(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=1100&titles=${encodeURIComponent('File:' + file)}`)
  const ii = Object.values(r.query?.pages || {})[0]?.imageinfo?.[0]
  if (!ii) return null
  const m = ii.extmetadata || {}
  return { thumb: ii.thumburl, width: ii.thumbwidth, height: ii.thumbheight, commons: ii.descriptionurl, author: strip(m.Artist?.value) || 'Autor não informado', license: strip(m.LicenseShortName?.value) || '', licenseUrl: strip(m.LicenseUrl?.value) || '', title: strip(m.ObjectName?.value) || file }
}
mkdirSync('public/img/cities', { recursive: true })
const out = ONLY.length && existsSync('content/city-photos.json') ? JSON.parse(readFileSync('content/city-photos.json', 'utf8')) : {}
for (const [city, [pt, en]] of Object.entries(CITIES)) {
  if (ONLY.length && !ONLY.includes(city)) continue
  let l = await lead('pt', pt); if (!l) l = await lead('en', en)
  if (!l) { console.log('NO IMAGE', city); continue }
  if (NOT_PHOTO.test(l.file)) { const f = await firstPhoto(l.lang, l.lang === 'pt' ? pt : en); if (f) l = f }
  const c = await credit(l.file)
  if (!c) { console.log('NO COMMONS', city, l.file); continue }
  const bin = Buffer.from(await (await fetch(c.thumb, { headers: UA })).arrayBuffer())
  writeFileSync(`/tmp/city-${slug(city)}.src`, bin) // converted to public/img/cities/<slug>.webp (magick -resize 1000x -quality 80)
  out[city] = { diagram: /\.svg$/i.test(l.file) || undefined, leadFallback: l.fallback || undefined, file: `cities/${slug(city)}`, wikipedia: l.page, lang: l.lang, ...c, thumb: undefined }
  console.log(city, '|', l.lang, '|', l.file, '|', c.author.slice(0, 50), '|', c.license, bin.length)
  await new Promise((r) => setTimeout(r, 400))
}
writeFileSync('content/city-photos.json', JSON.stringify(out, null, 1) + '\n')
