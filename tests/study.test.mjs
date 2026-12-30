import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const code=await readFile('static/app.js','utf8');
const data=await readFile('dist/data.js','utf8');
const articleCount=vm.runInNewContext(data+';articles.length');
function setup(mobile=true,storage=new Map()){
 const elements=new Map(), listeners={};
 const element=id=>{if(!elements.has(id)){const attrs={},classes=new Set();elements.set(id,{attrs,hidden:false,textContent:'',style:{},classList:{toggle(n,v){v?classes.add(n):classes.delete(n)},contains:n=>classes.has(n)},setAttribute(n,v){attrs[n]=v},addEventListener(){},querySelectorAll(){return []},querySelector(){return null},focus(){},scrollIntoView(){}})}return elements.get(id)};
 const media={matches:mobile,addEventListener(n,fn){listeners.media=fn}};
 let hash='#rag';
 const location={get hash(){return hash},set hash(v){hash='#'+v.replace(/^#/,'');listeners.hashchange?.()}};
 const ctx={document:{getElementById:element,querySelectorAll:()=>[],addEventListener(){},body:element('body')},window:{scrollTo(){},addEventListener(n,fn){listeners[n]=fn}},location,history:{replaceState(){}},matchMedia:()=>media,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}};
 vm.runInNewContext(data+'\n'+code,ctx);
 return {element,storage,media,listeners,location};
}
test('mobile starts with hidden explanation, reveals and marks read only on request',()=>{
 const m=setup(), el=m.element;
 assert.equal(el('study').hidden,false);assert.equal(el('article').hidden,true);assert.equal(m.storage.has('atlas-read'),false);
 el('study-reveal').onclick();assert.equal(el('article').hidden,false);assert.equal(el('study-reveal').attrs['aria-expanded'],'true');assert.deepEqual(JSON.parse(m.storage.get('atlas-read')),['rag']);
 el('study-reveal').onclick();assert.equal(el('article').hidden,true);
});
test('next, previous and shuffle change term and hide previous answer',()=>{
 const m=setup(),el=m.element,first=el('study-term').textContent;
 el('study-reveal').onclick();el('study-next').onclick();assert.notEqual(el('study-term').textContent,first);assert.equal(el('article').hidden,true);
 el('study-prev').onclick();assert.equal(el('study-term').textContent,first);el('study-shuffle').onclick();assert.notEqual(el('study-term').textContent,first);assert.equal(el('article').hidden,true);
});
test('wiki mode and desktop retain full article; return to study hides it',()=>{
 const m=setup(),el=m.element;
 el('mode-wiki').onclick();assert.equal(el('article').hidden,false);assert.equal(el('study-card').hidden,true);
 el('mode-study').onclick();assert.equal(el('article').hidden,true);
 m.media.matches=false;m.listeners.media();assert.equal(el('study').hidden,true);assert.equal(el('article').hidden,false);
 const desktop=setup(false);assert.equal(desktop.element('article').hidden,false);assert.equal(desktop.element('study').hidden,true);
});
test('rating is available only after revealing and survives reload; changing rating replaces old status',()=>{
 const m=setup(),el=m.element;
 assert.equal(el('study-rating').hidden,true);
 el('rating-unknown').onclick();assert.equal(m.storage.has('atlas-study-ratings'),false);
 el('study-reveal').onclick();assert.equal(el('study-rating').hidden,false);
 el('rating-unknown').onclick();assert.equal(el('unknown-count').textContent,1);
 assert.equal(el('rating-unknown').attrs['aria-pressed'],'true');
 const reload=setup(true,m.storage),e=reload.element;
 assert.equal(e('unknown-count').textContent,1);assert.equal(e('article').hidden,true);
 e('study-reveal').onclick();assert.equal(e('rating-unknown').attrs['aria-pressed'],'true');
 e('rating-known').onclick();assert.equal(e('known-count').textContent,1);assert.equal(e('unknown-count').textContent,0);
 assert.deepEqual(JSON.parse(m.storage.get('atlas-study-ratings')),{rag:'known'});
});
test('unknown-only navigation skips other terms and mastering removes them until empty',()=>{
 const storage=new Map([['atlas-study-ratings',JSON.stringify({rag:'unknown',chunking:'known',embedding:'unknown'})]]);
 const m=setup(true,storage),el=m.element;
 el('scope-unknown').onclick();assert.equal(el('study-count').textContent,'1 / 2');
 el('study-next').onclick();assert.equal(m.location.hash,'#embedding');
 el('study-shuffle').onclick();assert.equal(m.location.hash,'#rag');
 el('study-reveal').onclick();el('rating-known').onclick();assert.equal(m.location.hash,'#embedding');assert.equal(el('unknown-count').textContent,1);assert.equal(el('article').hidden,true);
 el('study-reveal').onclick();el('rating-unknown').onclick();assert.equal(el('unknown-count').textContent,1);
 el('rating-known').onclick();assert.equal(el('study-empty').hidden,false);assert.equal(el('study-card').hidden,true);assert.equal(el('article').hidden,true);assert.equal(el('unknown-count').textContent,0);
 el('study-empty-all').onclick();assert.equal(el('study-empty').hidden,true);assert.equal(el('study-card').hidden,false);
});
test('empty unknown list stays empty, direct navigation restores full scope, desktop hides rating',()=>{
 const m=setup(),el=m.element;
 el('scope-unknown').onclick();assert.equal(el('study-empty').hidden,false);
 m.location.hash='bge';assert.equal(el('scope-all').attrs['aria-pressed'],'true');assert.equal(el('study-card').hidden,false);
 const d=setup(false);assert.equal(d.element('study-rating').hidden,true);d.element('rating-known').onclick();assert.equal(d.storage.has('atlas-study-ratings'),false);
});
test('all new terms integrate with existing study records and comparison panels',()=>{
 const m=setup(true,new Map([['atlas-study-ratings',JSON.stringify({rag:'known','bge-reranker':'unknown'})]])),el=m.element;
 assert.ok(articleCount>=241);assert.equal(el('count').textContent,articleCount);
 assert.equal(el('known-count').textContent,1);
 assert.equal(el('unknown-count').textContent,1);
 assert.equal(el('unrated-count').textContent,articleCount-2);
 el('scope-unknown').onclick();assert.equal(m.location.hash,'#bge-reranker');
 assert.equal(el('article').hidden,true);
 el('study-reveal').onclick();assert.equal(el('article').hidden,false);
 assert.match(el('article').innerHTML,/comparison-panel/);assert.match(el('article').innerHTML,/Bi-Encoder/);assert.match(el('article').innerHTML,/Cross-Encoder/);
 const desktop=setup(false);desktop.location.hash='hnsw';assert.match(desktop.element('article').innerHTML,/Flat Index/);assert.match(desktop.element('article').innerHTML,/IVF/);
});
