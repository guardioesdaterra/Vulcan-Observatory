// Static grants audit over sql/*.sql. Guards the hole the deployer found live on
// 07/12/2026 (Supabase default grants give anon/authenticated ALL on new objects;
// views run as owner and bypass RLS).
// Policy: objects created from migration 029 onward MUST have explicit revokes
// (RLS-on tables, no anon access on internal tables/views, SELECT-only *_public views,
// no anon EXECUTE on RPCs). Older objects predate the policy and are WARNed, not failed
// (some may be read by other apps; audit before revoking there).
// Run: node test-grants.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'sql');
const files = readdirSync(dir).filter((f) => /^\d+_.*\.sql$/.test(f)).sort();
const normAll = files.map((f) => readFileSync(join(dir, f), 'utf8')).join('\n').toLowerCase().replace(/\s+/g, ' ');

const ENFORCE_FROM = 29;
const objects = []; // {kind, name, args, migration}
for (const f of files) {
  const migration = Number(f.slice(0, 3));
  const text = readFileSync(join(dir, f), 'utf8');
  for (const m of text.matchAll(/create table if not exists public\.(vulcan_\w+)/gi)) objects.push({ kind: 'table', name: m[1].toLowerCase(), migration });
  for (const m of text.matchAll(/create view public\.(vulcan_\w+)/gi)) objects.push({ kind: 'view', name: m[1].toLowerCase(), migration });
  for (const m of text.matchAll(/create or replace function public\.(vulcan_\w+)\s*\(([^)]*)\)([^;]*?)returns\s+(\w+)/gi)) {
    if (m[4].toLowerCase() === 'trigger') continue; // trigger functions fire via triggers, EXECUTE grant is moot
    objects.push({ kind: 'function', name: m[1].toLowerCase(), args: m[2].split(',').map((a) => a.trim().split(/\s+/).pop().toLowerCase()).join(', '), migration });
  }
}

let fails = 0, warns = 0;
const seen = new Set();
for (const o of objects) {
  const key = o.kind + ':' + o.name;
  if (seen.has(key)) continue;
  seen.add(key);
  const enforce = o.migration >= ENFORCE_FROM;
  const tag = enforce ? '' : ' (pre-029, WARN only)';
  const check = (label, ok) => {
    if (ok) { console.log('PASS', label); return; }
    if (enforce) { console.log('FAIL', label); fails++; }
    else { console.log('WARN', label + tag); warns++; }
  };
  if (o.kind === 'table') {
    check(`table ${o.name}: RLS enabled`, normAll.includes(`alter table public.${o.name} enable row level security`));
    check(`table ${o.name}: revoked from anon/authenticated`, normAll.includes(`revoke all on public.${o.name} from anon, authenticated`));
  } else if (o.kind === 'view') {
    if (o.name.endsWith('_public')) check(`view ${o.name}: SELECT granted to anon`, normAll.includes(`grant select on public.${o.name} to anon`));
    else {
      check(`view ${o.name}: NOT readable by anon (revoked)`, normAll.includes(`revoke all on public.${o.name} from anon, authenticated`));
      check(`view ${o.name}: no public SELECT grant`, !normAll.includes(`grant select on public.${o.name} to anon`));
    }
  } else {
    check(`function ${o.name}(${o.args}): EXECUTE revoked`, normAll.includes(`revoke all on function public.${o.name}(${o.args}) from public, anon, authenticated`));
  }
}
if (normAll.includes('vulcan_entity_blocks_030')) {
  const ok = normAll.includes('revoke all on public.vulcan_entity_blocks_030 from anon, authenticated');
  console.log(ok ? 'PASS' : 'FAIL', 'legacy vulcan_entity_blocks_030 revoked from anon');
  if (!ok) fails++;
}
console.log(warns + ' warnings (pre-029 objects, audit before tightening)');
console.log(fails ? fails + ' FAILURES' : 'ALL PASS');
process.exit(fails ? 1 : 0);
