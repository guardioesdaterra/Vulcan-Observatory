// Cultural-agent clean URLs (/agente/<slug>). Run `node scripts/agent-slugs.mjs` before each deploy to
// refresh content/agent-slugs.json from the public API (or pass a local JSON export: `node scripts/agent-slugs.mjs file.json`).
// Slugs already assigned never change; retired routes stay reserved so old links never point at someone else.
// Test: `node scripts/agent-slugs.test.mjs`.
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const SITE = 'https://vulcan-preview.earthguardians-host.workers.dev';
const file = new URL('../content/agent-slugs.json', import.meta.url);
const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/;
const letters = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export function baseAgentSlug(s) {
  return (letters(s).match(/[a-z0-9]+/g) || []).slice(0, 2).join('').slice(0, 68);
}
export function buildAgentRoutes(rows, previous={}) {
  const active = {}, assignments = { ...previous };
  const used = new Set(Object.values(previous));
  const eligible = rows.filter(p => p.kind === 'agente_cultural' && uuid.test(p.id) && typeof p.name === 'string' && !/sem nome/i.test(p.name));
  eligible.sort((a,b) => Number(b.scope === 'plateau') - Number(a.scope === 'plateau') || a.id.localeCompare(b.id));
  for (const {id,name} of eligible) {
    const base = baseAgentSlug(name); if (!base) continue;
    let slug = assignments[id];
    if (!slug) {
      slug = base;
      const suffix = id.replace(/-/g,'');
      let n = 8;
      while (used.has(slug) && n <= 32) { slug = `${base}${suffix.slice(0,n)}`; n += 4; }
      for (let k = 2; used.has(slug); k++) slug = `${base}${suffix}-${k}`;
      used.add(slug); assignments[id] = slug;
    }
    active[id] = slug;
  }
  const ordered = (o) => Object.fromEntries(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));
  return { active: ordered(active), reserved: ordered(Object.fromEntries(Object.entries(assignments).filter(([id])=>!(id in active)))) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const local = process.argv[2];
  const data = local ? JSON.parse(await readFile(local, 'utf8')) : await fetch(`${SITE}/api/places?kind=agente_cultural`, { signal: AbortSignal.timeout(20000) }).then(r=>{ if (!r.ok) throw new Error(`Could not refresh agents (${r.status})`); return r.json(); });
  if (!Array.isArray(data.places) || data.places.length < 75 || data.places.length !== data.count) throw new Error('Agent directory response incomplete');
  let old = {}; try { old = JSON.parse(await readFile(file,'utf8')); } catch(e) { if(e.code !== 'ENOENT') throw e; }
  const out = buildAgentRoutes(data.places,{ ...old.reserved, ...old.active });
  await writeFile(file,JSON.stringify(out,null,2)+'\n');
  console.log(`Cultural-agent routes: ${Object.keys(out.active).length}`);
}
