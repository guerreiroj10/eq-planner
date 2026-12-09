/* Simulador de inscrição + quadro de horários colaborativo.
   Os horários de cada turma são cadastrados pelos próprios alunos (tabela "turmas" no Supabase, leitura pública,
   escrita com login, moderação pelos moderadores do Fórum). Sem login, o aluno pode guardar horários só para si. */
const TUR={sem:'',list:[],mine:new Set,loading:false,err:'',at:0,mod:false};
const SIMD={busy:false,res:null,sig:''};
function simCfg(){const cur=curSem()||(typeof semNow=='function'?semNow():'2026.2');S.sim=S.sim||{};const c=S.sim;
 if(!SEMOK.test(c.sem||''))c.sem=semAdd(cur,1);if(!c.max)c.max=28;if(c.assume===undefined)c.assume=true;if(c.nosch===undefined)c.nosch=true;
 c.pins=c.pins||[];c.excl=c.excl||[];c.extra=c.extra||[];S.turLoc=S.turLoc||[];S.simPlan=S.simPlan||{};return c}
const tm=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};
const slotsTxt=sl=>(sl||[]).map(x=>DIAS[x.d]+' '+x.s+'–'+x.e).join(', ');
const overlap=(a,b)=>a.some(x=>b.some(y=>x.d==y.d&&tm(x.s)<tm(y.e)&&tm(y.s)<tm(x.e)));

/* ---------- quadro de horários (nuvem + locais) ---------- */
async function turLoad(force){const c=simCfg();if(!force&&TUR.sem==c.sem&&Date.now()-TUR.at<120000)return;TUR.sem=c.sem;
 if(typeof CL=='undefined'||!CL.sb){TUR.list=[];TUR.err='';TUR.sem='';return}
 TUR.loading=true;try{const r=await CL.sb.from('turmas').select('id,sem,code,turma,prof,sala,slots,author,conf,hidden').eq('sem',c.sem).order('conf',{ascending:false}).limit(1000);
  if(r.error)throw r.error;TUR.list=r.data||[];TUR.err='';TUR.mine=new Set;
  if(CL.user){const m=await CL.sb.from('turma_conf').select('turma_id').in('turma_id',TUR.list.map(t=>t.id).slice(0,900));if(!m.error)TUR.mine=new Set((m.data||[]).map(x=>x.turma_id));
   const md=await CL.sb.rpc('forum_is_mod');TUR.mod=!!md.data}
 }catch(e){TUR.err='Não consegui carregar o quadro de horários agora ('+(e.message||e)+').'}TUR.loading=false;TUR.at=Date.now();SIMD.res=null;if(S.tab=='insc')render()}
function turFor(codes){const c=simCfg();return TUR.list.filter(t=>codes.includes(t.code)&&!t.hidden).concat(S.turLoc.filter(t=>t.sem==c.sem&&codes.includes(t.code)))}
async function turAdd(t){const c=simCfg();t.sem=t.sem||c.sem;
 if(typeof CL!='undefined'&&CL.sb&&CL.user){const r=await CL.sb.from('turmas').insert({sem:t.sem,code:t.code,turma:t.turma||'',prof:t.prof||'',sala:t.sala||'',slots:t.slots}).select().single();
  if(r.error){flash('Não consegui salvar: '+esc(/limite_turmas/.test(r.error.message)?'limite de 40 horários por hora.':r.error.message));return false}TUR.list.push(r.data);SIMD.res=null;return true}
 S.turLoc.push(Object.assign({id:'l'+uid(),local:true},t));save();SIMD.res=null;return true}

/* ---------- candidatas e prioridade ---------- */
function descCount(c){const seen=new Set,st=[c];while(st.length){const k=st.pop();PL.forEach(x=>{if(x.pre.includes(k)&&!seen.has(x.c)){seen.add(x.c);st.push(x.c)}})}return seen.size}
function simCands(){const c=simCfg(),done=new Set(PL.filter(x=>stOf(x.c)=='done'||(c.assume&&stOf(x.c)=='doing')).map(x=>x.c)),out=[];
 const condFull=catVals().condRaw>=12;
 PL.forEach(x=>{const st=stOf(x.c);if(done.has(x.c))return;if(!x.pre.every(p=>done.has(p)))return;
  const codes=ERG[x.c]?(S.erPick&&S.erPick[x.c]?[S.erPick[x.c]]:ERG[x.c].o.map(o=>o[0])):[x.c],d=descCount(x.c);
  out.push({c:x.c,n:plName(x),cr:x.cr,p:x.p,codes,co:x.co.filter(k=>!done.has(k)),d,w:20+4*d+Math.max(0,10-x.p),retake:st=='doing',slot:!!ERG[x.c]})});
 const opt=(S.opt||[]).filter(o=>o.st=='plan'&&o.c).map(o=>o.c).concat(c.extra);
 [...new Set(opt)].forEach(k=>{const o=OPM[k];if(!o||out.some(x=>x.c==k))return;out.push({c:k,n:o.n,cr:o.cr,p:0,codes:[k],co:[],d:0,w:condFull?4:12,opt:true})});
 out.forEach(x=>{x.pin=c.pins.includes(x.c);x.ex=c.excl.includes(x.c);x.tur=turFor(x.codes)});
 return out.sort((a,b)=>(b.pin-a.pin)||(b.w-a.w))}

/* ---------- gerador de combinações sem choque ---------- */
function simGen(){const c=simCfg(),items=simCands().filter(x=>!x.ex&&(x.tur.length||c.nosch||x.pin)),K=5,best=[];let nodes=0;
 const opts=items.map(x=>x.tur.length?x.tur.slice().sort((a,b)=>(b.conf||0)-(a.conf||0)):[null]);
 const rem=[];for(let i=items.length-1,s=0;i>=0;i--){s+=items[i].w;rem[i]=s}
 const pick=[],used=[];
 function ok(){const codes=new Set(pick.map(p=>p.x.c));return pick.every(p=>p.x.co.every(k=>codes.has(k)))}
 function push(score,cr){const key=pick.map(p=>p.x.c).sort().join(',');const e=best.find(b=>b.key==key);if(e){if(e.score>=score)return;best.splice(best.indexOf(e),1)}
  best.push({key,score,cr,pick:pick.map(p=>({x:p.x,t:p.t}))});best.sort((a,b)=>b.score-a.score);if(best.length>K)best.pop()}
 function go(i,score,cr){if(++nodes>150000)return;
  if(i==items.length){if(pick.length&&ok())push(score,cr);return}
  if(best.length>=K&&score+rem[i]<=best[best.length-1].score)return;
  const x=items[i];
  if(cr+x.cr<=c.max)for(const t of opts[i]){const sl=t?t.slots:null;if(sl&&used.some(u=>overlap(u,sl)))continue;
   pick.push({x,t});if(sl)used.push(sl);go(i+1,score+x.w+(t?Math.min(3,t.conf||0)*.3:-2),cr+x.cr);pick.pop();if(sl)used.pop()}
  if(!x.pin)go(i+1,score,cr)}
 go(0,0,0);
 const pins=items.filter(x=>x.pin).length,miss=c.pins.filter(k=>!items.some(x=>x.c==k));
 return{list:best,items:items.length,cut:nodes>150000,pins,miss,noTur:items.filter(x=>!x.tur.length).length}}

/* ---------- grade semanal mini ---------- */
const SIMCOL=['#2a9d8f','#e76f51','#6a4c93','#3d6bff','#e9c46a','#f4a261','#2e9e6b','#c05299','#0096c7','#8d6e63'];
function weekMini(pick){const ev=[];pick.forEach((p,i)=>{if(p.t)p.t.slots.forEach(s=>ev.push({d:s.d,a:tm(s.s),b:tm(s.e),c:SIMCOL[i%SIMCOL.length],n:p.x.c}))});
 const days=[1,2,3,4,5,6].filter(d=>d<6||ev.some(e=>e.d==6)),lo=Math.min(420,...ev.map(e=>e.a)),hi=Math.max(1080,...ev.map(e=>e.b)),H=hi-lo;
 return '<div class="wk" style="--cols:'+days.length+'" role="img" aria-label="Grade semanal: '+esc(ev.map(e=>e.n+' '+DIAS[e.d]).join(', '))+'"><div class="wk-h"><span></span>'+days.map(d=>'<b>'+DIAS[d]+'</b>').join('')+'</div><div class="wk-b"><div class="wk-t">'+
  [...Array(Math.floor(H/120)+1)].map((_,k)=>'<i style="top:'+(k*120/H*100)+'%">'+String(Math.floor((lo+k*120)/60)).padStart(2,'0')+'h</i>').join('')+'</div>'+
  days.map(d=>'<div class="wk-d">'+ev.filter(e=>e.d==d).map(e=>'<span style="top:'+((e.a-lo)/H*100)+'%;height:'+((e.b-e.a)/H*100)+'%;background:'+e.c+'" title="'+e.n+'">'+e.n+'</span>').join('')+'</div>').join('')+'</div></div>'}

/* ---------- tela ---------- */
function vInsc(){const c=simCfg(),cur=curSem(),sems=[cur&&SEMOK.test(cur)?cur:'',semAdd(cur||c.sem,1),semAdd(cur||c.sem,2)].filter(Boolean);if(!sems.includes(c.sem))sems.push(c.sem);
 if(TUR.sem!=c.sem||Date.now()-TUR.at>120000)setTimeout(()=>turLoad(),0);
 const cands=simCands(),sig=JSON.stringify([c,cands.map(x=>x.c+x.tur.length),TUR.at,S.turLoc.length]);if(SIMD.sig!=sig){SIMD.sig=sig;SIMD.res=simGen()}const R=SIMD.res;
 const logged=typeof CL!='undefined'&&CL.user,noSync=typeof CL=='undefined'||!CL.sb;
 const row=x=>'<div class="sc '+(x.pin?'pin ':'')+(x.ex?'ex':'')+'"><div class="sc-m"><small>'+(x.slot?(S.erPick&&S.erPick[x.c]?S.erPick[x.c]:'escolha restrita'):x.c)+(x.p?' · '+x.p+'º período':' · optativa')+' · '+x.cr+' cr'+(x.d?' · libera '+x.d:'')+(x.retake?' · refazer':'')+(x.co.length?' · cursar junto com '+x.co.join(', '):'')+'</small><b>'+esc(x.n)+'</b>'+
  '<span class="sc-t">'+(x.tur.length?x.tur.length+' turma'+(x.tur.length>1?'s':'')+': '+x.tur.slice(0,2).map(t=>esc((t.turma||'turma')+' '+slotsTxt(t.slots))).join(' · ')+(x.tur.length>2?' …':''):'<i>sem horário cadastrado</i>')+'</span></div>'+
  '<div class="sc-a"><button class="b o sm" data-sth="'+x.c+'" title="Ver e cadastrar horários">🕒 Horários</button><button class="b o sm'+(x.pin?' on':'')+'" data-spin="'+x.c+'" aria-pressed="'+x.pin+'" title="Sempre incluir">📌</button><button class="b o sm'+(x.ex?' on':'')+'" data-sex="'+x.c+'" aria-pressed="'+x.ex+'" title="Não quero cursar agora">✕</button></div></div>';
 const combo=(b,i)=>{const cr=b.pick.reduce((a,p)=>a+p.x.cr,0),unk=b.pick.filter(p=>!p.t).length;
  return '<div class="card cmb"><div class="row"><b>Opção '+(i+1)+'</b><span class="tag">'+cr+' créditos · '+b.pick.length+' disciplinas</span></div>'+
   '<ul class="cmb-l">'+b.pick.map((p,k)=>'<li><i class="sw" style="background:'+SIMCOL[k%SIMCOL.length]+'"></i><b>'+esc(p.x.slot&&S.erPick&&S.erPick[p.x.c]?S.erPick[p.x.c]:p.x.c)+'</b> '+esc(p.x.n)+' <span class="mut">'+(p.t?esc((p.t.turma?'turma '+p.t.turma+' · ':'')+slotsTxt(p.t.slots)+(p.t.local?' · só seu':p.t.conf?' · ✓'+p.t.conf:'')):'horário a definir')+'</span></li>').join('')+'</ul>'+weekMini(b.pick)+
   (unk?'<p class="mut" style="margin:6px 0 0">'+unk+' sem horário cadastrado: confira choques no SIGA.</p>':'')+
   '<div class="sub" style="margin-top:8px"><button class="b g sm" data-suse="'+i+'">Usar esta grade</button><button class="b o sm" data-ssave="'+i+'">Salvar como plano de '+c.sem+'</button></div></div>'};
 const plan=S.simPlan[c.sem];
 return '<h2>Simulador de inscrição</h2><p class="mut">Monte o próximo semestre: a plataforma junta o que você já pode cursar, prioriza o que libera mais disciplinas e sugere grades sem choque de horário com os horários cadastrados pela comunidade.</p>'+
  '<div class="card sim-cfg"><label>Semestre <select id="ssem">'+sems.map(s=>'<option'+(s==c.sem?' selected':'')+'>'+s+'</option>').join('')+'</select></label><label>Máximo de créditos <input id="smax" type="number" min="4" max="40" value="'+c.max+'"></label>'+
  '<label class="ck"><input type="checkbox" id="sas"'+(c.assume?' checked':'')+'> Considerar aprovadas as que estou cursando</label><label class="ck"><input type="checkbox" id="sno"'+(c.nosch?' checked':'')+'> Incluir disciplinas sem horário cadastrado</label>'+
  '<span class="mut sim-n">Confira o limite de créditos e as vagas no SIGA. '+(noSync?'Sem conexão com o quadro da comunidade: só seus horários aparecem.':TUR.loading?'Carregando o quadro de horários…':TUR.err?esc(TUR.err):TUR.list.length+' horários cadastrados pela comunidade para '+c.sem+'.')+'</span></div>'+
  (plan?'<div class="card sim-plan"><b>Seu plano salvo para '+c.sem+':</b> '+plan.items.map(p=>esc(p.c)).join(', ')+' <button class="b o sm" id="splx">Descartar</button></div>':'')+
  '<div class="sim-g"><section><h3>Pode cursar em '+c.sem+' <span class="tag">'+cands.length+'</span></h3>'+(cands.length?cands.map(row).join(''):'<p class="mut">Nenhuma disciplina com pré-requisitos completos. Atualize o Plano de estudos ou importe o BOA.</p>')+
  '<div class="sim-add"><input id="sopt" list="soptl" placeholder="Adicionar optativa (código ou nome)"><datalist id="soptl">'+OPT.filter(o=>o.cr>0).map(o=>'<option value="'+o.c+' · '+esc(o.n)+'">').join('')+'</datalist><button class="b o sm" id="soptb">Adicionar</button></div></section>'+
  '<section><h3>Sugestões</h3>'+(R&&R.list.length?R.list.slice(0,3).map(combo).join(''):'<p class="mut">'+(cands.length?'Nenhuma combinação cabe nas regras. Aumente o limite de créditos, desmarque fixadas ou inclua disciplinas sem horário.':'—')+'</p>')+
  (R&&R.noTur?'<p class="gp-tip">💡 '+R.noTur+' disciplina'+(R.noTur>1?'s':'')+' ainda sem horário em '+c.sem+'. Cadastre pelo botão 🕒 de cada uma: ajuda você e os colegas.</p>':'')+
  (cur==c.sem&&S.courses.some(k=>k.sl&&k.sl.length&&/^[A-Z]{3}[A-Z0-9]{3}$/.test(k.c||''))?'<p class="gp-tip">Você já tem horários na aba Aulas. <button class="b o sm" id="sshare">Compartilhar meus horários de '+cur+'</button></p>':'')+'</section></div>'}

/* ---------- diálogo de horários de uma disciplina ---------- */
function openTurmas(code){const c=simCfg(),x=simCands().find(k=>k.c==code)||{c:code,n:(PM[code]&&PM[code].n)||(OPM[code]&&OPM[code].n)||code,codes:ERG[code]?ERG[code].o.map(o=>o[0]):[code]},d=crDlg();
 const logged=typeof CL!='undefined'&&CL.user;
 const paint=()=>{const L=turFor(x.codes);
  d.innerHTML='<form method="dialog" class="wz"><div class="row"><b>Horários de '+esc(x.n)+' em '+c.sem+'</b><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
   (L.length?L.map(t=>'<div class="tu"><div><b>'+esc(t.code)+(t.turma?' · turma '+esc(t.turma):'')+'</b><div>'+esc(slotsTxt(t.slots))+'</div><small class="mut">'+[t.prof&&'Prof. '+esc(t.prof),t.sala&&'sala '+esc(t.sala),t.local?'só no seu aparelho':(t.conf||0)+' confirmaç'+((t.conf||0)==1?'ão':'ões')].filter(Boolean).join(' · ')+'</small></div><div class="tu-a">'+
    (t.local?'<button type="button" class="b o sm" data-tdl="'+t.id+'">Apagar</button>':(logged?'<button type="button" class="b o sm'+(TUR.mine.has(t.id)?' on':'')+'" data-tcf="'+t.id+'">'+(TUR.mine.has(t.id)?'✓ Confirmado':'Confirmar')+'</button>':'')+(logged&&t.author==CL.user.id?'<button type="button" class="b o sm" data-tdr="'+t.id+'">Apagar</button>':'')+(TUR.mod&&t.author!=(CL.user&&CL.user.id)?'<button type="button" class="b o sm bad" data-thd="'+t.id+'">Ocultar</button>':''))+'</div></div>').join(''):'<p class="mut">Ninguém cadastrou horário desta disciplina em '+c.sem+' ainda.</p>')+
   '<h4>Cadastrar horário</h4><p class="mut">Copie do quadro de horários da EQ ou do SIGA. '+(logged?'Fica visível para todos os alunos.':'Você não está logado: o horário fica só no seu aparelho. Entre na conta para compartilhar com a turma.')+'</p>'+
   (x.codes.length>1?'<label>Disciplina<select id="tcd">'+x.codes.map(k=>'<option value="'+k+'">'+k+' · '+esc((OPM[k]&&OPM[k].n)||(ERG[code]&&(ERG[code].o.find(o=>o[0]==k)||[])[1])||k)+'</option>').join('')+'</select></label>':'')+
   '<div class="cr-man cr-man4"><input id="ttu" placeholder="Turma (ex.: EQN)" maxlength="12"><input id="tsl" placeholder="Seg 18:00-20:00, Qua 18:00-20:00"><input id="tpf" placeholder="Professor (opcional)" maxlength="80"><input id="tsa" placeholder="Sala (opcional)" maxlength="40"><button type="button" class="b g" id="tok">Salvar</button></div><p class="err" id="terr" hidden></p></form>';
  const q2=s=>d.querySelector(s);
  q2('#tok').onclick=async()=>{const sl=parseSlots(q2('#tsl').value),e=q2('#terr');if(!sl.length){e.hidden=false;e.textContent='Escreva os horários assim: Seg 18:00-20:00, Qua 18:00-20:00.';return}
   if(sl.some(s=>tm(s.e)<=tm(s.s))){e.hidden=false;e.textContent='O fim de cada horário precisa ser depois do início.';return}
   const okk=await turAdd({code:q2('#tcd')?q2('#tcd').value:x.codes[0],turma:q2('#ttu').value.trim(),prof:q2('#tpf').value.trim(),sala:q2('#tsa').value.trim(),slots:sl.slice(0,8)});if(okk){paint();if(S.tab=='insc')render()}};
  d.querySelectorAll('[data-tdl]').forEach(b=>b.onclick=()=>{S.turLoc=S.turLoc.filter(t=>t.id!=b.dataset.tdl);save();SIMD.res=null;paint();render()});
  d.querySelectorAll('[data-tcf]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.tcf,on=TUR.mine.has(id),t=TUR.list.find(k=>k.id==id);
   const r=on?await CL.sb.from('turma_conf').delete().eq('turma_id',id):await CL.sb.from('turma_conf').insert({turma_id:id});if(r.error){flash('Não consegui registrar: '+esc(r.error.message));return}
   if(on){TUR.mine.delete(id);t.conf=Math.max(0,(t.conf||1)-1)}else{TUR.mine.add(id);t.conf=(t.conf||0)+1}paint()});
  d.querySelectorAll('[data-tdr]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.tdr;const r=await CL.sb.from('turmas').delete().eq('id',id);if(r.error){flash(esc(r.error.message));return}TUR.list=TUR.list.filter(t=>t.id!=id);SIMD.res=null;paint();render()});
  d.querySelectorAll('[data-thd]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.thd;const r=await CL.sb.from('turmas').update({hidden:true}).eq('id',id);if(r.error){flash(esc(r.error.message));return}TUR.list=TUR.list.filter(t=>t.id!=id);SIMD.res=null;paint();render()})};
 paint();if(!d.open)d.showModal()}

/* ---------- aplicar uma combinação ---------- */
function simUse(b){const c=simCfg(),cur=curSem(),doing=PL.filter(x=>stOf(x.c)=='doing');const d=crDlg();
 d.innerHTML='<form method="dialog" class="wz"><div class="row"><b>Começar '+c.sem+' com esta grade</b><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
  '<p>As '+b.pick.length+' disciplinas vão para <b>Cursando</b> no Plano e para a aba <b>Aulas</b>, já com os horários.</p>'+
  (c.sem!=cur?'<p>O semestre atual passa de '+(cur||'—')+' para <b>'+c.sem+'</b>.</p>':'')+
  (doing.length&&c.sem!=cur?'<label class="ck"><input type="checkbox" id="sudn" checked> Marcar como concluídas em '+cur+' as que você cursa agora ('+doing.map(x=>x.c).join(', ')+')</label>':'')+
  '<div class="sub" style="margin-top:10px"><button type="button" class="b g" id="suok">Confirmar</button><button class="b o" value="x">Cancelar</button></div></form>';
 if(!d.open)d.showModal();
 d.querySelector('#suok').onclick=()=>{const dn=d.querySelector('#sudn'),sel={};
  PL.forEach(x=>{const st=stOf(x.c);if(st=='done')sel[x.c]='done';else if(st=='doing'&&c.sem==cur)sel[x.c]='doing';else if(st=='doing'&&dn&&dn.checked)sel[x.c]='done'});
  if(c.sem!=cur){if(typeof hStamp=='function')hStamp(cur);S.hist=S.hist||{};if(cur)S.hist[cur]=Object.assign({},S.hist[cur],{codes:doing.map(x=>x.c),at:Date.now()});if(dn&&dn.checked&&cur)doing.forEach(x=>{if(!semKnown((S.psem||{})[x.c]))S.psem[x.c]=cur});S.me=S.me||{};S.me.sem=c.sem;S.plSem=''}
  b.pick.forEach(p=>{if(p.x.opt){const ex=(S.opt||[]).find(o=>o.c==p.x.c);if(ex){ex.st='doing';ex.sem=c.sem}else S.opt.push({id:uid(),c:p.x.c,n:p.x.n,cr:p.x.cr,ch:(OPM[p.x.c]||{}).ch||0,cat:'cond',st:'doing',sem:c.sem});return}
   sel[p.x.c]='doing';if(p.x.slot&&p.t)S.erPick[p.x.c]=p.t.code});
  gradeApply({sel,sem:c.sem});
  b.pick.forEach(p=>{if(!p.t)return;const k=S.courses.find(x=>x.c==p.x.c);if(k){k.sl=p.t.slots.map(s=>({d:s.d,s:s.s,e:s.e}));if(p.t.prof&&!k.p)k.p=p.t.prof;if(p.t.sala&&!k.r)k.r=p.t.sala}});
  S.simPlan[c.sem]={items:b.pick.map(p=>({c:p.x.c,t:p.t&&p.t.id})),at:Date.now()};save();d.close();go('aulas');flash('Grade de '+c.sem+' aplicada. Confira o calendário em Aulas.')}}

function bindInsc(){if(S.tab!='insc')return;const c=simCfg(),R=SIMD.res;
 const ch=()=>{save();SIMD.res=null;render()};
 $('#ssem').onchange=e=>{c.sem=e.target.value;TUR.at=0;ch();turLoad(true)};
 $('#smax').onchange=e=>{c.max=Math.max(4,Math.min(40,+e.target.value||28));ch()};
 $('#sas').onchange=e=>{c.assume=e.target.checked;ch()};$('#sno').onchange=e=>{c.nosch=e.target.checked;ch()};
 q('[data-spin]',b=>b.onclick=()=>{const k=b.dataset.spin;c.pins=c.pins.includes(k)?c.pins.filter(x=>x!=k):c.pins.concat(k);c.excl=c.excl.filter(x=>x!=k);ch()});
 q('[data-sex]',b=>b.onclick=()=>{const k=b.dataset.sex;c.excl=c.excl.includes(k)?c.excl.filter(x=>x!=k):c.excl.concat(k);c.pins=c.pins.filter(x=>x!=k);ch()});
 q('[data-sth]',b=>b.onclick=()=>openTurmas(b.dataset.sth));
 q('[data-suse]',b=>b.onclick=()=>simUse(R.list[+b.dataset.suse]));
 q('[data-ssave]',b=>b.onclick=()=>{const x=R.list[+b.dataset.ssave];S.simPlan[c.sem]={items:x.pick.map(p=>({c:p.x.c,t:p.t&&p.t.id})),at:Date.now()};save();render();flash('Plano de '+c.sem+' salvo.')});
 const px=$('#splx');if(px)px.onclick=()=>{delete S.simPlan[c.sem];save();render()};
 const ob=$('#soptb');if(ob)ob.onclick=()=>{const v=($('#sopt').value||'').trim().toUpperCase().slice(0,6),o=OPM[v]||OPT.find(k=>norm(k.n)==norm($('#sopt').value.split('·').pop()||''));
  if(!o){flash('Não achei essa optativa no catálogo.');return}if(!c.extra.includes(o.c))c.extra.push(o.c);ch()};
 const sh=$('#sshare');if(sh)sh.onclick=async()=>{const cur=curSem();let n=0;for(const k of S.courses.filter(k=>k.sl&&k.sl.length&&/^[A-Z]{3}[A-Z0-9]{3}$/.test(k.c||''))){
   const dup=TUR.list.concat(S.turLoc).some(t=>t.sem==cur&&t.code==k.c&&JSON.stringify(t.slots)==JSON.stringify(k.sl.map(s=>({d:s.d,s:s.s,e:s.e}))));if(dup)continue;
   if(await turAdd({sem:cur,code:k.c,turma:'',prof:k.p||'',sala:k.r||'',slots:k.sl.map(s=>({d:s.d,s:s.s,e:s.e})).slice(0,8)}))n++}
  flash(n?n+' horário'+(n>1?'s':'')+' de '+cur+' compartilhado'+(n>1?'s':'')+'. Obrigado!':'Seus horários já estavam no quadro.');render()}}
