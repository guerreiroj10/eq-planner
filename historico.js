/* Histórico por período: uma barra de períodos compartilhada por Notas, Presença, Agenda e Anotações.
   "Todos" mostra o histórico agrupado por semestre; um semestre mostra só o que é dele.
   Disciplinas do semestre atual = as que estão em Aulas + as já arquivadas neste semestre (concluídas no meio do caminho).
   Também guarda o KPI de reprovações (boletim + o que foi lançado em Notas e Presença). */
const H_ALL='all',H_SR='—';
const hCur=()=>curSem()||'';
const hLive=c=>(S.courses||[]).includes(c);
/* O Plano de estudos é a âncora: o semestre de cada disciplina vem dele.
   Cursando no Plano = semestre atual; Concluída = semestre de conclusão informado no Plano (S.psem);
   escolha restrita conta pela vaga (CDR001, ER2, PROJ) que recebeu o código; optativas pelo registro em S.opt. */
const H_FORA='fora';
const planUsado=()=>PL.some(x=>stOf(x.c)=='doing')||(S.opt||[]).some(o=>o.st=='doing');
function planSt(code){if(!code)return null;
 const slot=Object.keys(S.erPick||{}).find(k=>S.erPick[k]==code),k=PM[code]?code:slot||null;
 if(k){const st=stOf(k);if(st=='doing')return{st,sem:hCur()};if(st=='done'){const p=(S.psem||{})[k];return{st,sem:SEMOK.test(p||'')?p:null,key:k}}return{st:'todo',key:k}}
 const o=(S.opt||[]).find(o=>o.c==code);if(o){if(o.st=='doing')return{st:'doing',sem:hCur()};if(o.st=='done')return{st:'done',sem:SEMOK.test(o.sem||'')?o.sem:null,opt:o};return{st:'todo'}}
 return null}
function hSemC(c){const cur=hCur(),own=SEMOK.test(c.sem||'')?c.sem:null,P=planSt(c.c);
 if(!P)return hLive(c)?cur:(own||H_SR);                     /* disciplina fora da grade (cadastrada à mão) */
 if(hLive(c)){if(P.st=='doing')return cur;if(P.st=='done')return P.sem||H_SR;return planUsado()?H_FORA:cur}   /* Plano sem nada em Cursando: vale o que está em Aulas */
 if(P.sem){if(own&&own<P.sem)return own;return P.sem}         /* arquivada: tentativa anterior mantém o próprio semestre */
 return own||H_SR}
const hCourse=id=>nAll().find(c=>c.id==id);
const hSemItem=t=>{if(SEMOK.test(t.sem||''))return t.sem;const c=t.c&&hCourse(t.c);return c?hSemC(c):hCur()};
function hSems(){const s=new Set(nSems());const cur=hCur();if(cur)s.add(cur);
 Object.values(S.psem||{}).forEach(v=>{if(SEMOK.test(v||''))s.add(v)});(S.opt||[]).forEach(o=>{if(o.st=='done'&&SEMOK.test(o.sem||''))s.add(o.sem)});nAll().forEach(c=>{const k=hSemC(c);if(SEMOK.test(k))s.add(k)});
 (S.tasks||[]).concat(S.notes||[]).forEach(t=>{const k=hSemItem(t);if(SEMOK.test(k))s.add(k)});
 const L=[...s].filter(k=>SEMOK.test(k)).sort();if(nAll().some(c=>hSemC(c)==H_SR))L.unshift(H_SR);return L}
function hSel(){const v=S.hSem;if(v==H_ALL)return H_ALL;return v&&hSems().includes(v)?v:hCur()}
function hCourses(k){const L=nAll().filter(c=>hSemC(c)==k);return L.filter((c,i)=>L.findIndex(x=>x.id==c.id)==i)}
/* disciplinas do período sem registro em Notas (vêm do Plano: cursadas ou concluídas naquele semestre) */
function hCursouEm(c,k){return (S.repD||[]).some(r=>r.c==c&&r.sem==k)||(S.bolN||[]).some(b=>(b.c==c||b.t==c)&&b.sem==k)||nAll().some(x=>x.c==c&&x.sem==k&&hData(x))}
function planCodes(k){const out=new Set,cur=hCur();
 PL.forEach(x=>{const st=stOf(x.c),code=ERG[x.c]?(S.erPick||{})[x.c]||x.c:x.c;
  if(st=='doing'&&k==cur)out.add(code);else if(st=='done'&&(S.psem||{})[x.c]==k)out.add(code)});
 (S.opt||[]).forEach(o=>{if((o.st=='doing'&&k==cur)||(o.st=='done'&&o.sem==k))out.add(o.c)});
 /* cursada em k segundo o histórico do Plano, mas sem conclusão em outro semestre (ex.: reprovou e ainda não refez) */
 /* só entra com prova de que foi cursada em k: reprovação no boletim, nota do boletim ou registro de notas daquele semestre.
    O histórico sozinho não basta: ele guarda o que estava em Cursando quando o semestre do app era k, e isso pode ter sido um semestre escolhido por engano. */
 if(k!=cur&&!((S.crHist||{})[k]||{}).tipo)(((S.hist||{})[k]||{}).codes||[]).forEach(c=>{if(hCursouEm(c,k))out.add(c)});
 return out}
function hMissing(k){if(k==H_SR)return[];const have=new Set(hCourses(k).map(c=>c.c));return [...planCodes(k)].filter(c=>!have.has(c)&&(PM[c]||OPM[c]||(S.opt||[]).some(o=>o.c==c)))}
/* disciplinas do semestre atual segundo o Plano (para CR previsto, alertas do Início e contexto da IA) */
const curCourses=()=>hCourses(hCur());
const hFora=()=>(S.courses||[]).filter(c=>hSemC(c)==H_FORA);
function hCount(kind,k){if(kind=='agenda')return (S.tasks||[]).filter(t=>hSemItem(t)==k).length;if(kind=='notes')return (S.notes||[]).filter(t=>hSemItem(t)==k).length;
 if(kind=='notas'){const C=hCourses(k),M=hMissing(k);return C.length+M.length+repList().filter(r=>r.sem==k&&!C.some(c=>c.c==r.c)&&!M.includes(r.c)).length}
 return hCourses(k).length}
function hBar(kind){const L=hSems(),sel=hSel(),cur=hCur(),tot=L.reduce((a,k)=>a+hCount(kind,k),0);
 if(L.length<1)return '';
 return '<nav class="hbar" aria-label="Escolher período"><span class="hb-l">Período</span><div class="hb-s">'+
  '<button data-hs="'+H_ALL+'" class="'+(sel==H_ALL?'on':'')+'" aria-pressed="'+(sel==H_ALL)+'"><b>Todos</b><small>'+tot+'</small></button>'+
  [...L].reverse().map(k=>{const n=hCount(kind,k),h=(S.crHist||{})[k]||{};return '<button data-hs="'+k+'" class="'+(sel==k?'on':'')+(k==cur?' cur':'')+(n?'':' vz')+'" aria-pressed="'+(sel==k)+'"><b>'+(k==H_SR?'Sem semestre':k)+'</b><small>'+(k==cur?'atual · ':h.tipo&&!n?esc(h.tipo.toLowerCase())+' · ':'')+n+'</small></button>'}).join('')+'</div></nav>'}
function bindHBar(){q('[data-hs]',b=>b.onclick=()=>{const v=b.dataset.hs;S.hSem=v==hCur()?'':v;S.nSem='';save();render();const t=document.querySelector('#app h2');if(t&&t.scrollIntoView&&v!=hCur())t.scrollIntoView({block:'start'})});
 const on=document.querySelector('.hb-s .on');if(on){const p=on.parentNode;p.scrollLeft=on.offsetLeft-p.clientWidth/2+on.clientWidth/2}
 q('[data-hsa]',s=>s.onchange=()=>{const c=hCourse(s.dataset.hsa);if(c&&SEMOK.test(s.value)){c.sem=s.value;const P=planSt(c.c);if(P&&P.st=='done'){if(P.opt)P.opt.sem=s.value;else{S.psem=S.psem||{};S.psem[P.key||c.c]=s.value}}save();render()}});
 q('[data-hfix]',b=>b.onclick=()=>{const c=hCourse(b.dataset.hfix),P=planSt(c&&c.c);if(!c||!P)return;const k=P.key||c.c,old=stOf(k);S.pst[k]='doing';if(typeof semRecord=='function')semRecord(k,'doing',old);save();render();if(typeof flash=='function')flash(esc(c.n)+' marcada como Cursando no Plano de estudos.')})}
/* ---------- reprovações ---------- */
const REP_T={RM:'nota',RF:'frequência',RFM:'nota e frequência',nota:'nota',falta:'frequência'};
function repList(){const out=[],bol=S.repD||null,key=(c,s)=>c+'|'+s;const seen=new Set();
 if(bol)bol.forEach(r=>{out.push({c:r.c,sem:r.sem,t:r.sf,src:'boletim'});seen.add(key(r.c,r.sem))});
 else Object.entries(S.rep||{}).forEach(([c,n])=>{for(let i=0;i<n;i++)out.push({c,sem:'',t:'',src:'boletim'});seen.add(c)});
 nAll().forEach(c=>{const s=hSemC(c),m=media(c),st=nSit(c,m),p=pres(c);let t='';
  if(st[1]=='bad'&&(st[2]=='final'||st[2]=='exame'))t='nota';else if(!p.off&&(c.falt||0)>p.lim&&p.lim>=0&&(c.prev||0)>0)t='falta';
  if(t&&!seen.has(key(c.c,s))&&!(!bol&&seen.has(c.c)))out.push({c:c.c,n:c.n,sem:s,t,src:'notas'})});
 return out}
function repKPI(){const L=repList(),cur=hCur(),nota=L.filter(r=>/^(RM|nota)$/.test(r.t)).length,freq=L.filter(r=>/^(RF|falta)$/.test(r.t)).length,amb=L.filter(r=>r.t=='RFM').length,
  semT=L.length-nota-freq-amb,agora=L.filter(r=>r.sem==cur).length,risco=(S.courses||[]).filter(c=>hSemC(c)==cur&&!L.some(r=>r.c==c.c&&r.sem==cur)&&(nSit(c,media(c))[1]=='bad'||prTone(c)=='bad')),
  ult=L.filter(r=>SEMOK.test(r.sem)).sort((a,b)=>a.sem<b.sem?1:-1)[0],rep2=Object.entries(L.reduce((a,r)=>(a[r.c]=(a[r.c]||0)+1,a),{})).filter(([c,n])=>n>1);
 const nm=c=>(PM[c]||OPM[c]||{}).n||c;
 return '<section class="rk-box" data-tone="'+(L.length?(L.length>=4?'bad':'warn'):'ok')+'" aria-label="Reprovações"><div class="rk-n"><b>'+L.length+'</b><span>'+(L.length==1?'reprovação':'reprovações')+'<br>no curso</span></div>'+
  '<div class="rk-d">'+(L.length?'<div class="rk-chips">'+(nota?'<span>por nota <b>'+nota+'</b></span>':'')+(freq?'<span>por frequência <b>'+freq+'</b></span>':'')+(amb?'<span>nota e frequência <b>'+amb+'</b></span>':'')+(semT?'<span>sem tipo <b>'+semT+'</b></span>':'')+'</div>'+
    '<p>'+(ult?'Última em <b>'+ult.sem+'</b> ('+esc(ult.n||nm(ult.c))+'). ':'')+(agora?'<b>'+agora+'</b> neste semestre. ':'Nenhuma neste semestre. ')+(rep2.length?'Repetida: '+rep2.map(([c,n])=>esc(nm(c))+' ('+n+'×)').join(', ')+'.':'')+'</p>'
   :'<p class="rk-ok">Nenhuma reprovação registrada. 🎉 Continue assim!</p>')+
   (risco.length?'<p class="rk-risk">⚠ Em risco agora: '+risco.map(c=>'<b>'+esc(c.n)+'</b>').join(', ')+'</p>':'')+
   '<p class="mut rk-src">'+(S.repD||S.rep?'Fonte: boletim importado'+(L.some(r=>r.src=='notas')?' + notas e faltas lançadas aqui':''):'Fonte: notas e faltas lançadas aqui. Importe o boletim no Plano para trazer o histórico completo.')+'</p>'+
   (L.length?'<details class="rk-l"><summary>Ver disciplinas</summary><ul>'+L.sort((a,b)=>(b.sem||'')<(a.sem||'')?-1:1).map(r=>'<li><b>'+esc(r.n||nm(r.c))+'</b> <span class="mut">'+r.c+(r.sem?' · '+r.sem:'')+(r.t?' · '+(REP_T[r.t]||r.t):'')+'</span></li>').join('')+'</ul></details>':'')+'</div></section>'}
/* ---------- notas do boletim ---------- */
const SF_T={AP:['Aprovado','ok'],RM:['Reprovado por nota','bad'],RF:['Reprovado por frequência','bad'],RFM:['Reprovado por nota e frequência','bad'],TR:['Trancada',''],CA:['Cancelada',''],DI:['Dispensada','ok'],IN:['Incompleta','warn']};
function bolOf(code,sem){const L=(S.bolN||[]).filter(b=>(b.c==code||b.t==code)&&b.sem==sem);return L[L.length-1]||null}
const bolTag=b=>b&&b.g!=null?fmt(b.g)+'<small class="hs-src">boletim</small>':'—';
/* ---------- Notas ---------- */
function nSitTxt(c){const m=media(c),st=nSit(c,m);return st}
function nAllRows(k){const C=hCourses(k),miss=hMissing(k),reps=repList().filter(r=>r.sem==k),
  row=(nm,cd,cr,mf,sit,cls)=>'<tr><td><b>'+esc(nm)+'</b><small>'+cd+'</small></td><td class="r">'+(cr||'—')+'</td><td class="r">'+mf+'</td><td><span class="hs-st" data-tone="'+cls+'">'+sit+'</span></td></tr>';
 return C.map(c=>{const f=nFinal(c),st=nSitTxt(c),rp=reps.find(r=>r.c==c.c),b=bolOf(c.c,k),bs=b&&SF_T[b.sf];if(b&&(f==null||!hLive(c)))return row(c.n,c.c||'',b.cr||nCr(c),bolTag(b),bs?bs[0]:b.sf,bs?bs[1]:'');return row(c.n,c.c||'',nCr(c),f==null?'—':fmt(f),rp?'Reprovado ('+(REP_T[rp.t]||rp.t)+')':hLive(c)&&st[2]=='parcial'?'Cursando · '+st[0].toLowerCase():st[0],rp?'bad':st[1]||'')}).join('')+
  miss.map(cd=>{const d=PM[cd]||OPM[cd]||{},rp=reps.find(r=>r.c==cd),s=stOf(cd),b=bolOf(cd,k),bs=b&&SF_T[b.sf];if(b)return row(d.n||cd,cd,d.cr||b.cr,bolTag(b),bs?bs[0]:b.sf,bs?bs[1]:'');return row(d.n||cd,cd,d.cr,'—',rp?'Reprovado ('+(REP_T[rp.t]||rp.t)+')':s=='done'?'Aprovada · sem notas lançadas':s=='doing'?'Cursando':'Sem notas lançadas',rp?'bad':s=='done'?'ok':'')}).join('')+
  reps.filter(r=>!C.some(c=>c.c==r.c)&&!miss.includes(r.c)).map(r=>{const d=PM[r.c]||OPM[r.c]||{},b=bolOf(r.c,k);return row(d.n||r.c,r.c,d.cr||(b&&b.cr),bolTag(b),'Reprovado ('+(REP_T[r.t]||r.t||'boletim')+')','bad')}).join('')}
function nAllView(){const L=hSems().slice().reverse();if(!L.length)return '<div class="empty">Nenhum período registrado ainda.</div>';
 return L.map(k=>{const h=(S.crHist||{})[k]||{},rows=nAllRows(k),n=(rows.match(/<tr>/g)||[]).length,nr=repList().filter(r=>r.sem==k).length;
  return '<section class="card hs-g"><button class="hs-h" data-hs="'+k+'"><b>'+(k==H_SR?'Sem semestre definido':k)+(k==hCur()?' · atual':'')+'</b><span>'+(h.cr!=null?'CR '+fcr(h.cr)+' · ':'')+n+' disciplina'+(n==1?'':'s')+(nr?' · <i class="bad">'+nr+' reprovação'+(nr>1?'ões':'')+'</i>':'')+(h.tipo?' · '+esc(h.tipo):'')+'</span><em>abrir →</em></button>'+
   (k==H_SR?'<p class="mut">Estas disciplinas não têm semestre definido (no Plano ou no registro). Escolha o semestre de cada uma; o Plano de estudos é atualizado junto:</p>'+hCourses(k).map(c=>'<label class="hs-as">'+esc(c.n)+' <select data-hsa="'+c.id+'"><option value="">escolha</option>'+hSems().filter(s=>s!=H_SR).reverse().map(s=>'<option>'+s+'</option>').join('')+'</select></label>').join(''):'')+
   (n?'<div class="nt-tw"><table class="hs-t"><thead><tr><th>Disciplina</th><th class="r">Créd.</th><th class="r">Nota final</th><th>Situação</th></tr></thead><tbody>'+rows+'</tbody></table></div>':(h.tipo?'<p class="mut">Período de '+esc(h.tipo.toLowerCase())+'.</p>':'<p class="mut">Sem disciplinas registradas.</p>'))+'</section>'}).join('')}
function hForaHTML(){const F=hFora();if(!F.length)return '';
 return '<div class="card hs-fora"><h4>⚠ Em Aulas, mas não marcadas como Cursando no Plano</h4><p class="mut">O Plano de estudos é a referência do semestre. Marque como Cursando ou ajuste no Plano (concluída em outro semestre, trancada ou desistência).</p>'+
  F.map(c=>'<div class="row"><span><b>'+esc(c.n)+'</b> <span class="tag">'+esc(c.c)+'</span></span><span><button class="b o sm" data-hfix="'+c.id+'">Marcar como cursando</button> <button class="lk" data-go="plano">abrir Plano</button></span></div>').join('')+'</div>'}
function nSemView(k){const cur=hCur(),C=hCourses(k),live=C.filter(hLive),arq=C.filter(c=>!hLive(c)),miss=hMissing(k),h=(S.crHist||{})[k]||{};
 const head=k!=cur?'<div class="nt-ps"><b>'+(k==H_SR?'Sem semestre definido':k)+'</b>'+(h.cr!=null?' · CR do período <b>'+fcr(h.cr)+'</b>':'')+(h.acum!=null?' · CR acumulado <b>'+fcr(h.acum)+'</b>':'')+(h.tipo?' · '+esc(h.tipo):'')+' <button class="b o sm" data-hs="'+cur+'">Voltar ao semestre atual</button></div>':'';
 return head+(k==cur?hForaHTML():'')+(live.length?'<div class="nt-grid">'+live.map(nCard).join('')+'</div>':'')+
  (arq.length?'<h3 class="hs-sub">'+(k==cur?'Concluídas ou encerradas neste semestre':'Disciplinas do período')+'</h3><div class="nt-grid">'+arq.map(nCard).join('')+'</div>':'')+
  (miss.length?'<div class="card nt-pl"><h4>'+(k==cur?'Do Plano neste semestre, ainda sem notas':'Disciplinas do período sem notas lançadas')+'</h4>'+(k!=cur&&!(S.bolN||[]).length&&(S.crHist||{})[k]?'<p class="mut" style="margin:0 0 6px">Importe o boletim de novo no Plano de estudos para trazer a nota de cada disciplina.</p>':'')+miss.map(cd=>{const d=PM[cd]||OPM[cd]||{c:cd,n:cd};const b=bolOf(cd,k),bs=b&&SF_T[b.sf];return '<div class="row"><span>'+esc(d.n||cd)+' <span class="tag">'+esc(cd)+(d.cr?' · '+d.cr+' cr':'')+(stOf(cd)=='done'&&!b?' · concluída':'')+'</span>'+(b?' <span class="hs-bol" data-tone="'+(bs?bs[1]:'')+'">Boletim: <b>'+(b.g!=null?fmt(b.g):'—')+'</b> · '+(bs?bs[0]:b.sf)+'</span>':'')+'</span><button class="b o sm" data-nlan="'+k+'|'+cd+'">Lançar notas</button></div>'}).join('')+'</div>':'')+
  (!C.length&&!miss.length?'<div class="empty">'+(k==cur?'Cadastre disciplinas na aba Aulas ou escolha as que está cursando no Plano de estudos.':'Nenhuma disciplina registrada em '+k+'. Marque o semestre de conclusão das disciplinas no Plano de estudos.')+'</div>':'')}
function vNotas(){const k=hSel();
 return '<h2>Notas</h2><p class="mut">Preencha direto na tabela: peso em %, nota de 0 a 10. Pelo Regimento da EQ (art. 54), média ≥ 7,0 aprova; entre 3,0 e 7,0 vai a exame final; abaixo de 3,0 reprova. <a href="#" data-go="normas">Ver regras</a></p>'+
  crDash()+repKPI()+hBar('notas')+(k==H_ALL?nAllView():nSemView(k))}
/* ---------- Presença ---------- */
function prAllView(){const L=hSems().slice().reverse();
 return L.map(k=>{const C=hCourses(k);if(!C.length)return '';const tp=C.reduce((a,c)=>a+(+c.prev||0),0),tf=C.reduce((a,c)=>a+(c.falt||0),0),fr=tp?Math.max(0,Math.round((tp-tf)/tp*100)):null;
  return '<section class="card hs-g"><button class="hs-h" data-hs="'+k+'"><b>'+(k==H_SR?'Sem semestre definido':k)+(k==hCur()?' · atual':'')+'</b><span>'+tf+' falta'+(tf==1?'':'s')+(fr!=null?' · frequência '+fr+'%':'')+'</span><em>abrir →</em></button>'+
   '<div class="nt-tw"><table class="hs-t"><thead><tr><th>Disciplina</th><th class="r">Faltas</th><th class="r">Frequência</th><th>Situação</th></tr></thead><tbody>'+C.map(c=>{const p=pres(c),f=c.falt||0,q=prFreq(c);
    return '<tr><td><b>'+esc(c.n)+'</b><small>'+esc(c.c||'')+'</small></td><td class="r">'+f+(p.off?'':'/'+p.lim)+'</td><td class="r">'+(q==null?'—':q+'%')+'</td><td><span class="hs-st" data-tone="'+(p.off?'':p.rest<0?'bad':p.used>=.5?'warn':'ok')+'">'+(p.off?'Contador desligado':p.rest<0?'Acima do limite':p.used>=.5?'Mais da metade das faltas':'Dentro do limite')+'</span></td></tr>'}).join('')+'</tbody></table></div></section>'}).join('')||'<div class="empty">Nenhum período com disciplinas ainda.</div>'}
const _prDash=prDash;
function vPres(){const k=hSel(),cur=hCur(),C=k==H_ALL?[]:hCourses(k),dw=new Date().getDay(),today=prDay(),hj=k==cur?C.filter(c=>hLive(c)&&(c.sl||[]).some(s=>s.d==dw)):[];
 const intro='<h2>Presença</h2><p class="mut">Sua presença começa em 100% e é contada automaticamente: registre só as faltas. Pelo Regimento da EQ (art. 54, § 1º), a frequência mínima é de 75% das aulas, ou seja, até 25% de faltas. O limite pode ser ajustado em ⚙ Ajustar, e o contador pode ser desligado quando o professor não cobra presença.</p>';
 if(k==H_ALL)return intro+hBar('pres')+prAllView();
 const sv=S.courses;S.courses=C;let dash='';try{dash=C.length?_prDash():''}finally{S.courses=sv}
 return intro+hBar('pres')+(k==cur?hForaHTML():'')+(k!=cur?'<div class="nt-ps"><b>'+(k==H_SR?'Sem semestre definido':k)+'</b> · histórico de faltas <button class="b o sm" data-hs="'+cur+'">Voltar ao semestre atual</button></div>':'')+
  (C.length?dash+(hj.length?'<section class="pr-today"><b>Aulas de hoje</b>'+hj.map(c=>{const x=prFal(c).some(f=>f.d==today),s=(c.sl||[]).find(s=>s.d==dw);
     return '<div class="pr-tr"><span><b>'+esc(c.n)+'</b> <small>'+s.s+'–'+s.e+(c.r?' · '+esc(c.r):'')+'</small></span>'+(x?'<span class="bad">✗ falta registrada <button class="lk" data-pra="'+c.id+'|u">desfazer</button></span>':'<span><span class="ok">✓ presença contada</span> <button class="b sm pr-fb" data-pra="'+c.id+'|f">✗ Faltei</button></span>')+'</div>'}).join('')+'</section>':'')+
   '<div class="pr-grid">'+C.map(prCard).join('')+'</div>':'<div class="empty">'+(k==cur?'Cadastre disciplinas na aba Aulas ou escolha as que está cursando no Plano de estudos.':'Nenhuma disciplina com faltas registradas em '+k+'.')+'</div>')}
/* ---------- Agenda e Anotações ---------- */
const hGroup=(L,fn)=>{const g={};L.forEach(t=>{const k=hSemItem(t);(g[k]=g[k]||[]).push(t)});return Object.keys(g).sort().reverse().map(k=>'<h3 class="hs-sub"><button class="lk" data-hs="'+k+'">'+(k==hCur()?k+' · atual':k)+'</button> <small class="mut">'+g[k].length+'</small></h3>'+g[k].map(fn).join('')).join('')};
function taskRow(t){const d=left(t.due);return '<div class="card row"><label style="display:flex;gap:10px;align-items:center;margin:0;color:var(--tx);font-size:15px"><input type="checkbox" style="width:20px" data-tk="'+t.id+'"'+(t.done?' checked':'')+'><span style="'+(t.done?'text-decoration:line-through;opacity:.6':'')+'">'+esc(t.t)+'<div class="mut">'+esc(cname(t.c))+' · '+t.due.split('-').reverse().join('/')+'</div></span></label><span><span class="'+(!t.done&&d<=2&&hSemItem(t)==hCur()?'warn':'mut')+'">'+(t.done?'ok':hSemItem(t)!=hCur()?'não entregue':d<0?'atrasado':d+' d')+'</span><button class="x" data-et="'+t.id+'" aria-label="Editar trabalho">✎</button></span></div>'}
function vAgenda(){const k=hSel(),cur=hCur(),L=[...(S.tasks||[])].filter(t=>k==H_ALL||hSemItem(t)==k).sort((a,b)=>a.done-b.done||a.due.localeCompare(b.due));
 return '<h2>Agenda de trabalhos</h2>'+(k==cur?gBtn()+(typeof mtAgendaHTML=='function'?mtAgendaHTML():''):'')+hBar('agenda')+
  (k==H_ALL?(L.length?hGroup(L,taskRow):'<div class="empty">Nenhum trabalho registrado.</div>'):(L.map(taskRow).join('')||'<div class="empty">'+(k==cur?'Nenhum trabalho. Toque em “+ Trabalho”.':'Nenhum trabalho registrado em '+k+'.')+'</div>'))+'<button class="b fab" id="add">+ Trabalho</button>'}
function noteCard(n){return '<div class="card"><div class="row"><h3>'+esc(n.t)+'</h3><button class="x" data-en="'+n.id+'" aria-label="Editar anotação">✎</button></div><div class="mut">'+esc(cname(n.c))+'</div><p style="white-space:pre-wrap;margin:6px 0 0">'+esc(n.x)+'</p></div>'}
function vNotes(){const k=hSel(),qq=(window._q||'').toLowerCase(),L=(S.notes||[]).filter(n=>(k==H_ALL||hSemItem(n)==k)&&(n.t+n.x).toLowerCase().includes(qq));
 return '<h2>Anotações</h2>'+hBar('notes')+'<input id="qs" placeholder="Buscar nas anotações'+(k==H_ALL?'':' de '+k)+'" value="'+esc(window._q||'')+'" style="margin-bottom:10px">'+
  (k==H_ALL?(L.length?hGroup(L,noteCard):'<div class="empty">Nenhuma anotação encontrada.</div>'):(L.map(noteCard).join('')||'<div class="empty">Nenhuma anotação'+(k==hCur()?' ainda.':' em '+k+'.')+'</div>'))+'<button class="b fab" id="add">+ Anotação</button>'}
/* disciplinas oferecidas nos diálogos: as do período que está aberto */
function hCS(){const k=hSel();return k==H_ALL||k==hCur()?(S.courses||[]):hCourses(k)}
function editTask(t){const n=!t,k=hSel();t=t||{id:uid(),t:'',c:'',due:today(),done:false,sem:k==H_ALL||k==H_SR?hCur():k};
 ask(n?'Novo trabalho':'Editar trabalho',[{k:'t',l:'Título',v:t.t},{k:'c',l:'Disciplina',t:'sel',o:CS(),v:t.c},{k:'due',l:'Entrega',t:'date',v:t.due}],
 o=>{Object.assign(t,{t:o.t||'Trabalho',c:o.c,due:o.due});if(n)S.tasks.push(t)},n?null:()=>{S.tasks=S.tasks.filter(x=>x!=t)})}
function editNote(t){const n=!t,k=hSel();t=t||{id:uid(),t:'',c:'',x:'',sem:k==H_ALL||k==H_SR?hCur():k};
 ask(n?'Nova anotação':'Editar anotação',[{k:'t',l:'Título',v:t.t},{k:'c',l:'Disciplina',t:'sel',o:CS(),v:t.c},{k:'x',l:'Texto',t:'area',v:t.x}],
 o=>{Object.assign(t,{t:o.t||'Sem título',c:o.c,x:o.x});if(n)S.notes.unshift(t)},n?null:()=>{S.notes=S.notes.filter(x=>x!=t)})}
/* ao virar o semestre, carimba o semestre antigo no que ainda não tem */
function hStamp(old){if(!SEMOK.test(old||''))return;(S.courses||[]).forEach(c=>{if(!SEMOK.test(c.sem||''))c.sem=old});
 (S.tasks||[]).concat(S.notes||[]).forEach(t=>{if(!SEMOK.test(t.sem||'')){const c=t.c&&hCourse(t.c);t.sem=c&&SEMOK.test(c.sem||'')?c.sem:old}})}
/* Arrumação do histórico (roda ao abrir e ao baixar da nuvem):
   1) registros arquivados vazios (sem notas, faltas ou observações) são só sobra e saem; o Plano já diz o semestre;
   2) registro arquivado com notas de uma disciplina que o Plano marca como Cursando neste semestre volta para a
      disciplina de Aulas quando ela está vazia (as notas não ficam escondidas num cartão duplicado). */
const hData=c=>!!((c.av||[]).length||c.falt||(c.plog||[]).length||c.dadas||String(c.nobs||'').trim()||(c.ex!==''&&c.ex!=null));
function hRepair(){if(!Array.isArray(S.arch)||!S.arch.length)return false;const cur=hCur(),before=S.arch.length,remap={};let mudou=false;
 S.arch=S.arch.filter(a=>{const L=(S.courses||[]).find(c=>c.c&&c.c==a.c);
  if(!hData(a)){if(L)remap[a.id]=L.id;return false}
  const P=planSt(a.c),own=SEMOK.test(a.sem||'')?a.sem:null;
  if(L&&P&&P.st=='doing'&&(!own||own==cur)&&!hData(L)){Object.assign(L,{av:a.av||[],falt:a.falt||0,plog:a.plog||[],dadas:a.dadas||0,nobs:a.nobs||'',ex:a.ex==null?'':a.ex,p:L.p||a.p||'',r:L.r||a.r||'',prev:a.prev||L.prev,lim:a.lim,pOff:a.pOff});remap[a.id]=L.id;mudou=true;return false}
  return true});
 if(Object.keys(remap).length)(S.tasks||[]).concat(S.notes||[]).forEach(t=>{if(remap[t.c])t.c=remap[t.c]});
 return mudou||S.arch.length!=before}

/* Limpa do histórico de semestres o que o boletim desmente: em período de intercâmbio/trancamento não há disciplina cursada;
   nos demais períodos cobertos pelo boletim fica só o que ele confirma (concluída, reprovada ou com nota naquele semestre). */
function hHistFix(){const H=S.hist||{},CH=S.crHist||{},cur=hCur();let mudou=false;
 Object.keys(H).forEach(k=>{if(k==cur||!CH[k]||!Array.isArray((H[k]||{}).codes))return;
  const ok=c=>{if(CH[k].tipo)return false;if((S.psem||{})[c]==k)return true;const P=planSt(c);if(P&&P.st=='done'&&P.sem==k)return true;return hCursouEm(c,k)};
  const L=H[k].codes.filter(ok);if(L.length!=H[k].codes.length){H[k].codes=L;mudou=true}});
 return mudou}
