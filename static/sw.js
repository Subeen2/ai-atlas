// The build injects a content-hashed release ID and hashes of every offline asset.
// A release is usable only after every file has been verified and cached together.
const BASE=new URL('./',self.registration.scope);
const PREFIX='ai-atlas-offline:'+BASE.pathname+':';
const CACHE=PREFIX+RELEASE;
const ASSETS=new Map(Object.entries(ASSET_HASHES).map(([path,hash])=>[new URL(path,BASE).href,hash]));
const HOME=new URL('./',BASE).href;
async function hash(response){const bytes=await response.clone().arrayBuffer();return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('')}
async function installRelease(){
 const cache=await caches.open(CACHE);
 try{
  // Fetch the whole snapshot without using HTTP caches; never cache redirects or sign-in pages.
  await Promise.all([...ASSETS].map(async ([url,expected])=>{
   const res=await fetch(url,{cache:'no-store',credentials:'same-origin',redirect:'error'});
   if(!res.ok||res.redirected||res.type==='opaque'||res.type==='opaqueredirect'||await hash(res)!==expected)throw new Error('Offline asset verification failed');
   await cache.put(url,res);
  }));
 }catch(error){await caches.delete(CACHE);throw error}
}
self.addEventListener('install',event=>event.waitUntil(installRelease().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
function offlineNotice(){return new Response('<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI Atlas</title></head><body><h1>먼저 인터넷에 연결해주세요.</h1><p>위키를 한 번 온라인에서 열어 오프라인 저장을 완료해야 합니다.</p><a href="./">다시 시도</a></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})}
async function navigation(request){
 const cache=await caches.open(CACHE);
 try{
  // Online requests still honor the host's authentication response. Keep release assets consistent.
  const response=await fetch(request,{cache:'no-store'});
  if(response.status===401||response.status===403||response.status===0||response.redirected||!response.ok)return response;
  const body=await response.clone().text();
  if(!body.includes('name="atlas-application" content="ai-atlas"'))return response;
  return await cache.match(HOME)||response;
 }catch{return await cache.match(HOME)||offlineNotice()}
}
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==BASE.origin)return;
 if(req.mode==='navigate'&&(url.pathname===BASE.pathname||url.pathname===new URL('index.html',BASE).pathname)){
  event.respondWith(navigation(req));return;
 }
 if(ASSETS.has(url.href)&&url.href!==HOME){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(url.href)||fetch(req)})());
 }
});
self.addEventListener('message',event=>{
 if(event.data?.type==='ATLAS_OFFLINE_STATUS'){
  event.waitUntil((async()=>{
   const cache=await caches.open(CACHE);
   const ready=(await Promise.all([...ASSETS.keys()].map(url=>cache.match(url)))).every(Boolean);
   event.ports[0]?.postMessage({ready,release:RELEASE});
  })());
 }
});
