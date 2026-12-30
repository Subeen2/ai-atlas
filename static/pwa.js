(() => {
 const button=document.getElementById('install-app');
 const modal=document.getElementById('install-dialog');
 let deferred=null;
 const standalone=()=>matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
 const refresh=()=>{button.hidden=standalone()};
 refresh();
 matchMedia('(display-mode: standalone)').addEventListener?.('change',refresh);
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault(); deferred=event;refresh()});
 window.addEventListener('appinstalled',()=>{deferred=null;refresh();button.hidden=true;modal.close()});
 button.addEventListener('click',async()=>{
  if(deferred){
   const prompt=deferred;deferred=null;
   try{await prompt.prompt();const choice=await prompt.userChoice;if(choice.outcome==='accepted')button.hidden=true;}
   catch{closeMobile();if(!modal.open) modal.showModal()}
  }else{closeMobile();if(!modal.open)modal.showModal()}
 });
 document.getElementById('install-close').addEventListener('click',()=>modal.close());
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});

 const status=document.getElementById('offline-status');
 let registration=null,checking=false,ready=false,controlled=!!navigator.serviceWorker?.controller,reloading=false;
 const setStatus=()=>{status.textContent=ready?(navigator.onLine?'오프라인 저장 완료 · 자동 업데이트':'오프라인 · 저장된 위키 이용 중'):(navigator.onLine?'오프라인 저장 준비 중':'오프라인 저장을 위해 먼저 연결해주세요')};
 const checkReady=()=>{
  const controller=navigator.serviceWorker.controller;if(!controller){setStatus();return}
  const channel=new MessageChannel();
  const timer=setTimeout(()=>channel.port1.close(),2500);
  channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();ready=!!e.data?.ready;setStatus()};
  controller.postMessage({type:'ATLAS_OFFLINE_STATUS'},[channel.port2]);
 };
 const update=async()=>{
  setStatus();if(!registration||!navigator.onLine||checking)return;
  checking=true;try{await registration.update();checkReady()}catch{}finally{checking=false}
 };
 if('serviceWorker' in navigator && window.isSecureContext){
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
   if(controlled&&!reloading){reloading=true;location.reload();return}
   controlled=true;checkReady();
  });
  window.addEventListener('load',async()=>{
   try{registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});checkReady();await update()}
   catch{status.textContent='오프라인 저장 실패 · 인터넷 연결 후 다시 열어주세요'}
  });
  window.addEventListener('online',update);
  window.addEventListener('offline',setStatus);
  window.addEventListener('focus',update);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')update()});
  setInterval(()=>{if(document.visibilityState==='visible')update()},5*60*1000);
 }else status.textContent='이 브라우저는 오프라인 저장을 지원하지 않아요.';
})();
