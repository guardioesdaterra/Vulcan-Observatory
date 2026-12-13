import assert from 'node:assert/strict';
import test from 'node:test';
import { handleApi } from './api.mjs';

const origin = 'https://vulcao.example';
const ownerId = '11111111-1111-4111-8111-111111111111';
const unlinked = '00000000-0000-0000-0000-000000000000';
const previousFetch = globalThis.fetch;
const data = new Map(), kv = new Map(), audits = [];
const env = { SUPABASE_URL:'https://db.example', SUPABASE_SERVICE_KEY:'fixture', SESSION_SECRET:'fixture-session-secret', ADMIN_EMAILS:'admin@example.org', TURNSTILE_SECRET:'fake', TURNSTILE_SITE_KEY:'public-fixture', ALLOW:{ async get(k){return kv.get(k) ?? null}, async put(k,v){kv.set(k,v)} } };
function respond(rows, status=200) { return Response.json(rows,{status}); }
globalThis.fetch = async (url, init={}) => {
  const u = new URL(url), table = u.pathname.split('/').at(-1), q = u.searchParams;
  if (u.hostname === 'challenges.cloudflare.com') return respond({ success: init.body.get('response') === 'valid' });
  assert.equal(u.origin,'https://db.example');
  if (table === 'vulcan_places_public') return respond(q.get('id') === `eq.${ownerId}` ? [{id:ownerId}] : []);
  if (table === 'vulcan_people_public') return respond([]);
  if (table === 'vulcan_admin_audit') { audits.push(...JSON.parse(init.body)); return respond([],201); }
  const isPublic = table === 'vulcan_projects_public';
  assert.ok(isPublic || table === 'vulcan_projects');
  const keys=['id','slug','status','origin','updated_at'];
  const rows = [...data.values()].filter(r => (!isPublic || r.status === 'approved') && keys.every(k => !q.has(k) || q.get(k) === `eq.${r[k]}`));
  if (init.method === 'POST') {
    const [r] = JSON.parse(init.body); r.updated_at = '2026-12-10T00:00:00.000Z'; data.set(r.id,r); return respond([r],201);
  }
  if (init.method === 'PATCH') rows.forEach(r=>Object.assign(r,JSON.parse(init.body)));
  return respond(isPublic ? rows.map(({review_note,status,origin,...r}) => r) : rows);
};
const b64 = (value) => Buffer.from(value).toString('base64url');
async function session(email) {
  const enc=new TextEncoder(); const key=await crypto.subtle.importKey('raw',enc.encode(env.SESSION_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const body=b64(JSON.stringify({email,exp:Date.now()+3600000}));
  return body+'.'+b64(await crypto.subtle.sign('HMAC',key,enc.encode(body)));
}
let ip=0;
const send=(path,body, token, web=origin, clientIp='test-'+(++ip))=>handleApi(new Request(origin+path,{method:body===undefined?'GET':'POST',headers:{origin:web,'content-type':'application/json','cf-connecting-ip':clientIp,...(token?{authorization:`Bearer ${token}`}:{})},body:body===undefined?undefined:JSON.stringify(body)}),env);
const payload={title:'Trilhas <b>do planalto</b>',responsible:'Responsável informado',summary:'Iniciativa de teste de educação ambiental.',owner_type:'place',city:'Caldas',consent:true,source_url:'https://example.org/projeto',turnstile:'valid',status:'approved',owner_id:ownerId};

await test('intake: spam controls, pending only, protected review and conflict checks', async () => {
  const admin = await session('admin@example.org'), member = await session('member@example.org');
  assert.equal((await (await send('/api/projects/suggest/config')).json()).ready,true);
  for (const [change,code] of [[{source_url:'https://user:pass@example.org'},'bad_source'],[{source_url:'http://example.org'},'bad_source'],[{turnstile:'invalid'},'captcha_failed'],[{consent:false},'consent_required'],[{title:' '},'missing_fields']]) {
    const r=await send('/api/projects/suggest',{...payload,...change}); assert.equal(r.status,400); assert.equal((await r.json()).error,code);
  }
  assert.equal((await send('/api/projects/suggest',payload,undefined,'https://other.example')).status,403);
  assert.equal((await send('/api/projects/suggest',{...payload,website:'bot'})).status,201); assert.equal(data.size,0);
  for (let i=0;i<5;i++) assert.equal((await send('/api/projects/suggest',{...payload,consent:false},undefined,origin,'limited-ip')).status,400);
  assert.equal((await send('/api/projects/suggest',payload,undefined,origin,'limited-ip')).status,429);
  const created = await send('/api/projects/suggest',payload); assert.equal(created.status,201);
  const result=await created.json(), {id}=result; assert.deepEqual(result,{id,status:'pending'});
  const r=data.get(id); assert.equal(r.title,'Trilhas do planalto'); assert.equal(r.owner_id,unlinked); assert.equal(r.origin,'public_form');
  assert.equal((await (await send('/api/projects')).json()).count,0);
  assert.equal((await send('/api/project?id='+id)).status,404);
  assert.equal((await send('/api/admin/projects')).status,401);
  assert.equal((await send('/api/admin/projects?status=pending',undefined,member)).status,403);
  assert.equal((await (await send('/api/admin/projects?status=pending',undefined,admin)).json()).projects[0].review_note,payload.responsible);
  const approval={id,owner_type:'place',owner_id:ownerId,status:'approved',title:r.title,sources:r.sources,expected_updated_at:r.updated_at};
  assert.equal((await send('/api/admin/projects',approval,member)).status,403);
  assert.equal((await send('/api/admin/projects',{...approval,owner_id:unlinked},admin)).status,400);
  assert.equal((await send('/api/admin/projects',{...approval,sources:[]},admin)).status,400);
  assert.equal((await send('/api/admin/projects',{...approval,expected_updated_at:'2026-12-09T00:00:00.000Z'},admin)).status,409);
  assert.equal((await send('/api/admin/projects',approval,admin)).status,200);
  const published=(await (await send('/api/project?id='+id)).json()).project;
  assert.equal(published.owner_id,ownerId); assert.equal(published.review_note,undefined); assert.equal(published.origin,undefined);
  const other = await (await send('/api/projects/suggest',payload)).json();
  assert.equal((await send('/api/admin/projects/reject',{id:other.id},member)).status,403);
  assert.equal((await send('/api/admin/projects/reject',{id:other.id,expected_updated_at:'2026-12-09T00:00:00.000Z'},admin)).status,409);
  assert.equal((await send('/api/admin/projects/reject',{id:other.id},admin)).status,200);
  assert.equal((await send('/api/admin/projects/reject',{id:other.id},admin)).status,409);
  assert.equal((await send('/api/project?id='+other.id)).status,404);
  assert.ok(audits.some(a=>a.action==='project.reject'));
});
globalThis.fetch=previousFetch;
