const $=id=>document.getElementById(id);
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const valid=new Set(articles.map(a=>a.id));
const loadSet=key=>{try{return new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{return new Set()}};
const saved=loadSet('atlas-saved'),visited=loadSet('atlas-read');
const persist=(key,set)=>{try{localStorage.setItem(key,JSON.stringify([...set]))}catch{}};
let current='rag',onlySaved=false;
const opened=new Set([groups[0].title]);
let availableCategories=groups.map(({title,en})=>({title,en})),apiConfigured=null;
function nav(){
 $('count').textContent=articles.length;
 $('navigation').innerHTML=groups.map(g=>{
 const list=articles.filter(a=>a.group===g.title&&(!onlySaved||saved.has(a.id)));
 if(!list.length)return '';
 return '<details class="group" data-group="'+safe(g.title)+'" '+(opened.has(g.title)||list.some(a=>a.id===current)||onlySaved?'open':'')+'><summary>'+safe(g.title)+'</summary><div class="group-links">'+list.map(a=>'<a class="nav-link '+(a.id===current?'active':'')+'" href="#'+a.id+'" '+(a.id===current?'aria-current="page"':'')+'>'+safe(a.title)+'</a>').join('')+'</div></details>';
 }).join('')||'<div class="empty">저장한 개념이 없습니다.</div>';
 document.querySelectorAll('details[data-group]').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)opened.add(d.dataset.group);else opened.delete(d.dataset.group)}));
}
function diagram(a){
 const flow=a.flow.map((step,i)=>'<div class="flow-node '+(i===1?'highlight':'')+'">'+safe(step)+'</div>').join('<span class="flow-arr" aria-hidden="true">→</span>');
 if(a.id==='bge')return '<div class="bge-demo"><div class="demo-input">배송비가 얼마인가요?</div><div class="demo-down">↓</div><div class="demo-model">BGE-M3</div><div class="demo-down">↓</div><div class="branches"><div><strong>Dense</strong><span>[ 0.21, −0.43, 0.68, … ]</span><small>문장 의미를 벡터로 표현</small></div><div><strong>Sparse</strong><span>배송비: 0.8 · 얼마: 0.4</span><small>토큰의 중요도 표현</small></div><div><strong>Multi-vector</strong><span>[v₁, v₂, v₃, …]</span><small>토큰별 벡터 표현</small></div></div></div>';
 if(a.id==='kiwi'||a.id==='morpheme')return '<div class="demo-input">'+(a.id==='kiwi'?'배송비가 얼마인가요?':'상품을')+'</div><div class="demo-down">↓ 형태소 분석</div><div class="tokens">'+(a.id==='kiwi'?[['배송비','명사'],['가','조사'],['얼마','명사'],['이','서술격 조사'],['ᆫ가요','어미']]:[['상품','명사'],['을','조사']]).map(([t,p])=>'<div><strong>'+t+'</strong><small>'+p+'</small></div>').join('')+'</div>';
 if(a.id==='faithfulness'||a.id==='context-recall'||a.id==='hit'){const [n,d]=a.id==='faithfulness'?[4,5]:a.id==='context-recall'?[3,4]:[8,10];return '<div class="metric-example"><div class="metric-value">'+Math.round(n/d*100)+'<small>%</small></div><div class="metric-tiles">'+Array.from({length:d},(_,i)=>'<span class="'+(i<n?'yes':'no')+'">'+(i<n?'✓':'×')+'</span>').join('')+'</div><div class="metric-legend">'+n+'개 충족 / 전체 '+d+'개</div></div>'}
 return '<div class="flow">'+flow+'</div>';
}
function render(id,resetScroll=true){
 const a=articles.find(a=>a.id===id)||articles[0];current=a.id;opened.add(a.group);
 visited.add(current);persist('atlas-read',visited);
 const n=articles.indexOf(a),prev=articles[n-1],next=articles[n+1];
 $('article').innerHTML='<div class="breadcrumb"><span>개념 사전</span><span>›</span><b>'+safe(a.group)+'</b></div><section id="concept" class="concept" style="margin-top:0"><div class="article-head"><h1>'+safe(a.title)+'</h1><button id="save" class="save '+(saved.has(a.id)?'saved':'')+'" aria-pressed="'+saved.has(a.id)+'">'+(saved.has(a.id)?'★ 저장됨':'☆ 저장')+'</button></div><div class="ko">'+safe(a.ko)+'</div><p class="lead">'+safe(a.desc)+refs(a)+'</p></section><section id="visual"><h2>한눈에 보기</h2><div class="flow-panel"><div class="flow-label">'+safe(a.title)+' · 개념도</div>'+diagram(a)+'<div class="caption">이해를 돕기 위한 예시 · 수치 및 표현은 설명용</div></div></section><section id="example"><h2>실무 예시</h2><div class="example">'+safe(a.example)+'</div></section><section id="note"><h2>기억할 점</h2><div class="note">'+safe(a.note)+'</div>'+(a.plain?'<div class="plain-explanation"><h3>비전공자에게 한 줄로</h3><p>'+safe(a.plain)+'</p></div>':'')+'</section><section id="related"><h2>관련 개념</h2><div class="related">'+a.related.map(id=>articles.find(a=>a.id===id)).filter(Boolean).map(b=>'<a href="#'+b.id+'">'+safe(b.title)+' <span aria-hidden="true" style="margin-left:5px">›</span></a>').join('')+'</div></section><div class="source">참고 문서 · 공식 문서와 공개 자료를 바탕으로 정리'+sourceLinks(a)+'</div><div class="prevnext">'+(prev?'<a href="#'+prev.id+'"><small>이전 개념</small>'+safe(prev.title)+'</a>':'<span></span>')+(next?'<a href="#'+next.id+'"><small>다음 개념</small>'+safe(next.title)+'</a>':'')+'</div>';
 document.title=a.title+' · AI Atlas';
 if(a.generated){const meta=document.createElement('div');meta.className='generated-meta';meta.textContent='웹 검색으로 생성 · '+(a.createdAt||'').slice(0,10);$('article').querySelector('.breadcrumb').append(meta)}
 $('save').onclick=()=>{saved.has(a.id)?saved.delete(a.id):saved.add(a.id);persist('atlas-saved',saved);render(a.id,false)};
 $('progress-label').textContent=[...visited].filter(id=>valid.has(id)).length+' / '+articles.length;
 $('progress').style.width=100*[...visited].filter(id=>valid.has(id)).length/articles.length+'%';
 nav();
 if(resetScroll)window.scrollTo({top:0,behavior:'instant'});
}
function closeMobile(){$('sidebar').classList.remove('open');$('overlay').hidden=true;$('menu').setAttribute('aria-expanded','false')}
function onHash(){const id=decodeURIComponent(location.hash.slice(1));if(valid.has(id)){render(id);closeMobile()}else{render('rag');history.replaceState(null,'','#rag')}}
window.addEventListener('hashchange',onHash);
$('bookmarks').onclick=()=>{onlySaved=!onlySaved;$('bookmarks').setAttribute('aria-pressed',onlySaved);nav();if(innerWidth<=750){$('sidebar').classList.add('open');$('overlay').hidden=false}};
$('menu').onclick=()=>{const open=$('sidebar').classList.toggle('open');$('overlay').hidden=!open;$('menu').setAttribute('aria-expanded',String(open))};
$('overlay').onclick=closeMobile;
document.querySelectorAll('[data-scroll]').forEach(el=>el.onclick=e=>{e.preventDefault();document.querySelector(el.getAttribute('href'))?.scrollIntoView({behavior:'smooth'})});
const dialog=$('search-dialog');
function search(){const words=$('q').value.toLowerCase().trim().split(/\s+/).filter(Boolean);const matches=articles.filter(a=>words.every(w=>[a.title,a.ko,a.desc,a.group,a.en,a.example].join(' ').toLowerCase().includes(w))).slice(0,30);
 $('results').innerHTML=matches.map(a=>'<a class="result" href="#'+a.id+'"><strong>'+safe(a.title)+'</strong> · '+safe(a.ko)+'<small>'+safe(a.group)+' · '+safe(a.desc)+'</small></a>').join('')||'<p class="empty">일치하는 개념이 없습니다.</p><button class="search-add" id="search-discover">새 개념 웹 검색하기</button>';
 const add=$('search-discover');if(add)add.onclick=()=>{const term=$('q').value.trim();dialog.close();openDiscover(term)};
 $('results').querySelectorAll('a').forEach(a=>a.onclick=()=>dialog.close());
}
function openSearch(){if(!dialog.open){dialog.showModal();$('q').value='';search();$('q').focus()}}
$('search-open').onclick=openSearch;$('q').oninput=search;$('close').onclick=()=>dialog.close();
$('q').onkeydown=e=>{if(e.key==='Enter'){$('results').querySelector('a')?.click()}};
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dialog.open?dialog.close():openSearch()}});
function sourceLinks(a){return (a.sources||[a.source]).map((s,i)=>'<a href="'+safe(s[1])+'" target="_blank" rel="noopener noreferrer">'+(a.generated?'['+(i+1)+'] ':'')+safe(s[0])+' ↗</a>').join('')}
function refs(a){return a.generated?' <span class="inline-refs">'+(a.sources||[a.source]).map((s,i)=>'<a title="'+safe(s[0])+'" href="'+safe(s[1])+'" target="_blank" rel="noopener noreferrer">['+(i+1)+']</a>').join(' ')+'</span>':''}
function mergeGenerated(list){
 for(const a of list||[]){
  if(!a||valid.has(a.id))continue;
  if(!groups.some(g=>g.title===a.group))groups.push({title:a.group,en:a.en,items:[]});
  articles.push(a);valid.add(a.id);
 }
}
const discoverDialog=$('discover-dialog');
let generating=false;
function showStatus(message,kind=''){const node=$('discover-status');node.textContent=message;node.className='discover-status '+kind;node.hidden=!message;}
function populateCategories(){const selected=$('category').value;$('category').innerHTML='<option value="">AI가 자동 분류</option>'+availableCategories.map(g=>'<option value="'+safe(g.title)+'">'+safe(g.title)+'</option>').join('');$('category').value=selected}
function updateAvailability(){
 $('discover-submit').disabled=generating||apiConfigured!==true;
 if(apiConfigured===false)showStatus('OpenAI API 연결이 아직 설정되지 않았습니다. 연결 후 자동 검색을 이용할 수 있어요.','warning');
 else if(apiConfigured===null)showStatus('서버 연결 상태를 확인하고 있어요.');
 else showStatus('');
}
async function loadRemote(){
 try{const res=await fetch('/api/concepts',{cache:'no-store'});const data=await res.json();if(!res.ok)throw Error(data.error||'저장소 연결 실패');
  mergeGenerated(data.articles);availableCategories=data.categories||availableCategories;apiConfigured=data.configured;populateCategories();updateAvailability();
 }catch{apiConfigured=null;showStatus('서버 연결이 원활하지 않아요. 창을 다시 열어 재시도해주세요.','warning');$('discover-submit').disabled=true;}
}
async function initialize(){
 const requested=decodeURIComponent(location.hash.slice(1));if(!requested||valid.has(requested))onHash();
 await loadRemote();onHash();
}
async function openDiscover(term=''){
 if(generating)return;
 closeMobile();$('term').value=term;$('category').value='';populateCategories();updateAvailability();if(!discoverDialog.open)discoverDialog.showModal();$('term').focus();
 await loadRemote();nav();
}
$('discover-open').onclick=()=>openDiscover();
$('discover-close').onclick=()=>{if(!generating)discoverDialog.close()};
discoverDialog.addEventListener('cancel',e=>{if(generating)e.preventDefault()});
$('discover-form').onsubmit=async e=>{
 e.preventDefault();if(generating||apiConfigured!==true)return;
 generating=true;$('discover-submit').disabled=true;$('discover-close').disabled=true;$('term').disabled=true;$('category').disabled=true;$('discover-submit').textContent='검색·생성 중…';
 showStatus('공식 문서와 공개 자료를 검색하고 개념도를 생성하는 중입니다. 잠시 기다려 주세요.','working');
 try{
  const res=await fetch('/api/discover',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({term:$('term').value.trim(),category:$('category').value})});
  const data=await res.json();
  if(res.status===409&&data.existingId){await loadRemote();onlySaved=false;$('bookmarks').setAttribute('aria-pressed','false');location.hash=data.existingId;render(data.existingId);discoverDialog.close();return;}
  if(!res.ok)throw Error(data.error||'개념 추가 실패');
  if(!data.article)throw Error('서버 응답을 확인할 수 없어요.');
  mergeGenerated([data.article]);onlySaved=false;$('bookmarks').setAttribute('aria-pressed','false');location.hash=data.article.id;render(data.article.id);discoverDialog.close();showStatus('');
 }catch(err){showStatus(err.message||'검색 중 오류가 발생했어요.','warning')}
 finally{generating=false;$('discover-close').disabled=false;$('term').disabled=false;$('category').disabled=false;$('discover-submit').disabled=apiConfigured!==true;$('discover-submit').textContent='웹 검색하고 추가'}
};
initialize();
