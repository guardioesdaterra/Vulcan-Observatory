import test from 'node:test'; import assert from 'node:assert/strict'; import {currentReels,canonicalFor,hasPublicationProof} from './postsReelLinks.mjs';
const id='alpha',eventId='camara-2026-12-10', title='Public title',speaker='Public speaker',file='alpha.mp4';
const manifest={session:eventId,reels:[{id,title,speaker,file}]}; const [r]=currentReels(manifest);
const p={id,eventId,title,speaker,status:'published',slug:'editable',url:'https://vulcan-preview.earthguardians-host.workers.dev/videos/reels/alpha.mp4'};
test('stable public fallback and optional strict identity switch',()=>{
 assert.equal(r.fallback,'/videos/?reel=alpha'); assert.equal(canonicalFor(r,{reels:[p]}),'/posts/reels/editable/');
 for(const row of [{...p,status:'pending'},{...p,eventId:'other'},{...p,id:'other'},{...p,slug:'../wrong'},{...p,url:'https://example.invalid/x.mp4'}]) assert.equal(canonicalFor(r,{reels:[row]}),null);
 assert.equal(canonicalFor(r,{reels:[p,p]}),null); assert.equal(canonicalFor(r,null),null);
});
test('no drafts, private, unsafe or ambiguous /videos IDs',()=>{
 const x={id,title,speaker,file};
 const out=currentReels({...manifest, reels:[x,{...x,id:'draft',status:'draft'},{...x,id:'private',visibility:'private'},{...x,id:'unsafe',url:'https://example.invalid/x.mp4'}],events:[{id:'another',reels:[x]}]});
 assert.deepEqual(out,[]);
});
test('only approved events appear, but excluded events still reserve duplicate /videos IDs',()=>{
 const x={id,title,speaker,file};
 const out=currentReels({...manifest,reels:[x,{...x,id:'unique'}],events:[
  {id:'prata-ativa-2024',reels:[x,{...x,id:'private-event-public-looking'}]},
  {id:'almg-2025-11-18',reels:[{...x,id:'assembly'}]},
 ]});
 assert.deepEqual(out.map(x=>[x.eventId,x.id]),[[eventId,'unique'],['almg-2025-11-18','assembly']]);
});
test('publication requires exactly one head marker across the document',()=>{
 const head={},body={},expected='camara-2026-12-10:alpha:/posts/reels/editable/';
 const marker=(s=expected,parentElement=head)=>({parentElement,getAttribute:()=>s});
 const doc=(...markers)=>({head,querySelectorAll:()=>markers});
 assert.equal(hasPublicationProof(doc(marker()),expected),true);
 for(const d of [doc(),doc(marker('other')),doc(marker(expected,body)),doc(marker(),marker('other',body)),doc(marker(),marker())]) assert.equal(hasPublicationProof(d,expected),false);
});
