// PNAB-MG (SECULT) -> SQL de import para vulcan_opportunities, SOMENTE municípios da região
// (pedido do editor 06/12/2026 23:23: "Pnab so os das cidades da regiao").
// A região é a fonte canônica scripts/municipios-config.json (7 municípios do Planalto Alcalino;
// os municípios SP não aparecem na base SECULT-MG, mas ficam na lista por segurança).
//
// Uso:
//   node scripts/pnab-secult-mg-import.mjs rows.jsonl urls.txt > out.sql
// rows.jsonl: uma linha JSON por resultado (edital, municipio, nome, categoria, classificacao, resultado, proposta, valor)
// urls.txt:   "edital<TAB>url" por linha (mapa edital -> url oficial do xlsx em secult.mg.gov.br)
// A chave import_key é estável ("pnab-mg:<edital>::<i>", i = índice da linha DENTRO do edital,
// contado sobre todas as linhas lidas, não só as da região) para reimport idempotente.
import { readFileSync } from 'node:fs';

const cfg = JSON.parse(readFileSync('scripts/municipios-config.json', 'utf8'));
const REGION = new Set();
for (const c of cfg.cities) { REGION.add(c.name); if (c.alias) REGION.add(c.alias); if (c.pnab_key) REGION.add(c.pnab_key); }

const [, , rowsPath, urlsPath] = process.argv;
if (!rowsPath || !urlsPath) { console.error('uso: node scripts/pnab-secult-mg-import.mjs rows.jsonl urls.txt'); process.exit(1); }
const urls = new Map(readFileSync(urlsPath, 'utf8').split('\n').filter(Boolean).map((l) => { const [k, ...v] = l.split('\t'); return [k.trim(), v.join('\t').trim()]; }));
const BASE = 'https://secult.mg.gov.br';
const q = (s) => s === null || s === undefined || s === '' ? 'null' : `'${String(s).replace(/'/g, "''")}'`;

const seen = new Map(); // edital -> contador (sobre TODAS as linhas do edital)
const out = [];
let kept = 0, skipped = 0;
for (const line of readFileSync(rowsPath, 'utf8').split('\n')) {
  if (!line.trim()) continue;
  const r = JSON.parse(line);
  const i = seen.get(r.edital) || 0; seen.set(r.edital, i + 1);
  const city = (r.municipio || '').trim();
  if (!REGION.has(city)) { skipped++; continue; }
  kept++;
  const key = `pnab-mg:${r.edital}::${i}`;
  const u = urls.get(r.edital) || '';
  const url = u.startsWith('http') ? u : (u ? BASE + u : '');
  const desc = [`Edital PNAB-MG ${r.edital}.`, r.categoria && `Categoria: ${r.categoria}.`, r.classificacao && `Classificação: ${r.classificacao}.`, r.resultado && `Resultado: ${r.resultado}`, r.proposta && `Proposta: ${r.proposta}`].filter(Boolean).join(' ');
  const sources = JSON.stringify([{ system: 'secult-mg-pnab', ...(url ? { url } : {}), license: 'resultado oficial SECULT-MG', collected_at: new Date().toISOString().slice(0, 10) }]);
  out.push(`  (${q(key)}, ${q(r.nome)}, 'fomento_resultado', '{}', ${q(r.nome)}, ${q(city)}, 'plateau', ${q(url || null)}, ${q(r.valor || null)}, ${q(desc)}, '${sources}'::jsonb, false, 'draft', ${q(`Importado da planilha oficial ${r.edital} (região). Verificar área/vínculo com entidade antes de aprovar.`)})`);
}
console.log(`-- PNAB-MG import SÓ REGIÃO (${[...REGION].join(', ')}). ${kept} linhas mantidas, ${skipped} fora da região ignoradas.`);
console.log('alter table public.vulcan_opportunities add column if not exists import_key text;');
console.log('create unique index if not exists vulcan_opportunities_import_key_uidx on public.vulcan_opportunities (import_key) where import_key is not null;');
console.log('insert into public.vulcan_opportunities (import_key, title, kind, areas, org, city, scope, url, amount, description, sources, verified, status, review_note)\nvalues');
console.log(out.join(',\n'));
console.log('\non conflict (import_key) where import_key is not null do nothing;');
