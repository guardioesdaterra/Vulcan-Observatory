#!/usr/bin/env python3
"""Contagem de processos minerarios da ANM por municipio do Planalto Alcalino (join espacial).

Entrada : public/data/eg-claims.geojson (poligonos ANM/SIGMINE, ver public/data/eg-summary.json -> anm)
          malhas municipais do IBGE (API de malhas v3), baixadas e guardadas em scripts/.cache/ibge/
Saida   : public/data/terras-raras-municipios.json
Uso     : pip install shapely pyproj && python3 scripts/terras-raras-municipios.py

Metodo (resumo, tambem gravado no JSON):
  - area em km2/ha calculada em SIRGAS 2000 / Brazil Polyconic (EPSG:5880), nao em graus.
  - "principal": cada processo conta UMA vez, no municipio onde fica a maior parte da area do poligono.
    Soma dos 7 + "fora" = total de processos (sem dupla contagem). E o numero para graficos.
  - "tocando": o processo conta em TODO municipio que ele cruza com pelo menos 1 ha de sobreposicao.
    Um processo na divisa entra em dois municipios, entao a soma pode passar do total.
  - "ree" = flag do coletor ANM do projeto (terras raras e minerais associados: terras raras, zirconio,
    litio, fonolito, tinguaito, apatita, ilmenita, uranio). "terras_raras" = substancia TERRAS RARAS declarada.
  - As malhas do IBGE sao generalizadas; processos na divisa podem mudar de municipio com a malha oficial detalhada.
"""
import json, os, sys, urllib.request, datetime
from collections import Counter
from shapely.geometry import shape
from shapely.ops import transform
from pyproj import Transformer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, 'scripts/municipios-config.json')))
CITIES = CFG['cities']
CACHE = os.path.join(ROOT, 'scripts/.cache/ibge'); os.makedirs(CACHE, exist_ok=True)
URL = 'https://servicodados.ibge.gov.br/api/v3/malhas/municipios/{code}?formato=application/vnd.geo+json&qualidade=maxima'
PHASES = ['REQUERIMENTO DE PESQUISA', 'AUTORIZAÇÃO DE PESQUISA', 'DIREITO DE REQUERER A LAVRA', 'REQUERIMENTO DE LAVRA', 'CONCESSÃO DE LAVRA', 'LICENCIAMENTO', 'REQUERIMENTO DE LICENCIAMENTO', 'DISPONIBILIDADE']
proj = Transformer.from_crs('EPSG:4674', 'EPSG:5880', always_xy=True).transform
from shapely.validation import make_valid
P = lambda g: make_valid(transform(proj, g))

def mesh(code):
    f = os.path.join(CACHE, f'{code}.json')
    if not os.path.exists(f):
        urllib.request.urlretrieve(URL.format(code=code), f)
    gj = json.load(open(f))
    from shapely.ops import unary_union
    return unary_union([shape(x['geometry']) for x in gj['features']])

munis = [{'slug': c['slug'], 'name': c['name'], 'uf': c['uf'], 'ibge': str(c['ibge']), 'geom': P(mesh(str(c['ibge'])))} for c in CITIES]
claims = json.load(open(os.path.join(ROOT, 'public/data/eg-claims.geojson')))['features']
summ = json.load(open(os.path.join(ROOT, 'public/data/eg-summary.json')))

def blank(): return {'total': 0, 'ree': 0, 'terras_raras': 0, 'by_phase': {}, 'ree_by_phase': {}}
def add(b, p):
    b['total'] += 1; b['by_phase'][p['FASE']] = b['by_phase'].get(p['FASE'], 0) + 1
    if p.get('ree'): b['ree'] += 1; b['ree_by_phase'][p['FASE']] = b['ree_by_phase'].get(p['FASE'], 0) + 1
    if p.get('SUBS') == 'TERRAS RARAS': b['terras_raras'] += 1
res = {m['slug']: {'principal': blank(), 'tocando': blank()} for m in munis}; res['_fora'] = {'principal': blank(), 'tocando': blank()}
for f in claims:
    p = f['properties']; g = P(shape(f['geometry'])); a = g.area or 1.0
    ov = [(m['slug'], g.intersection(m['geom']).area) for m in munis if g.intersects(m['geom'])]
    ov = [(s, x) for s, x in ov if x > 0]
    if not ov: add(res['_fora']['principal'], p); add(res['_fora']['tocando'], p); continue
    best = max(ov, key=lambda t: t[1])
    add(res[best[0]]['principal'], p)
    tc = [s for s, x in ov if x >= 10_000]  # >= 1 ha (m2)
    for s in (tc or [best[0]]): add(res[s]['tocando'], p)
    if best[1] / a < 0.999 and not tc: pass

out = {
  'generated_at': datetime.date.today().isoformat(),
  'sources': {
    'anm': {'file': 'public/data/eg-claims.geojson', 'processes': len(claims), 'info': summ.get('anm'), 'note': 'poligonos ANM/SIGMINE coletados pelo projeto (scripts/collect-eg.mjs)'},
    'ibge': {'name': 'IBGE, Malhas territoriais, API de malhas v3 (municipios)', 'url_template': URL.replace('{code}', '<codigo_ibge>'), 'docs': 'https://servicodados.ibge.gov.br/api/docs/malhas?versao=3', 'retrieved': datetime.date.today().isoformat(), 'quality': 'maxima (API)'},
  },
  'method': {
    'principal': 'cada processo conta uma vez, no municipio com a maior area de sobreposicao; soma dos sete + fora = total',
    'tocando': 'conta em todo municipio cruzado com >= 1 ha de sobreposicao; processo de divisa entra em mais de um, soma pode passar do total',
    'ree': 'flag ree do coletor ANM (terras raras e minerais associados: terras raras, zirconio, litio, fonolito, tinguaito, apatita, ilmenita, uranio)',
    'terras_raras': 'substancia declarada TERRAS RARAS',
    'projection': 'EPSG:5880 (SIRGAS 2000 / Brazil Polyconic) para areas', 'caveat': 'malha municipal generalizada do IBGE; divisas aproximadas',
  },
  'phases': PHASES,
  'municipios': [dict(slug=m['slug'], name=m['name'], uf=m['uf'], ibge=m['ibge'], area_km2=round(m['geom'].area / 1e6, 1), **res[m['slug']]) for m in munis],
  'fora': res['_fora'],
  'totals': {'processes': len(claims), 'ree': sum(1 for f in claims if f['properties'].get('ree')), 'terras_raras': sum(1 for f in claims if f['properties'].get('SUBS') == 'TERRAS RARAS'), 'in_region_principal': sum(res[m['slug']]['principal']['total'] for m in munis)},
}
json.dump(out, open(os.path.join(ROOT, 'public/data/terras-raras-municipios.json'), 'w'), ensure_ascii=False, indent=1)
for m in out['municipios']: print(f"{m['name']:24} area {m['area_km2']:7} principal {m['principal']['total']:4} ree {m['principal']['ree']:4} tr {m['principal']['terras_raras']:4} | tocando {m['tocando']['total']:4} ree {m['tocando']['ree']:4}")
print('fora', out['fora']['principal']['total'], 'ree', out['fora']['principal']['ree'], out['totals'])
