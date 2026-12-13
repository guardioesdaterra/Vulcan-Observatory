// Server-side health check for the curated Instagram list (tier C).
// Calls the tokenless Meta oEmbed endpoint for each post and only reports whether it is
// still embeddable. It stores nothing from the response (oEmbed terms forbid persisting it).
import { readFileSync } from 'node:fs'
const VER = 'v25.0'
const file = process.argv[2] ?? 'public/data/instagram-posts.json'
const { posts } = JSON.parse(readFileSync(file, 'utf8'))
let bad = 0
for (const p of posts) {
  const r = await fetch(`https://graph.facebook.com/${VER}/instagram_oembed?omitscript=true&url=${encodeURIComponent(p.url)}`)
  const ok = r.ok && (await r.json()).html?.includes('instagram-media')
  if (!ok) bad++
  console.log(ok ? 'ok     ' : 'FAILED ', r.status, p.url)
  await new Promise((s) => setTimeout(s, 300))
}
console.log(`${posts.length - bad}/${posts.length} embeddable`)
process.exit(0)
