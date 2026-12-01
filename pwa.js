/* App instalável (PWA): registro do service worker, convite para instalar, aviso de nova versão e de sem internet. */
const PWA={evt:null,standalone:matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,
 ios:/iphone|ipad|ipod/i.test(navigator.userAgent)&&!/crios|fxios/i.test(navigator.userAgent)};
function pwaBtn(){const b=$('#instbtn');if(!b)return;b.hidden=PWA.standalone||!(PWA.evt||PWA.ios)}
function pwaInstall(){if(PWA.evt){PWA.evt.prompt();PWA.evt.userChoice.then(r=>{if(r.outcome=='accepted'){PWA.evt=null;pwaBtn()}});return}
 if(PWA.ios){const d=crDlg();d.innerHTML='<form method="dialog" class="wz"><div class="row"><b>Instalar no iPhone</b><button class="x" value="x" aria-label="Fechar">✕</button></div><ol class="ios-steps"><li>No <b>Safari</b>, toque em <b>Compartilhar</b> <span aria-hidden="true">(o quadrado com a seta para cima)</span>.</li><li>Role e escolha <b>Adicionar à Tela de Início</b>.</li><li>Toque em <b>Adicionar</b>. O EQ Planner aparece com o ícone do Claudinei.</li></ol><p class="mut">No Chrome do iPhone o caminho é o mesmo, pelo botão Compartilhar da barra de endereço.</p><div class="sub"><button class="b g" value="x">Entendi</button></div></form>';if(!d.open)d.showModal()}}
function pwaSheet(){/* convite uma única vez, a partir da 2ª visita, só no celular */
 if(PWA.standalone||S.pwaAsk||innerWidth>900||!(PWA.evt||PWA.ios))return;S.pwaVis=(S.pwaVis||0)+1;save();if(S.pwaVis<2)return;S.pwaAsk=1;save();
 const d=crDlg();d.innerHTML='<form method="dialog" class="wz pwa-sheet"><div class="row" style="gap:12px;justify-content:flex-start"><img src="icons/icon-192.png" alt="" width="52" height="52" style="border-radius:14px"><div><b>Instalar o EQ Planner</b><div class="mut">Abre em tela cheia, funciona sem internet e atualiza sozinho.</div></div></div><div class="sub" style="margin-top:12px"><button type="button" class="b g" id="pwaok">Instalar</button><button class="b o" value="x">Agora não</button></div></form>';
 if(!d.open)d.showModal();d.querySelector('#pwaok').onclick=()=>{d.close();pwaInstall()}}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();PWA.evt=e;pwaBtn();setTimeout(pwaSheet,6000)});
addEventListener('appinstalled',()=>{PWA.evt=null;PWA.standalone=true;pwaBtn();if(typeof flash=='function')flash('EQ Planner instalado. Ele está na sua tela inicial.')});
function netBar(){document.body.classList.toggle('offline',!navigator.onLine);let b=$('#netbar');
 if(!navigator.onLine){if(!b){b=document.createElement('div');b.id='netbar';b.setAttribute('role','status');document.body.appendChild(b)}b.textContent='Sem internet: o que fica no aparelho funciona; Fórum, IA e quadro de horários voltam quando a conexão voltar.'}else if(b)b.remove()}
addEventListener('online',()=>{netBar();if(typeof cloudQueue=='function')cloudQueue()});addEventListener('offline',netBar);
function pwaInit(){pwaBtn();netBar();const b=$('#instbtn');if(b&&!b.dataset.ok){b.dataset.ok=1;b.onclick=()=>{document.body.classList.remove('sb-open');pwaInstall()}}
 if(PWA.ios)setTimeout(pwaSheet,6000);
 if(!('serviceWorker' in navigator)||location.protocol=='file:')return;
 navigator.serviceWorker.register('sw.js').then(reg=>{
  const ask=w=>{if(!navigator.serviceWorker.controller)return;flash('<b>Nova versão do EQ Planner</b> <a href="#" id="swup">Atualizar</a>');const a=document.getElementById('swup');if(a)a.onclick=ev=>{ev.preventDefault();w.postMessage('skipWaiting')}};
  if(reg.waiting)ask(reg.waiting);
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w&&w.addEventListener('statechange',()=>{if(w.state=='installed')ask(w)})});
  setInterval(()=>reg.update().catch(()=>{}),30*60*1000)}).catch(()=>{});
 let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading)return;reloading=true;location.reload()})}
/* atalhos do ícone (manifest): ?tab=aulas etc. */
(()=>{try{const t=new URLSearchParams(location.search).get('tab');if(t&&typeof TABS!='undefined'&&TABS.some(x=>x[0]==t))S.tab=t}catch(e){}})();
