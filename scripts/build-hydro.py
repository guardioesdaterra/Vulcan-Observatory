#!/usr/bin/env python3
"""Build hydrography data (rivers, springs, micro-basins) per municipality.

Sources (all official and open):
  - IBGE malha municipal (API v3)                    -> city boundaries
  - ANA/SNIRH BHO 2017 (ArcGIS dados_abertos)        -> named watercourses, ottocodes
  - IDE-Sisema/MG geoserver (FBDS)                   -> springs (nascentes), MG only
  - IDE-Sisema/MG geoserver (BHO 2017 ottobacias)    -> level-6 micro-basin polygons, MG only
  - IDE-Sisema/CERH-MG                               -> UGRH planning units
  - ANA/SNIRH Regioes_Hidrograficas                  -> hydrographic region names
  - Câmara de Poços de Caldas (facts file)           -> official 2002 hydrogeoenvironmental report

Writes public/data/municipios/hydro/<slug>.json and region.json.
Run: python3 scripts/build-hydro.py [slug ...]
"""
import json, math, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/data/municipios/hydro'
CFG = json.load(open(ROOT / 'scripts/municipios-config.json'))['cities']
FACTS = json.load(open(ROOT / 'scripts/sources/hydro-facts.json'))['cities']
TODAY = '2026-12-06'

BHO = 'https://portal1.snirh.gov.br/server/rest/services/dados_abertos/Hidrografia/MapServer/0/query'
REGIOES = 'https://portal1.snirh.gov.br/server/rest/services/dados_abertos/Regioes_Hidrograficas/MapServer/0/query'
ESTACOES = 'https://portal1.snirh.gov.br/server/rest/services/dados_abertos/Estacao_Fluviometrica/MapServer/0/query'
MG_OWS = 'https://geoserver.meioambiente.mg.gov.br/ows'
IBGE_MALHA = 'https://servicodados.ibge.gov.br/api/v3/malhas/municipios/{}?formato=application/json&qualidade=maxima'

def get(url, tries=3, timeout=90):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'vulcan-observatory/1.0 (research, contact via github guardioesdaterra)'})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception as e:
            if i == tries - 1: raise
            time.sleep(3 + 3 * i)

def get_json(url, **kw):
    return json.loads(get(url, **kw))

# ---------- geometry helpers (shapely) ----------
from shapely.geometry import shape, mapping, Point, box
from shapely.ops import unary_union
from shapely.prepared import prep

def round_geojson(g, nd=4):
    def rc(c):
        if isinstance(c[0], (int, float)):
            return [round(c[0], nd), round(c[1], nd)]
        return [rc(x) for x in c]
    g = dict(g)
    g['coordinates'] = rc(g['coordinates'])
    return g

def topo_to_geojson(topo):
    """Decode IBGE TopoJSON (arcs+transform) to a GeoJSON geometry."""
    tr = topo.get('transform')
    arcs = []
    for arc in topo['arcs']:
        pts, x, y = [], 0, 0
        for dx, dy in arc:
            x += dx; y += dy
            if tr:
                pts.append([x * tr['scale'][0] + tr['translate'][0], y * tr['scale'][1] + tr['translate'][1]])
            else:
                pts.append([x, y])
        arcs.append(pts)
    def ring(idx):
        # idx list of signed arc indexes
        out = []
        for i in idx:
            a = arcs[i] if i >= 0 else list(reversed(arcs[~i]))
            out.extend(a if not out else a[1:])
        return out
    obj = list(topo['objects'].values())[0]
    geom = obj['geometries'][0] if 'geometries' in obj else obj
    def poly(arcs_idx):
        return [ring(a) for a in arcs_idx]
    if geom['type'] == 'Polygon':
        return {'type': 'Polygon', 'coordinates': poly(geom['arcs'])}
    return {'type': 'MultiPolygon', 'coordinates': [poly(a) for a in geom['arcs']]}

def arcgis_query(base, bbox, fields='*', geometry=True):
    q = {
        'where': '1=1', 'geometry': ','.join(str(round(v, 5)) for v in bbox),
        'geometryType': 'esriGeometryEnvelope', 'inSR': '4326',
        'spatialRel': 'esriSpatialRelIntersects', 'outFields': fields,
        'returnGeometry': 'true' if geometry else 'false', 'outSR': '4326', 'f': 'geojson',
    }
    return get_json(base + '?' + urllib.parse.urlencode(q))

def wfs_json(type_name, cql=None, bbox=None, props=None, count=None):
    p = {'service': 'WFS', 'request': 'GetFeature', 'typeName': type_name,
         'version': '1.1.0', 'outputFormat': 'application/json', 'srsName': 'EPSG:4326'}
    if cql: p['CQL_FILTER'] = cql
    if props: p['propertyName'] = props
    if count: p['count'] = str(count)
    return get_json(MG_OWS + '?' + urllib.parse.urlencode(p), timeout=180)

def main():
    slugs = [a for a in sys.argv[1:] if not a.startswith('--')] or [c['slug'] for c in CFG]
    force = '--force' in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    print('== boundaries (IBGE)')
    bounds = {}
    for c in CFG:
        topo = get_json(IBGE_MALHA.format(c['ibge']))
        gj = topo_to_geojson(topo)
        geom = shape(gj)
        bounds[c['slug']] = geom
        print(' ', c['slug'], geom.geom_type, 'area~%.0f km2' % (geom.area * 111.32 * 97.2))

    print('== BHO rivers (region)')
    w = min(b.bounds[0] for b in bounds.values()) - 0.06
    s = min(b.bounds[1] for b in bounds.values()) - 0.06
    e = max(b.bounds[2] for b in bounds.values()) - 0.06 * -1
    n = max(b.bounds[3] for b in bounds.values()) + 0.06
    bho = arcgis_query(BHO, (w, s, e, n), fields='COCURSODAG,NORIOCOMP,DEDOMINIAL')
    rivers = []
    for f in bho.get('features', []):
        g = shape(f['geometry'])
        rivers.append({'geom': g, 'name': (f['properties'].get('NORIOCOMP') or '').strip() or None,
                       'code': str(f['properties'].get('COCURSODAG') or ''), 'dom': f['properties'].get('DEDOMINIAL')})
    print('  region segments:', len(rivers))

    print('== hydrographic regions (ANA)')
    regioes = {}
    try:
        r = arcgis_query(REGIOES, (w, s, e, n))
        for f in r.get('features', []):
            props = {k: v for k, v in f['properties'].items() if v not in (None, ' ')}
            regioes[props.get('OBJECTID')] = {'geom': shape(f['geometry']), 'props': props}
        for v in regioes.values():
            print('  region:', v['props'])
    except Exception as ex:
        print('  regions failed:', ex)

    print('== UGRH (CERH-MG)')
    ugrhs = {}
    try:
        u = wfs_json('IDE:ide_1108_mg_circunscricoes_hidrograficas_pol', bbox=None,
                     cql="sigla IN ('GD3','GD5','GD6')")
        for f in u.get('features', []):
            p = f['properties']
            ugrhs[p['sigla']] = {'geom': shape(f['geometry']).simplify(0.004), 'sigla': p['sigla'], 'nome': p['uge_nm'],
                                 'sede': p.get('sede'), 'cbh': p.get('descrio'), 'decreto': p.get('decreto')}
        print('  ', {k: v['nome'] for k, v in ugrhs.items()})
    except Exception as ex:
        print('  UGRH failed:', ex)

    stations = []

    for c in CFG:
        if c['slug'] not in slugs: continue
        if not force and (OUT / ('%s.json' % c['slug'])).exists():
            print('==', c['slug'], '(cached, skip)')
            continue
        print('==', c['slug'])
        boundary = bounds[c['slug']]
        pb = prep(boundary)
        bx, by, bX, bY = boundary.bounds
        pad = 0.02
        cbbox = (bx - pad, by - pad, bX + pad, bY + pad)

        city_rivers = []
        for r in rivers:
            if not r['geom'].intersects(boundary): continue
            inside = r['geom'].intersection(boundary.buffer(0.004))
            if inside.is_empty: inside = r['geom']
            city_rivers.append({'name': r['name'], 'code': r['code'], 'dom': r['dom'],
                                'geometry': round_geojson(mapping(inside))})
        named = sorted({r['name'] for r in city_rivers if r['name']})
        print('  rivers:', len(city_rivers), 'named:', len(named))

        springs = []
        if c['uf'] == 'MG':
            try:
                ns = wfs_json('IDE:ide_240903_mg_nascentes_fbds_pto', cql="geocodigo='%s'" % c['ibge'], count=20000)
                springs = [[round(f['geometry']['coordinates'][0], 4), round(f['geometry']['coordinates'][1], 4)] for f in ns.get('features', [])]
            except Exception as ex:
                print('  springs failed:', ex)
        print('  springs official:', len(springs))

        basins = []
        otto_fail = None
        if c['uf'] == 'MG':
            try:
                cql = 'BBOX(geom,%s,%s,%s,%s)' % (by - pad, bx - pad, bY + pad, bX + pad)  # GeoServer CQL: lat/lon order
                ot = wfs_json('IDE:ide_0102_gd_otto_bacia_pol', cql=cql, props='geom,nunivotto6,cobacia_5k,cocursodag,nuareacont')
                groups = {}
                micro = {}
                for f in ot.get('features', []):
                    code6 = str(f['properties'].get('nunivotto6') or '')
                    code5k = str(f['properties'].get('cobacia_5k') or '')
                    g = shape(f['geometry'])
                    if code6: groups.setdefault(code6, []).append(g)
                    if code5k: micro.setdefault(code5k, []).append(g)
                print('  otto trechos:', sum(len(v) for v in groups.values()), 'groups:', len(groups), 'micro:', len(micro))
                cand = []
                for code6, polys in groups.items():
                    u = unary_union(polys)
                    inter = u.intersection(boundary)
                    share = (inter.area / boundary.area) if boundary.area else 0
                    if share < 0.015: continue
                    cand.append((share, code6, u))
                cand.sort(reverse=True)
                for share, code6, u in cand[:14]:
                    name = None
                    best = 0
                    for r in rivers:
                        if r['name'] and r['code'].startswith(code6):
                            L = r['geom'].intersection(u).length if r['geom'].intersects(u) else 0
                            if L > best: best, name = L, r['name']
                    simp = u.simplify(0.0004, preserve_topology=True)
                    basins.append({'code': code6, 'name': name, 'share': round(share, 3),
                                   'geometry': round_geojson(mapping(simp))})
                print('  micro-basins kept:', [(b['code'], b['name'], b['share']) for b in basins])
                micros = []
                for code5k, polys in micro.items():
                    u = unary_union(polys)
                    inter = u.intersection(boundary)
                    share = (inter.area / boundary.area) if boundary.area else 0
                    if share < 0.008: continue
                    micros.append((share, code5k, u))
                micros.sort(reverse=True)
                for share, code5k, u in micros[:22]:
                    name = None
                    best = 0
                    for r in rivers:
                        if r['name'] and r['code'].startswith(code5k):
                            L = r['geom'].intersection(u).length if r['geom'].intersects(u) else 0
                            if L > best: best, name = L, r['name']
                    simp = u.simplify(0.00035, preserve_topology=True)
                    basins.append({'code': code5k, 'name': name, 'share': round(share, 3), 'micro': True,
                                   'geometry': round_geojson(mapping(simp))})
                print('  5k micro kept:', len([b for b in basins if b.get('micro')]))
            except Exception as ex:
                otto_fail = str(ex)
                print('  otto failed:', ex)

        ugrh = None
        cen = boundary.representative_point()
        for k, v in ugrhs.items():
            if v['geom'].covers(cen):
                ugrh = {kk: v[kk] for kk in ('sigla', 'nome', 'sede', 'cbh', 'decreto')}
                ugrh['geometry'] = round_geojson(mapping(v['geom'].intersection(box(w, s, e, n)).simplify(0.004)))
                break

        region = None
        for v in regioes.values():
            if v['geom'].covers(cen):
                p = v['props']
                region = p.get('RHI_NO') or p.get('nome') or p.get('NOME') or next((str(x) for x in p.values() if isinstance(x, str) and len(x) > 3), None)
                break

        # OSM complementary springs, from the existing city JSON collected by the municipios collector
        osm_springs = []
        try:
            city_json = json.load(open(ROOT / ('public/data/municipios/%s.json' % c['slug'])))
            for sp in (city_json.get('blocks', {}).get('osm', {}) or {}).get('springs', []):
                if sp.get('lat') and sp.get('lon'):
                    osm_springs.append({'name': sp.get('name'), 'lat': round(sp['lat'], 5), 'lon': round(sp['lon'], 5), 'url': sp.get('url')})
        except Exception:
            pass

        facts = FACTS.get(c['slug'], [])
        out = {
            'slug': c['slug'], 'name': c['name'], 'uf': c['uf'], 'generated_at': TODAY,
            'boundary': round_geojson(mapping(boundary.simplify(0.0006, preserve_topology=True))),
            'bbox': [round(bx, 4), round(by, 4), round(bX, 4), round(bY, 4)],
            'rivers': city_rivers,
            'rivers_named': named,
            'springs_official': {'count': len(springs), 'points': springs} if springs else None,
            'springs_osm': osm_springs,
            'basins': basins,
            'otto_note': None if c['uf'] == 'MG' and not otto_fail else (
                'Microbacias ottocodificadas indisponíveis para municípios de SP nesta coleta; a ANA publica a base nacional em arquivo único (geopackage, >2 GB) e o serviço estadual do DAEE não respondeu.' if c['uf'] == 'SP' else 'Falha na leitura do serviço de ottobacias: %s' % otto_fail),
            'ugrh': ugrh,
            'region': region,
            'facts': facts,
            'sources': [
                {'id': 'ibge', 'label': 'IBGE, malha de limites municipais (2024)', 'url': 'https://servicodados.ibge.gov.br/api/v3/malhas/municipios/%s' % c['ibge'], 'license': 'dados abertos IBGE'},
                {'id': 'bho', 'label': 'ANA/SNIRH, Base Hidrográfica Ottocodificada (BHO 2017), serviço Hidrografia', 'url': 'https://portal1.snirh.gov.br/server/rest/services/dados_abertos/Hidrografia/MapServer', 'license': 'dados abertos ANA'},
                {'id': 'nascentes', 'label': 'IDE-Sisema/MG, camada de nascentes (FBDS, 2024)', 'url': 'https://geoserver.meioambiente.mg.gov.br/ows', 'license': 'dado público IDE-Sisema/FBDS'} if c['uf'] == 'MG' else None,
                {'id': 'otto', 'label': 'IDE-Sisema/MG, ottobacias BHO 2017 (ANA)', 'url': 'https://geoserver.meioambiente.mg.gov.br/ows', 'license': 'dado público IDE-Sisema/ANA'} if c['uf'] == 'MG' else None,
                {'id': 'ugrh', 'label': 'CERH-MG/IDE-Sisema, circunscrições hidrográficas (GEIRH v12, 25/02/2025)', 'url': 'https://geoserver.meioambiente.mg.gov.br/ows', 'license': 'dado público IDE-Sisema'} if ugrh else None,
                {'id': 'osm', 'label': 'OpenStreetMap (complemento, não oficial)', 'url': 'https://www.openstreetmap.org/', 'license': 'ODbL'} if osm_springs else None,
            ],
        }
        out['sources'] = [x for x in out['sources'] if x]
        json.dump(out, open(OUT / ('%s.json' % c['slug']), 'w'), ensure_ascii=False, separators=(',', ':'))
        print('  ->', OUT / ('%s.json' % c['slug']), '%.0f KB' % (len(json.dumps(out)) / 1024))

    # region.json: all 7 boundaries + region rivers + level-2 basin split (MG side)
    if not slugs or len(slugs) == len(CFG):
        print('== region.json')
        reg_bounds = {c['slug']: round_geojson(mapping(bounds[c['slug']].simplify(0.0012, preserve_topology=True))) for c in CFG}
        reg_rivers = [{'name': r['name'], 'code': r['code'], 'geometry': round_geojson(mapping(r['geom'].simplify(0.0008, preserve_topology=True)))} for r in rivers]
        reg = {'generated_at': TODAY, 'cities': {c['slug']: {'name': c['name'], 'uf': c['uf']} for c in CFG},
               'bounds': reg_bounds, 'rivers': reg_rivers,
               'sources': [
                   {'id': 'ibge', 'label': 'IBGE, malha municipal (2024)', 'url': 'https://www.ibge.gov.br/geociencias/organizacao-do-territorio/malhas-territoriais/', 'license': 'dados abertos IBGE'},
                   {'id': 'bho', 'label': 'ANA/SNIRH, BHO 2017', 'url': 'https://portal1.snirh.gov.br/server/rest/services/dados_abertos/Hidrografia/MapServer', 'license': 'dados abertos ANA'}]}
        json.dump(reg, open(OUT / 'region.json', 'w'), ensure_ascii=False, separators=(',', ':'))
        print('  -> region.json %.0f KB' % (len(json.dumps(reg)) / 1024))

if __name__ == '__main__':
    main()
