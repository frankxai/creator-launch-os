import {test} from 'node:test';
import assert from 'node:assert/strict';
import {listingPacket,verifyCapture} from '../scripts/export-marketplace.mjs';
import {projectTokens} from '../scripts/export-design-tokens.mjs';
const fixture=()=>({pkg:{name:'template',version:'1.0.0',license:'MIT'},template:{id:'template',name:'A Template',version:'1.0.0',license:'MIT',sourceRepository:'https://github.com/owner/template'},listing:'title: A Template\nshort_description: A template you can deploy.\nprice_state: free_core_paid_extension_decision_required\nstate: draft\n'});
test('channel packet binds the canonical listing and cannot advance publication or price',()=>{const a=listingPacket(fixture());assert.equal(a.state,'REVIEW_ONLY_NOT_SUBMITTED');assert.equal(a.pricing,'free_core_paid_extension_decision_required');assert.equal(a.description,'A template you can deploy.');assert.match(a.listingSha256,/^[a-f0-9]{64}$/);const f=fixture();f.listing+='description: revised\n';assert.notEqual(listingPacket(f).listingSha256,a.listingSha256);});
test('a changed price state or promise is carried into the packet, never left behind',()=>{const moved=fixture();moved.listing=moved.listing.replace('free_core_paid_extension_decision_required','paid_extension_required');const packet=listingPacket(moved);assert.equal(packet.pricing,'paid_extension_required');assert.notEqual(packet.pricing,listingPacket(fixture()).pricing);moved.listing=moved.listing.replace('A template you can deploy.','A rewritten promise.');assert.equal(listingPacket(moved).description,'A rewritten promise.');});
test('a listing without a price state or promise is rejected instead of defaulted',()=>{const noPrice=fixture();noPrice.listing=noPrice.listing.replace(/^price_state:.*\n/m,'');assert.throws(()=>listingPacket(noPrice),/price_state/);const noPromise=fixture();noPromise.listing=noPromise.listing.replace(/^short_description:.*\n/m,'');assert.throws(()=>listingPacket(noPromise),/short_description/);});
test('unreadable canonical scalars are rejected, never approximated',()=>{
 const folded=fixture();folded.listing=folded.listing.replace('short_description: A template you can deploy.','short_description: >-\n  A folded\n  promise.');
 assert.throws(()=>listingPacket(folded),/block scalar/);
 const literal=fixture();literal.listing=literal.listing.replace('short_description: A template you can deploy.','short_description: |\n  A literal promise.');
 assert.throws(()=>listingPacket(literal),/block scalar/);
 const empty=fixture();empty.listing=empty.listing.replace('short_description: A template you can deploy.\n','short_description:\n');
 assert.throws(()=>listingPacket(empty),/empty short_description/);
 const collection=fixture();collection.listing=collection.listing.replace('price_state: free_core_paid_extension_decision_required','price_state: [free, paid]');
 assert.throws(()=>listingPacket(collection),/must be a string/);
 const unterminated=fixture();unterminated.listing=unterminated.listing.replace('short_description: A template you can deploy.','short_description: "A template you can deploy.');
 assert.throws(()=>listingPacket(unterminated),/unterminated quote/);
});
test('quoted and commented canonical scalars read as the value, not the syntax',()=>{
 const quoted=fixture();quoted.listing=quoted.listing.replace('short_description: A template you can deploy.','short_description: "A quoted promise."');
 assert.equal(listingPacket(quoted).description,'A quoted promise.');
 const commented=fixture();commented.listing=commented.listing.replace('price_state: free_core_paid_extension_decision_required','price_state: free_core_paid_extension_decision_required  # still undecided');
 assert.equal(listingPacket(commented).pricing,'free_core_paid_extension_decision_required');
});
for(const field of ['name','version','license']) test('rejects '+field+' drift',()=>{const f=fixture();f.pkg[field]='different';assert.throws(()=>listingPacket(f),/drift/);});
test('tokens preserve authored CSS values and bind source bytes',()=>{const source=':root { --paper: #fff; --font: var(--source); --space: 1rem; }';const a=projectTokens([{path:'app.css',selector:':root'}],()=>source)[0];assert.deepEqual(a.tokens['--paper'],{$value:'#fff'});assert.deepEqual(a.tokens['--font'],{$value:'var(--source)'});assert.equal(Object.keys(a.tokens).length,3);assert.throws(()=>projectTokens([{path:'x',selector:'.missing'}],()=>source),/Missing/);});

test('commercial captures reject stale revisions, unsafe names and modified bytes', async()=>{
 const {createHash}=await import('node:crypto');const bytes=Buffer.alloc(24);Buffer.from('89504e470d0a1a0a','hex').copy(bytes);bytes.writeUInt32BE(1280,16);bytes.writeUInt32BE(720,20);
 const record={name:'cover',revision:'revision-a',sourceBinding:'verified',viewport:{width:1280,height:720},bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
 assert.equal(verifyCapture(record,bytes,'revision-a').filename,'cover.png');
 assert.throws(()=>verifyCapture({...record,sourceBinding:'unverified'},bytes,'revision-a'),/unverified/);
 assert.throws(()=>verifyCapture({...record,sourceBinding:undefined},bytes,'revision-a'),/unverified/);
 assert.throws(()=>verifyCapture(record,bytes,'revision-b'),/stale/);
 assert.throws(()=>verifyCapture({...record,name:'..\/private'},bytes,'revision-a'),/identity/);
 const modified=Buffer.from(bytes);modified[9]=1;assert.throws(()=>verifyCapture(record,modified,'revision-a'),/bytes differ/);
 assert.throws(()=>verifyCapture({...record,viewport:{width:600,height:600}},bytes,'revision-a'),/dimensions/);
});

test('Figma-ready SVG exports and VIS provenance sidecars follow Territory B and safety rules', async()=>{
 const {readFileSync,existsSync}=await import('node:fs');
 const {createHash}=await import('node:crypto');
 for(const svgPath of ['public/exports/figma/creator-launch-os-kit-cover.svg','public/exports/figma/creator-launch-os-architecture-sheet.svg']){
  const svg=readFileSync(new URL(`../${svgPath}`,import.meta.url),'utf8');
  assert.match(svg,/^<svg\s/);
  assert.match(svg,/<\/svg>\s*$/);
  assert.match(svg,/#fbf9f5/);
  assert.match(svg,/#221f1b/);
  assert.match(svg,/#c8322a/);
  assert.doesNotMatch(svg,/<foreignObject|<script|https?:\/\/[^"']+\.(?:png|jpg|webp)/i);
 }
 for(const img of ['public/images/creator-launch-kit-cover.webp','public/images/launch-desk-still-life.webp']){
  const sidecarPath=new URL(`../${img}.vis.provenance.json`,import.meta.url);
  assert.equal(existsSync(sidecarPath),true,`${img} must carry a VIS provenance sidecar`);
  const sidecar=JSON.parse(readFileSync(sidecarPath,'utf8'));
  const actualSha=createHash('sha256').update(readFileSync(new URL(`../${img}`,import.meta.url))).digest('hex');
  assert.equal(sidecar.schema_version,'1.0.0');
  assert.equal(sidecar.asset.relative_path,img);
  assert.equal(sidecar.asset.sha256,actualSha,`${img} provenance SHA-256 must match disk bytes`);
  assert.doesNotMatch(JSON.stringify(sidecar),/C:\\\\Users\\\\frank|\/Users\/frank/i,'No workstation path in MIT sidecar');
 }
});
