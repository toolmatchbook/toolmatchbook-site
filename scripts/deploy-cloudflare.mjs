import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const worker = 'toolmatchbook-site';
const account = '7288e1fde5422624a6a3e14a8ae338ab';
const service = '/accounts/' + account + '/workers';
const origin = 'https://api.cloudflare.com/client/v4';
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.svg':'image/svg+xml','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8'};
const metadata = JSON.parse(await readFile('worker-metadata.json', 'utf8'));
if (metadata.main_module !== 'worker.mjs' ||
    !metadata.bindings.some(x => x.type === 'analytics_engine' && x.name === 'Analytics' && x.dataset === 'Analytics') ||
    !metadata.bindings.some(x => x.type === 'assets' && x.name === 'ASSETS') ||
    !metadata.assets.config.run_worker_first.includes('/api/event')) {
  throw new Error('Required Worker configuration is missing');
}
const root = path.resolve('dist');
const manifest = {};
const assets = new Map();
for (const entry of await readdir(root,{recursive:true,withFileTypes:true})) {
  if (entry.isSymbolicLink()) throw new Error('Symlinks are not deployable');
  if (!entry.isFile() || ['_headers','_redirects'].includes(entry.name)) continue;
  const file = path.join(entry.parentPath,entry.name);
  const url = '/' + path.relative(root,file).split(path.sep).join('/');
  const ext = path.extname(url);
  if (!Object.hasOwn(mime, ext) || url.split('/').some(segment => segment.startsWith('.'))) {
    throw new Error('Unexpected public asset: ' + url);
  }
  const body = await readFile(file);
  if (url.startsWith('/reviews/') && body.toString().includes('data-review=') &&
      !body.toString().includes('/api/event')) throw new Error('Review built with Analytics disabled');
  const hash = createHash('sha256').update(body).update(ext).digest('hex').slice(0,32);
  manifest[url] = {hash,size:body.length};
  assets.set(hash,{body,type:mime[ext]});
}
if (!manifest['/index.html'] || !manifest['/reviews/ai-coding-cli-test/index.html']) throw new Error('Missing required HTML');
if (process.argv.includes('--dry-run')) {
  console.log('Validated ' + Object.keys(manifest).length + ' assets and Analytics binding; no network calls.');
  process.exit(0);
}
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token) throw new Error('CLOUDFLARE_API_TOKEN is not configured');
async function request(url, credential, {method, body, json=false}) {
  const headers = {Authorization:'Bearer '+credential};
  if (json) headers['content-type']='application/json';
  const r = await fetch(origin+url,{method,headers,body:json?JSON.stringify(body):body,redirect:'error',signal:AbortSignal.timeout(90000)});
  let result;
  try { result=await r.json(); } catch { throw new Error(method+' '+url+' returned non-JSON HTTP '+r.status); }
  if (!r.ok || result.success === false) {
    const codes = result.errors?.map(error=>Number(error.code)).filter(Number.isFinite).join(', ') || '-';
    throw new Error(method+' '+url+' failed: HTTP '+r.status+'; Cloudflare error '+codes);
  }
  return result.result;
}
const scriptPath=service+'/scripts/'+worker;
const session = await request(scriptPath+'/assets-upload-session',token,{method:'POST',json:true,body:{manifest}});
if (!session?.jwt || !Array.isArray(session.buckets)) throw new Error('Missing asset session');
let completion = session.buckets.length===0 ? session.jwt : undefined;
for (const bucket of session.buckets) {
  const form = new FormData();
  for(const hash of bucket) {
    const file=assets.get(hash);
    if(!file) throw new Error('Unexpected requested asset');
    form.append(hash,new Blob([file.body.toString('base64')],{type:file.type}),hash);
  }
  const result=await request(service+'/assets/upload?base64=true',session.jwt,{method:'POST',body:form});
  if(result?.jwt)completion=result.jwt;
}
if(!completion)throw new Error('Missing completion token');
metadata.assets.jwt=completion;
const form=new FormData();
form.append('metadata',new Blob([JSON.stringify(metadata)],{type:'application/json'}),'metadata');
for(const [name,file,type] of [['worker.mjs','worker.mjs','application/javascript+module'],['src/tools.mjs','src/tools.mjs','application/javascript+module'],['_headers','public/_headers','text/plain']]){
  form.append(name,new Blob([await readFile(file)],{type}),name);
}
const result=await request(scriptPath,token,{method:'PUT',body:form});
console.log('Worker deployed: '+worker+' '+(result?.deployment_id??''));
const site='https://toolmatchbook.cc.cd';
for(const [url,expected] of [['/','Tool Matchbook'],['/reviews/ai-coding-cli-test/','/api/event']]){
  let ok=false;
  for(let attempt=0;attempt<5&&!ok;attempt++){
    try { const r=await fetch(site+url,{signal:AbortSignal.timeout(10000),headers:{'cache-control':'no-cache'}}); ok=r.ok&&(await r.text()).includes(expected); }catch {}
    if(!ok) await new Promise(resolve=>setTimeout(resolve,2000));
  }
  if(!ok)throw new Error('Deployment succeeded but website smoke test failed for '+url);
}
