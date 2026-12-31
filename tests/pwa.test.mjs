import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {webcrypto} from 'node:crypto';
const code=await readFile('dist/sw.js','utf8');
const BASE='https://atlas.test/wiki/';
const keys=JSON.parse(code.split('\n')[1].slice('const ASSET_HASHES='.length,-1));
const assets=new Map(await Promise.all(Object.keys(keys).map(async path=>[new URL(path,BASE).href,await readFile(path==='./'?'dist/index.html':'dist/'+path.slice(2))])));
function mock({network=true,auth=200,corrupt=false}={}){
 const entries=new Map([['ai-atlas-offline:/wiki/:old',new Map([['old','old']])]]);
 const handlers={};let skip=false,claimed=false;
 const state={network,auth,corrupt};
 const caches={async open(name){if(!entries.has(name))entries.set(name,new Map());const m=entries.get(name);return{async put(key,res){m.set(key,res.clone())},async match(key){return m.get(key)?.clone()}}},async keys(){return [...entries.keys()]},async delete(key){return entries.delete(key)}};
 const self={registration:{scope:BASE},addEventListener:(type,fn)=>handlers[type]=fn,skipWaiting(){skip=true},clients:{claim(){claimed=true}}};
 const fetch=async(req,opts)=>{if(!state.network)throw Error('offline');if(state.auth!==200)return new Response('authentication required',{status:state.auth});const url=typeof req==='string'?req:req.url;if(!assets.has(url))return new Response('other');return new Response(state.corrupt&&url.endsWith('data.js')?'bad':assets.get(url))};
 vm.runInNewContext(code,{self,URL,Response,fetch,caches,crypto:webcrypto,Uint8Array,Map,Object,Promise});
 return {state,entries,handlers,get skipped(){return skip},get claimed(){return claimed}};
}
function lifecycle(m,name){let promise;m.handlers[name]({waitUntil(p){promise=p}});return promise}
function fetchEvent(m,url,mode='navigate'){let response;m.handlers.fetch({request:{url,mode,method:'GET'},respondWith(p){response=p}});return response}
test('Install caches a complete verified release, then activation replaces old release',async()=>{const m=mock();await lifecycle(m,'install');assert.equal(m.skipped,true);assert.equal(m.entries.size,2);await lifecycle(m,'activate');assert.equal(m.entries.size,1);assert.equal(m.claimed,true);assert.equal([...m.entries.values()][0].size,assets.size)});
test('All wiki resources work offline after installation',async()=>{const m=mock();await lifecycle(m,'install');await lifecycle(m,'activate');m.state.network=false;const page=await fetchEvent(m,BASE);assert.match(await page.text(),/AI Atlas/);for(const url of assets.keys()){if(url===BASE)continue;const res=await fetchEvent(m,url,'same-origin');assert.deepEqual(Buffer.from(await res.arrayBuffer()),assets.get(url))}});
test('Corrupted or partial new release is rejected; old cache is retained',async()=>{const m=mock({corrupt:true});await assert.rejects(lifecycle(m,'install'));assert.equal(m.skipped,false);assert.equal(m.entries.has('ai-atlas-offline:/wiki/:old'),true)});
test('Online authentication failure is not replaced by cached page',async()=>{const m=mock();await lifecycle(m,'install');m.state.auth=401;assert.equal((await fetchEvent(m,BASE)).status,401);m.state.auth=403;assert.equal((await fetchEvent(m,BASE)).status,403)});
test('Auth and external URLs are not intercepted',()=>{const m=mock();assert.equal(fetchEvent(m,'https://atlas.test/signin-with-chatgpt'),undefined);assert.equal(fetchEvent(m,'https://other.test/'),undefined)});
test('Offline cache status confirms every asset exists',async()=>{const m=mock();await lifecycle(m,'install');let result,p; m.handlers.message({data:{type:'ATLAS_OFFLINE_STATUS'},ports:[{postMessage(d){result=d}}],waitUntil(v){p=v}});await p;assert.equal(result.ready,true);assert.ok(result.release)});
test('No offline snapshot yet shows a connection notice',async()=>{const m=mock({network:false});const res=await fetchEvent(m,BASE);assert.equal(res.status,503);assert.match(await res.text(),/먼저 인터넷에 연결해주세요/)});

// GitHub Pages hosts project sites beneath /repository-name/, not at the origin root.
test('Project Pages manifest and worker remain within the repository path',async()=>{
 const manifest=JSON.parse(await readFile('dist/manifest.webmanifest','utf8'));
 const page=new URL('https://subeen2.github.io/ai-atlas/');
 for(const key of ['id','start_url','scope'])assert.equal(new URL(manifest[key],page).href,page.href);
 for(const icon of manifest.icons)assert.ok(new URL(icon.src,page).href.startsWith(page.href));
 for(const asset of Object.keys(keys))assert.ok(new URL(asset,page).href.startsWith(page.href));
 const html=await readFile('dist/index.html','utf8');
 for(const resource of html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g))assert.ok(new URL(resource[1],page).href.startsWith(page.href));
 const pwa=await readFile('dist/pwa.js','utf8');
 assert.ok(pwa.includes("register('./sw.js',{scope:'./'"));
});
