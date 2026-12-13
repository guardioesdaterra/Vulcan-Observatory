import worker, { parseRange } from './serve.mjs';
let fails = 0; const t = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fails++; };
const data = Buffer.from('0123456789');
const BUCKET = {
  async head(k) { return k === 'v.mp4' ? { size: 10 } : null; },
  async get(k, opt) {
    if (k !== 'v.mp4') return null; const r = opt?.range; let s = 0, l = 10;
    if (r && r.offset >= 10) throw new Error('The requested range is not satisfiable (10039)');
    if (r) { if (r.suffix !== undefined) { s = 10 - r.suffix; l = r.suffix; } else { s = r.offset; l = r.length ?? 10 - s; } }
    return { size: 10, httpEtag: '"e"', writeHttpMetadata(h) { h.set('content-type', 'video/mp4'); }, range: r, body: data.subarray(s, s + l) };
  },
};
const call = (range, method = 'GET') => worker.fetch(new Request('https://x.test/v.mp4', { method, headers: range ? { range } : {} }), { BUCKET });
let r = await call(); t('full 200 + accept-ranges', r.status === 200 && r.headers.get('accept-ranges') === 'bytes' && (await r.text()) === '0123456789');
r = await call('bytes=2-4'); t('206 window', r.status === 206 && r.headers.get('content-range') === 'bytes 2-4/10' && r.headers.get('content-length') === '3' && (await r.text()) === '234');
r = await call('bytes=7-'); t('open ended', r.status === 206 && r.headers.get('content-range') === 'bytes 7-9/10' && (await r.text()) === '789');
r = await call('bytes=-3'); t('suffix', r.status === 206 && r.headers.get('content-range') === 'bytes 7-9/10');
r = await call('bytes=5-2'); t('invalid 416', r.status === 416 && r.headers.get('content-range') === 'bytes */10');
r = await call('bytes=99999999999-'); t('start past EOF -> 416 not 500', r.status === 416 && r.headers.get('content-range') === 'bytes */10');
r = await call('bytes=0-1,4-5'); t('multi-range falls back to 200', r.status === 200);
r = await call(null, 'HEAD'); t('HEAD no body', r.status === 200 && (await r.text()) === '');
t('parse', JSON.stringify(parseRange('bytes=0-')) === '{"offset":0}');
console.log(fails ? 'FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
