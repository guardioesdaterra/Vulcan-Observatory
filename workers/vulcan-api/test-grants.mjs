// Static grants audit over sql/*.sql. Guards the holes the deployer found live on
// 07/12/2026: (1) Supabase default grants give anon/authenticated ALL on new objects;
// (2) views run as owner and bypass RLS — auto-updatable *_public views were writable
// via the anon key; (3) trigger functions carried EXECUTE for everyone.
// Policy (enforced on ALL vulcan_* objects, any migration): RLS on for tables; write
// privileges revoked from anon/authenticated (per-object statement or the 035 blanket
// loop); *_public views SELECT-only; RPCs and trigger fns with EXECUTE revoked from
// public/anon/authenticated. Run: node test-grants.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'sql');
const files = readdirSync(dir).filter((f) => /^\d+_.*\.sql$/.test(f)).sort();
const normAll = files.map((f) => readFileSync(join(dir, f), 'utf8')).join('\n').toLowerCase().replace(/\s+/g, ' ');

// 035 blanket coverage: catalog loops revoking writes on vulcan% tables+views and
// EXECUTE on vulcan% functions.
const blanketTables = normAll.includes('revoke insert, update, delete, truncate, references, trigger on public.%i from anon, authenticated');
const blanketViews = normAll.includes('revoke insert, update, delete, references, trigger on public.%i from anon, authenticated');
const blanketFunctions = normAll.includes('revoke all on function %s from public, anon, authenticated');

let fails = 0;
const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
t('035 blanket loop covers vulcan% tables', blanketTables);
t('035 blanket loop covers vulcan% views', blanketViews);
t('035 blanket loop covers vulcan% functions', blanketFunctions);

const objects = [];
for (const f of files) {
  const text = readFileSync(join(dir, f), 'utf8');
  for (const m of text.matchAll(/create table if not exists public\.(vulcan_\w+)/gi)) objects.push({ kind: 'table', name: m[1].toLowerCase() });
  for (const m of text.matchAll(/create view public\.(vulcan_\w+)/gi)) objects.push({ kind: 'view', name: m[1].toLowerCase() });
  for (const m of text.matchAll(/create or replace function public\.(vulcan_\w+)\s*\(([^)]*)\)([^;]*?)returns\s+(\w+)/gi)) {
    objects.push({ kind: 'function', name: m[1].toLowerCase(), args: m[2].split(',').map((a) => a.trim().split(/\s+/).pop().toLowerCase()).join(', '), trigger: m[4].toLowerCase() === 'trigger' });
  }
}

const seen = new Set();
for (const o of objects) {
  const key = o.kind + ':' + o.name;
  if (seen.has(key)) continue;
  seen.add(key);
  if (o.kind === 'table') {
    t(`table ${o.name}: RLS enabled`, normAll.includes(`alter table public.${o.name} enable row level security`));
    t(`table ${o.name}: writes revoked (per-object or blanket)`, blanketTables || normAll.includes(`revoke all on public.${o.name} from anon, authenticated`));
  } else if (o.kind === 'view') {
    if (o.name.endsWith('_public')) {
      t(`view ${o.name}: SELECT granted to anon`, normAll.includes(`grant select on public.${o.name} to anon`));
      t(`view ${o.name}: writes revoked (per-object or blanket)`, blanketViews || normAll.includes(`revoke all on public.${o.name} from anon, authenticated`));
    } else {
      t(`view ${o.name}: NOT readable by anon`, blanketViews || normAll.includes(`revoke all on public.${o.name} from anon, authenticated`));
      t(`view ${o.name}: no public SELECT grant`, !normAll.includes(`grant select on public.${o.name} to anon`));
    }
  } else {
    t(`function ${o.name}(${o.args})${o.trigger ? ' [trigger]' : ''}: EXECUTE revoked`, blanketFunctions || normAll.includes(`revoke all on function public.${o.name}(${o.args}) from public, anon, authenticated`));
  }
}
if (normAll.includes('vulcan_entity_blocks_030')) {
  t('legacy vulcan_entity_blocks_030 revoked from anon', blanketTables || normAll.includes('revoke all on public.vulcan_entity_blocks_030 from anon, authenticated'));
}
console.log(fails ? fails + ' FAILURES' : 'ALL PASS');
process.exit(fails ? 1 : 0);
