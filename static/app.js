const $=id=>document.getElementById(id);
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const valid=new Set(articles.map(a=>a.id));
const loadSet=key=>{try{return new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(x=>valid.has(x)))}catch{return new Set()}};
const saved=loadSet('atlas-saved'),visited=loadSet('atlas-read');
const persist=(key,set)=>{try{localStorage.setItem(key,JSON.stringify([...set]))}catch{}};
let current='rag',onlySaved=false;
const mobileLayout=matchMedia('(max-width: 750px)');
let studyMode=true, answerVisible=false, studyScope='all';
const ratingKey='atlas-study-ratings';
const ratings=new Map();
try{for(const [id,status] of Object.entries(JSON.parse(localStorage.getItem(ratingKey)||'{}'))){if(valid.has(id)&&(status==='known'||status==='unknown'))ratings.set(id,status)}}catch{}
const studyPool=()=>studyScope==='unknown'?articles.filter(a=>ratings.get(a.id)==='unknown'):articles;
function setRating(status){
 if(!mobileLayout.matches||!studyMode||!answerVisible||!['known','unknown'].includes(status))return;
 const before=studyPool(),index=before.findIndex(a=>a.id===current);
 ratings.set(current,status);
 try{localStorage.setItem(ratingKey,JSON.stringify(Object.fromEntries(ratings)))}catch{}
 if(studyScope==='unknown'&&status==='known'){
  const remaining=studyPool();
  if(remaining.length){goToStudy(remaining[Math.max(0,index)%remaining.length].id);return}
  answerVisible=false;window.scrollTo({top:0,behavior:'instant'});
 }
 syncStudy();
}
function setScope(scope){
 studyScope=scope;answerVisible=false;
 const pool=studyPool();
 if(pool.length&&!pool.some(a=>a.id===current)){goToStudy(pool[0].id);return}
 syncStudy();window.scrollTo({top:0,behavior:'instant'});
}
function syncStudy(){
 const mobile=mobileLayout.matches, quiz=mobile&&studyMode;
 const pool=studyPool(),empty=quiz&&!pool.length;
 const known=[...ratings.values()].filter(s=>s==='known').length,unknown=ratings.size-known;
 $('known-count').textContent=known;
 $('unknown-count').textContent=unknown;
 $('unrated-count').textContent=articles.length-ratings.size;
 $('study-filters').hidden=!quiz;
 $('scope-all').setAttribute('aria-pressed',String(studyScope==='all'));
 $('scope-unknown').setAttribute('aria-pressed',String(studyScope==='unknown'));
 $('study-empty').hidden=!empty;
 $('study-empty-title').textContent=known?'복습할 모르는 용어가 없어요!':'아직 모르는 용어가 없어요';
 $('study-empty-text').textContent=known?'모르는 용어 목록을 모두 확인했어요. 전체 용어에서 계속 학습할 수 있어요.':'설명을 본 뒤 모르겠어요를 체크하면 여기에 모여요.';
 $('study-count').textContent=(pool.findIndex(a=>a.id===current)+1)+' / '+pool.length;
 $('study-prev').disabled=pool.length<2;
 $('study-next').disabled=pool.length<2;
 $('study-shuffle').disabled=pool.length<2;
 $('study-rating').hidden=!quiz||!answerVisible||empty;
 $('rating-known').setAttribute('aria-pressed',String(ratings.get(current)==='known'));
 $('rating-unknown').setAttribute('aria-pressed',String(ratings.get(current)==='unknown'));
 $('rating-status').textContent=ratings.get(current)==='known'?'아는 용어로 저장됨':ratings.get(current)==='unknown'?'모르는 용어로 저장됨':'설명을 떠올릴 수 있었나요?';
 $('rating-next').disabled=pool.length<2;
 document.body.classList.toggle('study-active',quiz);
 $('study').hidden=!mobile;
 $('study-card').hidden=!quiz||empty;
 $('mode-study').setAttribute('aria-pressed',String(studyMode));
 $('mode-wiki').setAttribute('aria-pressed',String(!studyMode));
 $('article').hidden=quiz&&(!answerVisible||empty);
 $('study-reveal').setAttribute('aria-expanded',String(answerVisible));
 $('study-reveal').textContent=answerVisible?'설명 숨기기':'설명 보기';
 if(!quiz||(answerVisible&&!empty)){visited.add(current);persist('atlas-read',visited)}
 $('progress-label').textContent=visited.size+' / '+articles.length;
 $('progress').style.width=100*visited.size/articles.length+'%';
}
const opened=new Set([groups[0].title]);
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
function comparisons(a){
 if(typeof comparisonGroups==='undefined')return '';
 return comparisonGroups.filter(c=>c.rows.some(r=>r[0]===a.id)).map(c=>'<div class="comparison-panel"><h3>'+safe(c.title)+'</h3><div class="comparison-table"><div class="comparison-header"><span>기술</span><span>핵심 차이</span><span>선택 기준</span></div>'+c.rows.map(([id,diff,use])=>{const term=articles.find(x=>x.id===id);return term?'<div class="comparison-row '+(id===a.id?'selected':'')+'"><a href="#'+safe(id)+'" '+(id===a.id?'aria-current="true"':'')+'>'+safe(term.title)+'</a><span>'+safe(diff)+'</span><span>'+safe(use)+'</span></div>':''}).join('')+'</div></div>').join('');
}
function render(id,resetScroll=true){
 const a=articles.find(a=>a.id===id)||articles[0];
 if(resetScroll||current!==a.id)answerVisible=false;
 if(studyScope==='unknown'&&ratings.get(a.id)!=='unknown')studyScope='all';
 current=a.id;opened.add(a.group);
 const n=articles.indexOf(a),prev=articles[n-1],next=articles[n+1];
 $('article').innerHTML='<div class="breadcrumb"><span>개념 사전</span><span>›</span><b>'+safe(a.group)+'</b></div><section id="concept" class="concept" style="margin-top:0"><div class="article-head"><h1 tabindex="-1">'+safe(a.title)+'</h1><button id="save" class="save '+(saved.has(a.id)?'saved':'')+'" aria-pressed="'+saved.has(a.id)+'">'+(saved.has(a.id)?'★ 저장됨':'☆ 저장')+'</button></div><div class="ko">'+safe(a.ko)+'</div><p class="lead">'+safe(a.desc)+'</p></section><section id="visual"><h2>한눈에 보기</h2><div class="flow-panel"><div class="flow-label">'+safe(a.title)+' · 개념도</div>'+diagram(a)+'<div class="caption">이해를 돕기 위한 예시 · 수치 및 표현은 설명용</div></div>'+comparisons(a)+'</section><section id="example"><h2>실무 예시</h2><div class="example">'+safe(a.example)+'</div></section><section id="note"><h2>기억할 점</h2><div class="note">'+safe(a.note)+'</div>'+(a.plain?'<div class="plain-explanation"><h3>비전공자에게 한 줄로</h3><p>'+safe(a.plain)+'</p></div>':'')+'</section><div id="study-rating" class="study-rating" hidden><p id="rating-status" role="status">설명을 떠올릴 수 있었나요?</p><div class="rating-buttons"><button id="rating-known" type="button" aria-pressed="false">✓ 알아요</button><button id="rating-unknown" type="button" aria-pressed="false">? 모르겠어요</button></div><button id="rating-next" type="button">다음 용어</button></div><section id="related"><h2>관련 개념</h2><div class="related">'+a.related.map(id=>articles.find(a=>a.id===id)).filter(Boolean).map(b=>'<a href="#'+b.id+'">'+safe(b.title)+' <span aria-hidden="true" style="margin-left:5px">›</span></a>').join('')+'</div></section><div class="source">참고 문서 · 공식 문서와 공개 자료를 바탕으로 정리<a href="'+safe(a.source[1])+'" target="_blank" rel="noopener noreferrer">'+safe(a.source[0])+' ↗</a></div><div class="prevnext">'+(prev?'<a href="#'+prev.id+'"><small>이전 개념</small>'+safe(prev.title)+'</a>':'<span></span>')+(next?'<a href="#'+next.id+'"><small>다음 개념</small>'+safe(next.title)+'</a>':'')+'</div>';
 document.title=a.title+' · AI Atlas';
 $('save').onclick=()=>{saved.has(a.id)?saved.delete(a.id):saved.add(a.id);persist('atlas-saved',saved);render(a.id,false)};
 $('rating-known').onclick=()=>setRating('known');
 $('rating-unknown').onclick=()=>setRating('unknown');
 $('rating-next').onclick=()=>changeStudy(1);
 $('study-group').textContent=a.group;
 $('study-count').textContent=(n+1)+' / '+articles.length;
 $('study-term').textContent=a.title;
 syncStudy();
 nav();
 if(resetScroll)window.scrollTo({top:0,behavior:'instant'});
}
function setMobile(open){
 const mobile=mobileLayout.matches; const active=mobile&&open;
 $('sidebar').classList.toggle('open',active);
 $('overlay').hidden=!active;
 $('menu').setAttribute('aria-expanded',String(active));
 $('menu').setAttribute('aria-label',active?'목차 닫기':'목차 열기');
 $('sidebar').inert=mobile&&!active;
 $('main').inert=active;
 document.body.classList.toggle('menu-open',active);
}
function closeMobile(){setMobile(false)}
mobileLayout.addEventListener?.('change',()=>{closeMobile();syncStudy()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('sidebar').classList.contains('open')){closeMobile();$('menu').focus()}});
$('navigation').addEventListener('click',e=>{if(e.target.closest('a')){const link=e.target.closest('a');if(link.getAttribute('href')==='#'+current&&mobileLayout.matches)render(current);closeMobile()}});
function onHash(){let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{id='rag'}if(valid.has(id)){render(id);closeMobile()}else{render('rag');history.replaceState(null,'','#rag')}}
function goToStudy(id){if(id===current){render(id);closeMobile()}else location.hash=id}
function changeStudy(step){const pool=studyPool();if(!pool.length)return;const index=pool.findIndex(a=>a.id===current);goToStudy(pool[(index+step+pool.length)%pool.length].id)}
$('study-prev').onclick=()=>changeStudy(-1);
$('study-next').onclick=()=>changeStudy(1);
$('study-shuffle').onclick=()=>{const options=studyPool().filter(a=>a.id!==current);if(options.length)goToStudy(options[Math.floor(Math.random()*options.length)].id)};
$('study-reveal').onclick=()=>{answerVisible=!answerVisible;syncStudy();if(answerVisible){$('article').scrollIntoView({block:'start',behavior:'instant'});$('article').querySelector('h1')?.focus({preventScroll:true})}else $('study-reveal').focus()};
$('scope-all').onclick=()=>setScope('all');$('scope-unknown').onclick=()=>setScope('unknown');$('study-empty-all').onclick=()=>setScope('all');
$('mode-study').onclick=()=>{studyMode=true;setScope(studyScope)};
$('mode-wiki').onclick=()=>{studyMode=false;syncStudy();window.scrollTo({top:0,behavior:'instant'})};
window.addEventListener('hashchange',onHash);
$('bookmarks').onclick=()=>{onlySaved=!onlySaved;$('bookmarks').setAttribute('aria-pressed',onlySaved);nav();if(mobileLayout.matches)setMobile(true)};
$('menu').onclick=()=>{setMobile(!$('sidebar').classList.contains('open'))};
$('overlay').onclick=closeMobile;
document.querySelectorAll('[data-scroll]').forEach(el=>el.onclick=e=>{e.preventDefault();document.querySelector(el.getAttribute('href'))?.scrollIntoView({behavior:'smooth'})});
const dialog=$('search-dialog');
function search(){const words=$('q').value.toLowerCase().trim().split(/\s+/).filter(Boolean);const matches=articles.filter(a=>words.every(w=>[a.title,a.ko,a.desc,a.group,a.en,a.example].join(' ').toLowerCase().includes(w))).slice(0,30);
 $('results').innerHTML=matches.map(a=>'<a class="result" href="#'+a.id+'"><strong>'+safe(a.title)+'</strong> · '+safe(a.ko)+'<small>'+safe(a.group)+' · '+safe(a.desc)+'</small></a>').join('')||'<p class="empty">일치하는 개념이 없습니다.</p>';
 $('results').querySelectorAll('a').forEach(a=>a.onclick=()=>{dialog.close();if(a.getAttribute('href')==='#'+current&&mobileLayout.matches)render(current)});
}
function openSearch(){if(!dialog.open){closeMobile();dialog.showModal();$('q').value='';search();$('q').focus()}}
$('search-open').onclick=openSearch;$('q').oninput=search;$('close').onclick=()=>dialog.close();
$('q').onkeydown=e=>{if(e.key==='Enter'){$('results').querySelector('a')?.click()}};
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dialog.open?dialog.close():openSearch()}});
onHash();
