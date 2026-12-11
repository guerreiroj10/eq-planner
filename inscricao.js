/* Simulador de inscrição + quadro de horários colaborativo.
   Os horários de cada turma são cadastrados pelos próprios alunos (tabela "turmas" no Supabase, leitura pública,
   escrita com login, moderação pelos moderadores do Fórum). Sem login, o aluno pode guardar horários só para si. */
const TUR={sem:'',list:[],mine:new Set,loading:false,err:'',at:0,mod:false};
const SIMD={busy:false,res:null,sig:''};
function simCfg(){const cur=curSem()||(typeof semNow=='function'?semNow():'2026.2');S.sim=S.sim||{};const c=S.sim;
 if(!SEMOK.test(c.sem||''))c.sem=semAdd(cur,1);if(!c.max)c.max=28;if(c.assume===undefined)c.assume=true;if(c.nosch===undefined)c.nosch=true;if(!SIM_OBJ[c.obj])c.obj='equil';c.free=c.free||[];c.turno=c.turno&&c.turno.length?c.turno:['m','t','n'];if(c.gaps===undefined)c.gaps=true;c.hday=+c.hday||0;
 c.pins=c.pins||[];c.excl=c.excl||[];c.extra=c.extra||[];S.turLoc=S.turLoc||[];S.simPlan=S.simPlan||{};return c}
/* objetivo do aluno: muda a meta de créditos e o que pesa na prioridade */
const SIM_OBJ={rapido:{n:'Formar mais cedo',d:'Usa o limite de créditos e prioriza a cadeia mais longa de pré-requisitos.',ic:'🚀'},
 equil:{n:'Equilibrado',d:'Avança no curso sem lotar o semestre: até 24 créditos.',ic:'⚖️'},
 leve:{n:'Semestre leve',d:'Até 18 créditos, sem janelas, para conciliar estágio, IC ou trabalho.',ic:'🌿'},
 cr:{n:'Proteger o CR',d:'Até 20 créditos e no máximo 5 disciplinas, para render bem em cada uma.',ic:'🎯'}};
const simMeta=c=>Math.min(c.max,{rapido:40,equil:24,leve:18,cr:20}[c.obj]||c.max);
const TURNO={m:'Manhã',t:'Tarde',n:'Noite'};
const turnoOf=x=>{const h=tm(x.s)/60;return h<12?'m':h<18?'t':'n'};
/* cadeia: quantos semestres seguidos de pré-requisito ainda dependem desta disciplina (ela inclusa) */
const _chain={};function chainLen(c){const k=typeof cursoK=='function'?cursoK():'';if(_chain.__k!==k){Object.keys(_chain).forEach(x=>delete _chain[x]);_chain.__k=k}if(_chain[c])return _chain[c];_chain[c]=1;let m=0;PL.forEach(x=>{if(x.pre.includes(c))m=Math.max(m,chainLen(x.c))});return _chain[c]=1+m}
const tm=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};
const slotsTxt=sl=>(sl||[]).map(x=>DIAS[x.d]+' '+x.s+'–'+x.e).join(', ');
const overlap=(a,b)=>a.some(x=>b.some(y=>x.d==y.d&&tm(x.s)<tm(y.e)&&tm(y.s)<tm(x.e)));

/* ---------- quadro de horários (nuvem + locais) ---------- */
async function turLoad(force){const c=simCfg();if(!force&&TUR.sem==c.sem&&Date.now()-TUR.at<120000)return;TUR.sem=c.sem;
 if(typeof CL=='undefined'||!CL.sb){TUR.list=[];TUR.err='';TUR.sem='';return}
 TUR.loading=true;try{const r=await CL.sb.from('turmas').select('id,sem,code,turma,prof,sala,slots,author,conf,hidden').in('sem',[c.sem,semAdd(c.sem,-2)]).order('conf',{ascending:false}).limit(1000);
  if(r.error)throw r.error;TUR.list=r.data||[];TUR.err='';TUR.mine=new Set;
  if(CL.user){const m=await CL.sb.from('turma_conf').select('turma_id').in('turma_id',TUR.list.map(t=>t.id).slice(0,900));if(!m.error)TUR.mine=new Set((m.data||[]).map(x=>x.turma_id));
   const md=await CL.sb.rpc('forum_is_mod');TUR.mod=!!md.data}
 }catch(e){TUR.err='Não consegui carregar o quadro de horários agora ('+(e.message||e)+').'}TUR.loading=false;TUR.at=Date.now();SIMD.res=null;if(S.tab=='insc')render()}
function turFor(codes,prov){const c=simCfg(),old=semAdd(c.sem,-2),cur=TUR.list.filter(t=>t.sem==c.sem&&codes.includes(t.code)&&!t.hidden).concat(S.turLoc.filter(t=>t.sem==c.sem&&codes.includes(t.code)));
 if(!prov||cur.length)return cur;
 return TUR.list.filter(t=>t.sem==old&&codes.includes(t.code)&&!t.hidden).concat(S.turLoc.filter(t=>t.sem==old&&codes.includes(t.code))).map(t=>Object.assign({},t,{prov:old}))}
/* ---------- candidatas e prioridade ---------- */
function descCount(c){const seen=new Set,st=[c];while(st.length){const k=st.pop();PL.forEach(x=>{if(x.pre.includes(k)&&!seen.has(x.c)){seen.add(x.c);st.push(x.c)}})}return seen.size}
function simW(c,d,ch,p){return c.obj=='rapido'?20+3*d+9*(ch-1)+Math.max(0,10-p):20+4*d+2*(ch-1)+Math.max(0,10-p)}
function simCands(){const c=simCfg(),done=new Set(PL.filter(x=>stOf(x.c)=='done'||(c.assume&&stOf(x.c)=='doing')).map(x=>x.c)),out=[];
 const condFull=catVals().condRaw>=12;
 PL.forEach(x=>{const st=stOf(x.c);if(done.has(x.c))return;if(!x.pre.every(p=>done.has(p)))return;
  const codes=ERG[x.c]?(S.erPick&&S.erPick[x.c]?[S.erPick[x.c]]:ERG[x.c].o.map(o=>o[0])):[x.c],d=descCount(x.c),ch=chainLen(x.c);
  out.push({c:x.c,n:plName(x),cr:x.cr,p:x.p,codes,co:x.co.filter(k=>!done.has(k)),d,ch,w:simW(c,d,ch,x.p),retake:st=='doing',slot:!!ERG[x.c]})});
 const opt=(S.opt||[]).filter(o=>o.st=='plan'&&o.c).map(o=>o.c).concat(c.extra);
 [...new Set(opt)].forEach(k=>{const o=OPM[k];if(!o||out.some(x=>x.c==k))return;out.push({c:k,n:o.n,cr:o.cr,p:0,codes:[k],co:[],d:0,w:condFull?4:12,opt:true})});
 out.forEach(x=>{x.pin=c.pins.includes(x.c);x.ex=c.excl.includes(x.c);x.tur=turFor(x.codes,true)});
 return out.sort((a,b)=>(b.pin-a.pin)||(b.w-a.w))}

/* ---------- gerador de combinações sem choque ---------- */
/* rotina: dias livres, turnos e janelas valem só para turmas com horário conhecido */
const slotOk=(c,sl)=>sl.every(x=>!c.free.includes(x.d)&&c.turno.includes(turnoOf(x)));
function dayStats(pick){const by={};pick.forEach(p=>{if(p.t)p.t.slots.forEach(x=>{(by[x.d]=by[x.d]||[]).push([tm(x.s),tm(x.e)])})});
 let gap=0,maxd=0;Object.values(by).forEach(L=>{L.sort((a,b)=>a[0]-b[0]);let tot=0;L.forEach((v,i)=>{tot+=v[1]-v[0];if(i&&v[0]>L[i-1][1])gap+=v[0]-L[i-1][1]});maxd=Math.max(maxd,tot)});
 return{gap,maxd,days:Object.keys(by).map(Number)}}
function simLeaf(c,pick,score,cr){const meta=simMeta(c),st=dayStats(pick);let pen=0;
 if(c.hday&&st.maxd>c.hday*60)return null;
 if(c.gaps||c.obj=='leve')pen+=st.gap/60*(c.obj=='leve'?3:1.5);
 return score-pen}
function simGen(){const c=simCfg(),items=simCands().filter(x=>!x.ex&&(x.tur.length||c.nosch||x.pin)),K=5,best=[];let nodes=0;
 const blk=[];
 const opts=items.map(x=>{if(!x.tur.length)return[null];const L=x.tur.filter(t=>slotOk(c,t.slots)).sort((a,b)=>(!!a.prov-!!b.prov)||(b.conf||0)-(a.conf||0));if(!L.length)blk.push(x);return L});
 const rem=[];for(let i=items.length-1,s=0;i>=0;i--){s+=items[i].w;rem[i]=s}
 /* a meta do objetivo é teto; fixadas podem passar dela até o limite de créditos */
 const cap=Math.min(c.max,Math.max(simMeta(c),items.filter(x=>x.pin).reduce((a,x)=>a+x.cr,0))),maxN=c.obj=='cr'?Math.max(5,items.filter(x=>x.pin).length):99;
 const pick=[],used=[];
 function ok(){const codes=new Set(pick.map(p=>p.x.c));return pick.every(p=>p.x.co.every(k=>codes.has(k)))}
 function push(score,cr){const sc=simLeaf(c,pick,score,cr);if(sc==null)return;const key=pick.map(p=>p.x.c).sort().join(',');const e=best.find(b=>b.key==key);if(e){if(e.score>=sc)return;best.splice(best.indexOf(e),1)}
  best.push({key,score:sc,cr,pick:pick.map(p=>({x:p.x,t:p.t}))});best.sort((a,b)=>b.score-a.score);if(best.length>K)best.pop()}
 function go(i,score,cr){if(++nodes>150000)return;
  if(i==items.length){if(pick.length&&ok())push(score,cr);return}
  if(best.length>=K&&score+rem[i]<=best[best.length-1].score)return;
  const x=items[i];
  if(cr+x.cr<=cap&&pick.length<maxN)for(const t of opts[i]){const sl=t?t.slots:null;if(sl&&used.some(u=>overlap(u,sl)))continue;
   pick.push({x,t});if(sl)used.push(sl);go(i+1,score+x.w+(t?(t.prov?.2:Math.min(3,t.conf||0)*.3):-2),cr+x.cr);pick.pop();if(sl)used.pop()}
  if(!x.pin)go(i+1,score,cr)}
 go(0,0,0);
 const pins=items.filter(x=>x.pin).length,miss=c.pins.filter(k=>!items.some(x=>x.c==k));
 return{list:best,items:items.length,cut:nodes>150000,pins,miss,blk,noTur:items.filter(x=>!x.tur.length).length}}

/* por que esta opção: o que pesou na escolha */
function simWhy(c,b){const cr=b.pick.reduce((a,p)=>a+p.x.cr,0),st=dayStats(b.pick),lib=b.pick.reduce((a,p)=>a+p.x.d,0),crit=b.pick.filter(p=>p.x.ch>=3),known=b.pick.some(p=>p.t),meta=simMeta(c),out=[];
 out.push(cr+' de '+meta+' cr da meta');
 if(lib)out.push('libera '+lib+' disciplina'+(lib>1?'s':'')+' adiante');
 if(crit.length)out.push(crit.length+' no caminho crítico ('+crit.map(p=>p.x.slot&&S.erPick&&S.erPick[p.x.c]?S.erPick[p.x.c]:p.x.c).join(', ')+')');
 if(known){out.push(st.gap?Math.round(st.gap/6)/10+' h de janela na semana':'sem janelas');const fr=[1,2,3,4,5].filter(d=>!st.days.includes(d));if(fr.length&&b.pick.every(p=>p.t))out.push(fr.map(d=>DIAS[d]).join(', ')+' sem aula');
  if(st.maxd)out.push('dia mais cheio: '+Math.round(st.maxd/6)/10+' h')}
 const pv=b.pick.filter(p=>p.t&&p.t.prov);if(pv.length)out.push(pv.length+' com horário provável de '+pv[0].t.prov);
 return out}

/* projeção dos próximos semestres: aprova tudo, supõe oferta em todo semestre; do 2º em diante sem horários */
function simProj(c,first,obj){const C=Object.assign({},c,{obj:obj||c.obj}),meta=simMeta(C),done=new Set(PL.filter(x=>stOf(x.c)=='done'||(c.assume&&stOf(x.c)=='doing')).map(x=>x.c));
 const v=catVals(),el=Math.max(0,CATS.cond[1]-v.cond-(v.doing.cond||0))+Math.max(0,CATS.livre[1]-v.livre-(v.doing.livre||0));let elR=el;
 const sems=[];let sem=c.sem;
 const take=(list)=>{list.forEach(x=>done.add(x.c))};
 if(first){const L=first.pick.filter(p=>!p.x.opt).map(p=>({c:p.x.c,n:p.x.n,cr:p.x.cr,code:p.x.slot&&S.erPick&&S.erPick[p.x.c]?S.erPick[p.x.c]:p.x.c})),opt=first.pick.filter(p=>p.x.opt).reduce((a,p)=>a+p.x.cr,0);
  elR=Math.max(0,elR-opt);sems.push({sem,L,el:opt,cr:L.reduce((a,x)=>a+x.cr,0)+opt,first:true});take(L);sem=semAdd(sem,1)}
 for(let k=0;k<16;k++){const todo=PL.filter(x=>!done.has(x.c));if(!todo.length&&elR<=0)break;
  const av=todo.filter(x=>x.pre.every(p=>done.has(p))).map(x=>({c:x.c,n:plName(x),cr:x.cr,code:ERG[x.c]&&S.erPick&&S.erPick[x.c]?S.erPick[x.c]:x.c,w:simW(C,descCount(x.c),chainLen(x.c),x.p),co:x.co}))
   .sort((a,b)=>b.w-a.w);
  const L=[];let cr=0;av.forEach(x=>{if(cr+x.cr<=meta&&(C.obj!='cr'||L.length<5)){L.push(x);cr+=x.cr}});
  const L2=L.filter(x=>(x.co||[]).every(k=>done.has(k)||L.some(y=>y.c==k)));cr=L2.reduce((a,x)=>a+x.cr,0);
  let e=0;if(elR>0){e=Math.min(elR,Math.max(0,meta-cr));if(!L2.length&&!e)e=Math.min(elR,meta);elR-=e}
  if(!L2.length&&!e)break;sems.push({sem,L:L2,el:e,cr:cr+e});take(L2);sem=semAdd(sem,1)}
 const left=PL.filter(x=>!done.has(x.c)).length;
 return{sems,fim:sems.length?sems[sems.length-1].sem:'',left,el}}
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
 const row=x=>'<div class="sc '+(x.pin?'pin ':'')+(x.ex?'ex':'')+'"><div class="sc-m"><small>'+(x.slot?(S.erPick&&S.erPick[x.c]?S.erPick[x.c]:'escolha restrita'):x.c)+(x.p?' · '+x.p+'º período':' · optativa')+' · '+x.cr+' cr'+(x.d?' · libera '+x.d:'')+(x.ch>=3?' · cadeia de '+x.ch+' semestres':'')+(x.retake?' · refazer':'')+(x.co.length?' · cursar junto com '+x.co.join(', '):'')+'</small><b>'+esc(x.n)+'</b>'+
  '<span class="sc-t">'+(x.tur.length?(x.tur[0].prov?'<i>provável, de '+x.tur[0].prov+'</i> · ':'')+x.tur.length+' turma'+(x.tur.length>1?'s':'')+': '+x.tur.slice(0,2).map(t=>esc((t.turma||'turma')+' '+slotsTxt(t.slots))).join(' · ')+(x.tur.length>2?' …':''):'<i>sem horário cadastrado</i>')+'</span></div>'+
  '<div class="sc-a"><button class="b o sm" data-sth="'+x.c+'" title="Ver e cadastrar horários">🕒 Horários</button><button class="b o sm'+(x.pin?' on':'')+'" data-spin="'+x.c+'" aria-pressed="'+x.pin+'" title="Sempre incluir">📌</button><button class="b o sm'+(x.ex?' on':'')+'" data-sex="'+x.c+'" aria-pressed="'+x.ex+'" title="Não quero cursar agora">✕</button></div></div>';
 const combo=(b,i)=>{const cr=b.pick.reduce((a,p)=>a+p.x.cr,0),unk=b.pick.filter(p=>!p.t).length;
  return '<div class="card cmb'+(i==(c.projI||0)?' pj':'')+'"><div class="row"><b>Opção '+(i+1)+'</b><span class="tag">'+cr+' créditos · '+b.pick.length+' disciplinas</span></div>'+'<p class="cmb-why">'+simWhy(c,b).map(esc).join(' · ')+'</p>'+
   '<ul class="cmb-l">'+b.pick.map((p,k)=>'<li><i class="sw" style="background:'+SIMCOL[k%SIMCOL.length]+'"></i><b>'+esc(p.x.slot&&S.erPick&&S.erPick[p.x.c]?S.erPick[p.x.c]:p.x.c)+'</b> '+esc(p.x.n)+' <span class="mut">'+(p.t?esc((p.t.turma?'turma '+p.t.turma+' · ':'')+slotsTxt(p.t.slots)+(p.t.prof?' · Prof. '+p.t.prof:'')+(p.t.prov?' · provável ('+p.t.prov+')':p.t.local?' · só seu':p.t.conf?' · ✓'+p.t.conf:'')):'horário a definir')+'</span></li>').join('')+'</ul>'+weekMini(b.pick)+
   (unk?'<p class="mut" style="margin:6px 0 0">'+unk+' sem horário cadastrado: confira choques no SIGA.</p>':'')+
   '<div class="sub" style="margin-top:8px"><button class="b g sm" data-suse="'+i+'">Usar esta grade</button><button class="b o sm" data-ssave="'+i+'">Salvar como plano de '+c.sem+'</button>'+(i==(c.projI||0)?'':'<button class="b o sm" data-sproj="'+i+'">Projetar a partir desta</button>')+'</div></div>'};
 const plan=S.simPlan[c.sem];
 return '<h2>Simulador de inscrição</h2><p class="mut">Monte o próximo semestre: a plataforma junta o que você já pode cursar, prioriza o que libera mais disciplinas e sugere grades sem choque de horário com os horários cadastrados pela comunidade.</p>'+
  '<div class="card sim-cfg"><label>Semestre <select id="ssem">'+sems.map(s=>'<option'+(s==c.sem?' selected':'')+'>'+s+'</option>').join('')+'</select></label><label>Máximo de créditos <input id="smax" type="number" min="4" max="40" value="'+c.max+'"></label>'+
  '<label class="ck"><input type="checkbox" id="sas"'+(c.assume?' checked':'')+'> Considerar aprovadas as que estou cursando</label><label class="ck"><input type="checkbox" id="sno"'+(c.nosch?' checked':'')+'> Incluir disciplinas sem horário cadastrado</label>'+
  '<span class="mut sim-n">Confira o limite de créditos e as vagas no SIGA. '+(noSync?'Sem conexão com o quadro da comunidade: só seus horários aparecem.':TUR.loading?'Carregando o quadro de horários…':TUR.err?esc(TUR.err):TUR.list.filter(t=>t.sem==c.sem).length+' horários cadastrados pela comunidade para '+c.sem+(TUR.list.some(t=>t.sem!=c.sem)?' (e '+TUR.list.filter(t=>t.sem!=c.sem).length+' de '+semAdd(c.sem,-2)+', usados como provável)':'')+'.')+'</span></div>'+
  simPrefs(c)+(plan?'<div class="card sim-plan"><b>Seu plano salvo para '+c.sem+':</b> '+plan.items.map(p=>esc(p.c)).join(', ')+' <button class="b o sm" id="splx">Descartar</button></div>':'')+
  '<div class="sim-g"><section><h3>Pode cursar em '+c.sem+' <span class="tag">'+cands.length+'</span></h3>'+(cands.length?cands.map(row).join(''):'<p class="mut">Nenhuma disciplina com pré-requisitos completos. Atualize o Plano de estudos ou importe o BOA.</p>')+
  '<div class="sim-add"><input id="sopt" list="soptl" placeholder="Adicionar optativa (código ou nome)"><datalist id="soptl">'+OPT.filter(o=>o.cr>0).map(o=>'<option value="'+o.c+' · '+esc(o.n)+'">').join('')+'</datalist><button class="b o sm" id="soptb">Adicionar</button></div></section>'+
  '<section><h3>Sugestões</h3>'+(R&&R.list.length?R.list.slice(0,3).map(combo).join(''):'<p class="mut">'+(cands.length?'Nenhuma combinação cabe nas regras. Aumente o limite de créditos, desmarque fixadas ou inclua disciplinas sem horário.':'—')+'</p>')+
  (R&&R.blk&&R.blk.length?'<p class="gp-tip">🚫 '+R.blk.map(x=>esc(x.n)).join(', ')+(R.blk.length>1?' ficaram':' ficou')+' de fora: as turmas cadastradas caem num dia livre ou num turno que você tirou.</p>':'')+(R&&R.noTur?'<p class="gp-tip">💡 '+R.noTur+' disciplina'+(R.noTur>1?'s':'')+' ainda sem horário em '+c.sem+'. Cadastre pelo botão 🕒 de cada uma: ajuda você e os colegas.</p>':'')+
  (cur==c.sem&&S.courses.some(k=>k.sl&&k.sl.length&&/^[A-Z]{3}[A-Z0-9]{3}$/.test(k.c||''))?'<p class="gp-tip">Você já tem horários na aba Aulas. <button class="b o sm" id="sshare">Compartilhar meus horários de '+cur+'</button></p>':'')+'</section></div>'+simProjHTML(c,R)}

function simPrefs(c){const meta=simMeta(c),O=SIM_OBJ[c.obj];
 const chip=(k,on,lab,t)=>'<button type="button" class="sp-b'+(on?' on':'')+'" '+k+' aria-pressed="'+on+'"'+(t?' title="'+esc(t)+'"':'')+'>'+lab+'</button>';
 return '<div class="card sim-pref"><div class="sp-r"><span class="sp-l">Objetivo</span><div class="sp-ch">'+Object.entries(SIM_OBJ).map(([k,o])=>chip('data-sobj="'+k+'"',c.obj==k,o.ic+' '+o.n,o.d)).join('')+'</div></div>'+
  '<p class="sp-d">'+O.d+' <b>Meta: até '+meta+' cr</b>'+(meta<c.max?'':' (seu limite)')+'.</p>'+
  '<div class="sp-r"><span class="sp-l">Dias livres</span><div class="sp-ch">'+[1,2,3,4,5,6].map(d=>chip('data-sfree="'+d+'"',c.free.includes(d),DIAS[d])).join('')+'</div>'+
  '<span class="sp-l">Turnos</span><div class="sp-ch">'+Object.entries(TURNO).map(([k,n])=>chip('data-stur="'+k+'"',c.turno.includes(k),n)).join('')+'</div></div>'+
  '<div class="sp-r"><label class="ck"><input type="checkbox" id="sgap"'+(c.gaps?' checked':'')+'> Evitar janelas entre aulas</label>'+
  '<label class="sp-hd">Máximo por dia <select id="shday">'+[0,4,6,8,10].map(h=>'<option value="'+h+'"'+(c.hday==h?' selected':'')+'>'+(h?h+' h':'sem limite')+'</option>').join('')+'</select></label>'+
  '<span class="mut sp-n">A rotina vale para as turmas com horário cadastrado.</span></div></div>'}
function simProjHTML(c,R){const L=R&&R.list||[],i=Math.min(c.projI||0,Math.max(0,L.length-1)),first=L[i]||null,P=simProj(c,first);
 if(!P.sems.length)return '';
 const cmp=Object.entries(SIM_OBJ).map(([k,o])=>{const Q=k==c.obj?P:simProj(c,first,k);return '<button type="button" class="sp-o'+(k==c.obj?' on':'')+'" data-sobj="'+k+'" aria-pressed="'+(k==c.obj)+'"><span>'+o.ic+' '+o.n+'</span><b>'+(Q.left?'—':Q.fim)+'</b><small>'+Q.sems.length+' semestre'+(Q.sems.length==1?'':'s')+'</small></button>'}).join('');
 const mx=Math.max(...P.sems.map(s=>s.cr),1);
 return '<section class="card sim-proj"><div class="row"><h3>Próximos semestres'+(first?' <span class="tag">a partir da Opção '+(i+1)+'</span>':'')+'</h3><span class="sp-fim">Formatura prevista <b>'+(P.left?'—':P.fim)+'</b></span></div>'+
  '<div class="sp-cmp" role="group" aria-label="Formatura prevista por objetivo">'+cmp+'</div>'+
  '<div class="sp-tl">'+P.sems.map(s=>'<div class="sp-s'+(s.first?' f':'')+'"><div class="sp-h"><b>'+s.sem+'</b><small>'+s.cr+' cr'+(s.first?' · simulado':'')+'</small></div><div class="sp-m"><i style="width:'+Math.round(s.cr/mx*100)+'%"></i></div>'+
   s.L.map(x=>'<span class="sp-c" title="'+esc(x.n)+'">'+esc(x.code)+'</span>').join('')+(s.el?'<span class="sp-c el" title="Optativas condicionadas e de livre escolha">Optativas · '+s.el+' cr</span>':'')+'</div>').join('')+'</div>'+
  (P.left?'<p class="gp-tip">Não deu para encaixar tudo: '+P.left+' disciplina(s) dependem de pré-requisitos fora da grade. Confira o Plano de estudos.</p>':'')+
  '<p class="mut sp-foot">A projeção supõe aprovação em tudo e oferta de cada disciplina em todo semestre; do segundo semestre em diante não olha horários. Confira a oferta no SIGA.</p></section>'}

/* ---------- diálogo de horários de uma disciplina ---------- */
function openTurmas(code){const c=simCfg(),x=simCands().find(k=>k.c==code)||{c:code,n:(PM[code]&&PM[code].n)||(OPM[code]&&OPM[code].n)||code,codes:ERG[code]?ERG[code].o.map(o=>o[0]):[code]},d=crDlg();
 const logged=typeof CL!='undefined'&&CL.user;
 const paint=()=>{const L=turFor(x.codes);
  d.innerHTML='<form method="dialog" class="wz"><div class="row"><b>Horários de '+esc(x.n)+' em '+c.sem+'</b><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
   (L.length?L.map(t=>'<div class="tu"><div><b>'+esc(t.code)+(t.turma?' · turma '+esc(t.turma):'')+'</b><div>'+esc(slotsTxt(t.slots))+'</div><small class="mut">'+[t.prof&&'Prof. '+esc(t.prof),t.sala&&'sala '+esc(t.sala),t.local?'só no seu aparelho':(t.conf||0)+' confirmaç'+((t.conf||0)==1?'ão':'ões')].filter(Boolean).join(' · ')+'</small></div><div class="tu-a">'+
    (t.local?'<button type="button" class="b o sm" data-tdl="'+t.id+'">Apagar</button>':(logged?'<button type="button" class="b o sm'+(TUR.mine.has(t.id)?' on':'')+'" data-tcf="'+t.id+'">'+(TUR.mine.has(t.id)?'✓ Confirmado':'Confirmar')+'</button>':'')+(logged&&t.author==CL.user.id?'<button type="button" class="b o sm" data-tdr="'+t.id+'">Apagar</button>':'')+(TUR.mod&&t.author!=(CL.user&&CL.user.id)?'<button type="button" class="b o sm bad" data-thd="'+t.id+'">Ocultar</button>':''))+'</div></div>').join(''):'<p class="mut">Ninguém cadastrou horário desta disciplina em '+c.sem+' ainda.</p>'+(()=>{const P=turFor(x.codes,true);return P.length?'<p class="gp-tip">No mesmo semestre do ano passado ('+P[0].prov+'): '+P.map(t=>esc((t.turma?t.turma+' · ':'')+slotsTxt(t.slots)+(t.prof?' · Prof. '+t.prof:''))).join('; ')+'. O simulador usa como horário provável até alguém cadastrar o de '+c.sem+'.</p>':''})())+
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
 q('[data-sobj]',b=>b.onclick=()=>{c.obj=b.dataset.sobj;c.projI=0;ch()});
 q('[data-sfree]',b=>b.onclick=()=>{const d=+b.dataset.sfree;c.free=c.free.includes(d)?c.free.filter(x=>x!=d):c.free.concat(d);ch()});
 q('[data-stur]',b=>b.onclick=()=>{const k=b.dataset.stur;if(c.turno.includes(k)&&c.turno.length==1){flash('Deixe pelo menos um turno.');return}c.turno=c.turno.includes(k)?c.turno.filter(x=>x!=k):c.turno.concat(k);ch()});
 q('[data-sproj]',b=>b.onclick=()=>{c.projI=+b.dataset.sproj;save();render();const p=document.querySelector('.sim-proj');if(p&&p.scrollIntoView)p.scrollIntoView({behavior:'smooth',block:'start'})});
 {const g=$('#sgap');if(g)g.onchange=e=>{c.gaps=e.target.checked;ch()};const h=$('#shday');if(h)h.onchange=e=>{c.hday=+e.target.value||0;ch()}}
 q('[data-suse]',b=>b.onclick=()=>simUse(R.list[+b.dataset.suse]));
 q('[data-ssave]',b=>b.onclick=()=>{const x=R.list[+b.dataset.ssave];S.simPlan[c.sem]={items:x.pick.map(p=>({c:p.x.c,t:p.t&&p.t.id})),at:Date.now()};save();render();flash('Plano de '+c.sem+' salvo.')});
 const px=$('#splx');if(px)px.onclick=()=>{delete S.simPlan[c.sem];save();render()};
 const ob=$('#soptb');if(ob)ob.onclick=()=>{const v=($('#sopt').value||'').trim().toUpperCase().slice(0,6),o=OPM[v]||OPT.find(k=>norm(k.n)==norm($('#sopt').value.split('·').pop()||''));
  if(!o){flash('Não achei essa optativa no catálogo.');return}if(!c.extra.includes(o.c))c.extra.push(o.c);ch()};
 const sh=$('#sshare');if(sh)sh.onclick=async()=>{const cur=curSem();let n=0;for(const k of S.courses.filter(k=>k.sl&&k.sl.length&&/^[A-Z]{3}[A-Z0-9]{3}$/.test(k.c||''))){
   const dup=TUR.list.concat(S.turLoc).some(t=>t.sem==cur&&t.code==k.c&&JSON.stringify(t.slots)==JSON.stringify(k.sl.map(s=>({d:s.d,s:s.s,e:s.e}))));if(dup)continue;
   if(await turAdd({sem:cur,code:k.c,turma:'',prof:k.p||'',sala:k.r||'',slots:k.sl.map(s=>({d:s.d,s:s.s,e:s.e})).slice(0,8)}))n++}
  flash(n?n+' horário'+(n>1?'s':'')+' de '+cur+' compartilhado'+(n>1?'s':'')+'. Obrigado!':'Seus horários já estavam no quadro.');render()}}
