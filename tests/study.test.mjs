import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const code=await readFile('static/app.js','utf8');
const data=await readFile('client/data.js','utf8');
function setup(mobile=true){
 const elements=new Map(), storage=new Map(), listeners={};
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
