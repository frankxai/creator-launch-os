import { readFileSync, mkdirSync, writeFileSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import {execFileSync} from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Reads one canonical scalar. Deliberately strict: this exporter does not implement YAML, so
// anything it cannot read exactly is rejected rather than approximated. A folded block scalar
// (`>-`) would otherwise export the literal indicator as the promise, and a `\s*`-based pattern
// would let an empty value swallow the next key and defeat the missing-field guard.
const yamlString=(listing,key)=>{
 const match=listing.match(new RegExp('^'+key+':[ \\t]*(.*)$','m'));
 if(!match) throw Error(`Canonical listing is missing ${key}`);
 let raw=match[1].trim();
 if(!raw) throw Error(`Canonical listing has an empty ${key}`);
 if(/^[>|]/.test(raw)) throw Error(`Canonical listing ${key} uses a YAML block scalar; write it as a single-line value`);
 if(/^[[{]/.test(raw)) throw Error(`Canonical listing ${key} must be a string, not a collection`);
 if(/^["']/.test(raw)){
  const quote=raw[0];
  if(raw.length<2 || !raw.endsWith(quote)) throw Error(`Canonical listing ${key} has an unterminated quote`);
  const inner=raw.slice(1,-1);
  if(!inner.trim()) throw Error(`Canonical listing has an empty ${key}`);
  return inner;
 }
 raw=raw.replace(/[ \t]+#.*$/,'').trim();
 if(!raw) throw Error(`Canonical listing has an empty ${key}`);
 return raw;
};
// Every channel packet must carry the canonical offer, not a separately authored copy of it.
// A missing or unreadable field is an error rather than a fallback: defaulting would let a packet
// ship a price state or a promise that no human wrote.
export function canonicalOffer(listing) {
 return {shortDescription:yamlString(listing,'short_description'),priceState:yamlString(listing,'price_state')};
}
export function listingPacket({pkg,template,listing}) {
 const title=yamlString(listing,'title');
 if(title!==template.name || pkg.name!==template.id || pkg.version!==template.version || pkg.license!=='MIT' || template.license!=='MIT') throw Error('Canonical identity/version/license drift');
 const offer=canonicalOffer(listing);
 return {schemaVersion:'1.0.0',title,version:pkg.version,license:pkg.license,repository:template.sourceRepository,listingSha256:createHash('sha256').update(listing).digest('hex'),state:'REVIEW_ONLY_NOT_SUBMITTED',pricing:offer.priceState,description:offer.shortDescription,submission:'approval_required'};
}
export function verifyCapture(record,bytes,revision) {
 if(!['cover','thumbnail','mobile'].includes(record.name) || record.revision!==revision) throw Error('Untrusted capture identity or stale source revision');
 // A capture rendered from a dirty tree does not depict the revision it claims. Refuse the binding
 // rather than letting a later revert make the screenshot look like it matches HEAD.
 if(record.sourceBinding!=='verified') throw Error('Capture source binding is unverified: the working tree was dirty when it was rendered');
 if(bytes.length<24 || bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a' || bytes.readUInt32BE(16)!==record.viewport.width || bytes.readUInt32BE(20)!==record.viewport.height) throw Error('Capture PNG dimensions do not match its receipt');
 if(bytes.length!==record.bytes || createHash('sha256').update(bytes).digest('hex')!==record.sha256) throw Error('Capture bytes differ from source receipt');
 return {name:record.name,filename:record.name+'.png',revision,viewport:record.viewport,sha256:record.sha256,bytes:record.bytes,approval:'pending'};
}
function capturedAssets() {
 const directory=resolve(root,'test-results');
 // A capture-free export is legitimate: the documented flow extracts the release ZIP, which has
 // no .git, so asking Git for a revision here fails with `fatal: not a git repository` before the
 // script could report `missing_browser_capture`. Only resolve the revision once captures exist.
 if(!existsSync(directory))return [];
 const receipts=readdirSync(directory,{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>resolve(directory,e.name,'commercial-receipt.json')).filter(existsSync);
 if(receipts.length===0)return [];
 if(receipts.length!==1) throw Error('Exactly one commercial capture receipt is required');
 const revision=execFileSync('git',['rev-parse','HEAD'],{cwd:root}).toString().trim();
 const records=JSON.parse(readFileSync(receipts[0],'utf8'));
 if(records.length!==3 || new Set(records.map(r=>r.name)).size!==3) throw Error('Three distinct commercial captures are required');
 return records.map(record=>{if(!['cover','thumbnail','mobile'].includes(record.name)) throw Error('Untrusted capture identity');const path=resolve(dirname(receipts[0]),record.name+'.png');const bytes=readFileSync(path);return {...verifyCapture(record,bytes,revision),sourcePath:path};});
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
 const read=p=>readFileSync(resolve(root,p),'utf8');
 const packet=listingPacket({pkg:JSON.parse(read('package.json')),template:JSON.parse(read('template.manifest.json')),listing:read('marketplace.listing.yaml')});
 const config=JSON.parse(read('release/pipeline.json'));
 const assets=capturedAssets();
 for(const channel of ['github','vercel_templates','gumroad','envato']) {
  const dir=resolve(root,'dist/marketplace',channel);mkdirSync(dir,{recursive:true});
  const requirements={github:['source ZIP','SHA256SUMS','receipt.json','LICENSE','CHANGELOG.md'],vercel_templates:['Next.js App Router','README deploy button','working Vercel demo','reviewed screenshot'],gumroad:['source ZIP with notices','1280x720 cover','600x600 thumbnail','support scope','owner-approved listing and price'],envato:['category eligibility review','English HTML/PDF help','licensed distributable assets','preview ZIP','reviewed category-specific requirements']};
  writeFileSync(resolve(dir,'listing.json'),JSON.stringify({...packet,channel,demo:config.demo,required:requirements[channel],assets:assets.map((record)=>{const copy={...record};delete copy.sourcePath;return copy;}),captureState:assets.length?'source_bound_review_candidates':'missing_browser_capture',blockers:config.blockers},null,2)+'\n');
  for(const asset of assets) copyFileSync(asset.sourcePath,resolve(dir,asset.filename));
  writeFileSync(resolve(dir,'description.txt'),`${packet.title}\nVersion ${packet.version}. ${packet.description}\nMIT source; retain the included copyright and permission notice.\n${config.boundary}\nReview candidate. No listing has been submitted.\n`);
  if(channel==='envato') writeFileSync(resolve(dir,'documentation.html'),read('docs/release/setup.html'));
 }
 console.log('Exported four channel review packets. No network or publishing action performed.');
}
