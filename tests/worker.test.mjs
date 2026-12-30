import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
const origin='https://atlas.test';
const auth={'oai-authenticated-user-id':'owner'};
const request=(path,body,headers={})=>new Request(origin+path,{method:body===undefined?'GET':'POST',headers:{...auth,...(body===undefined?{}:{Origin:origin,'Content-Type':'application/json'}),...headers},...(body===undefined?{}:{body:JSON.stringify(body)})});
function db(){
 const rows=[];
 return {rows,prepare(sql){return {args:[],bind(...args){this.args=args;return this},async all(){return {results:rows.map(r=>({article_json:r.article_json}))}},async run(){const [id,name_key,article_json,created_at]=this.args;if(rows.some(r=>r.id===id||r.name_key===name_key))return{meta:{changes:0}};rows.push({id,name_key,article_json,created_at});return{meta:{changes:1}}},async first(){return rows.find(r=>r.name_key===this.args[0])}}}}
}
const draft={title:'HNSW',ko:'계층적 탐색 그래프',group:'벡터 검색과 저장소',desc:'여러 층의 그래프를 탐색해 근사 최근접 이웃을 효율적으로 찾는 인덱스예요.',flow:['질의 벡터','상위 그래프 탐색','하위 탐색','유사 후보'],example:'큰 벡터 컬렉션에서 후보를 좁혀 검색하는 예시예요.',note:'그래프 연결 수와 탐색 폭에 따른 비용과 재현율의 균형이 필요해요.',related:['faiss','index','missing'],source_urls:['https://github.com/facebookresearch/faiss/wiki/Faiss-indexes']};
function response(d=draft,{search=true,source=draft.source_urls[0]}={}){
 return new Response(JSON.stringify({status:'completed',output:[...(search?[{type:'web_search_call',status:'completed',action:{sources:[{url:source,title:'FAISS index guide'}]}}]:[]),{type:'message',content:[{type:'output_text',text:JSON.stringify(d),annotations:[]}]}]}),{headers:{'content-type':'application/json'}});
}
async function withFetch(mock,fn){const original=globalThis.fetch;globalThis.fetch=mock;try{await fn()}finally{globalThis.fetch=original}}
test('static content and existing wiki preserved',async()=>{const r=await worker.fetch(request('/'),{});assert.equal(r.status,200);assert.match(await r.text(),/discover-dialog/);const d=await worker.fetch(request('/data.js'),{});assert.match(await d.text(),/ColBERT/);});
test('without a key: configuration status and no generation',async()=>{let env={DB:db()};let r=await worker.fetch(request('/api/concepts'),env);assert.equal((await r.json()).configured,false);r=await worker.fetch(request('/api/discover',{term:'HNSW'}),env);assert.equal(r.status,503);assert.equal((await r.json()).code,'API_NOT_CONFIGURED');assert.equal(env.DB.rows.length,0)});
test('existing term duplicate is redirected with no API call',async()=>{const r=await worker.fetch(request('/api/discover',{term:'FAISS'}),{DB:db()});assert.equal(r.status,409);assert.equal((await r.json()).existingId,'faiss')});
test('invalid category and cross-origin mutation rejected',async()=>{const env={DB:db()};assert.equal((await worker.fetch(request('/api/discover',{category:'bad'}),env)).status,400);assert.equal((await worker.fetch(request('/api/discover',{term:'HNSW'},{Origin:'https://other.test'}),env)).status,403)});
test('unauthenticated read and write rejected',async()=>{assert.equal((await worker.fetch(new Request(origin+'/api/concepts'),{})).status,401);assert.equal((await worker.fetch(new Request(origin+'/api/discover',{method:'POST'}),{})).status,401)});
test('verified research creates a category article and persists it; duplicate blocked',async()=>{
 const env={DB:db(),OPENAI_API_KEY:'test-key'};
 let calls=0;
 await withFetch(async(url,opts)=>{calls++;assert.equal(url,'https://api.openai.com/v1/responses');const body=JSON.parse(opts.body);assert.equal(body.tools[0].type,'web_search');assert.equal(body.text.format.type,'json_schema');return response()},async()=>{
 let r=await worker.fetch(request('/api/discover',{term:'HNSW'}),env);assert.equal(r.status,201);const a=(await r.json()).article;assert.equal(a.title,'HNSW');assert.equal(a.flow.length,4);assert.deepEqual(a.related,['faiss','index']);assert.equal(a.sources.length,1);assert.equal(a.group,'벡터 검색과 저장소');assert.equal(env.DB.rows.length,1);
 r=await worker.fetch(request('/api/concepts'),env);assert.equal((await r.json()).articles[0].id,a.id);
 r=await worker.fetch(request('/api/discover',{term:'HNSW'}),env);assert.equal(r.status,409);assert.equal(calls,1);
 });
});
test('unverified source or no actual web search is never saved',async()=>{for(const mock of [()=>response({...draft,source_urls:['https://invented.test/']}),()=>response(draft,{search:false})]){const env={DB:db(),OPENAI_API_KEY:'test-key'};await withFetch(mock,async()=>{const r=await worker.fetch(request('/api/discover',{term:'HNSW'}),env);assert.equal(r.status,502);assert.equal(env.DB.rows.length,0)})}});
test('invalid diagram or wrong category is rejected',async()=>{for(const d of [{...draft,flow:['one']},{...draft,group:'자연어 처리'}]){const env={DB:db(),OPENAI_API_KEY:'test-key'};await withFetch(()=>response(d),async()=>{const r=await worker.fetch(request('/api/discover',{term:'HNSW',category:'벡터 검색과 저장소'}),env);assert.equal(r.status,502);assert.equal(env.DB.rows.length,0)})}});
test('provider quota error safely displayed',async()=>{const env={DB:db(),OPENAI_API_KEY:'test-key'};
 await withFetch(()=>new Response('',{status:429}),async()=>{const r=await worker.fetch(request('/api/discover',{term:'HNSW'}),env);assert.equal(r.status,429);assert.equal(env.DB.rows.length,0)});
});
