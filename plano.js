/* Plano de estudos: quadro estilo Trello à esquerda, diagrama no centro, detalhes em painel lateral */
const stOf=c=>S.pst[c]||'todo';
const totCr=()=>PL.reduce((a,x)=>a+x.cr,0)+20;
/* credDone e eletCr ficam em creditos.js (créditos por categoria do BOA) */
const plName=x=>{const k=ERG[x.c]&&S.erPick&&S.erPick[x.c],o=k&&ERG[x.c].o.find(y=>y[0]==k);return o?o[1]+' ('+x.n+')':x.n};
const plCode=x=>{const k=ERG[x.c]&&S.erPick&&S.erPick[x.c];return k||dcode(x.c)};
const availNow=x=>stOf(x.c)=='todo'&&x.pre.every(p=>stOf(p)=='done');
const boardOpen=()=>S.plBd===undefined?window.innerWidth>=1000:!!S.plBd;
const STL={todo:'Pendente',doing:'Cursando',done:'Concluída'};
function kcard(x){const st=stOf(x.c);
 return '<div class="kc '+st+(S.sel==x.c?' sel':'')+'" data-kc data-code="'+x.c+'"><span class="grip" data-grip aria-hidden="true">⋮⋮</span><span class="kt"><small>'+plCode(x)+' · '+x.p+'º período · '+x.cr+' cr'+(st=='done'?semTag(x.c):'')+'</small><b>'+esc(plName(x))+'</b></span><button class="kmv" data-mv="'+x.c+'" title="'+(st=='done'?'Voltar para pendentes':'Marcar como concluída')+'" aria-label="'+(st=='done'?'Voltar '+esc(x.n)+' para pendentes':'Marcar '+esc(x.n)+' como concluída')+'">'+(st=='done'?'↺':'✓')+'</button></div>'}
const curPer=()=>{if(S.plPer)return Math.min(NPER,S.plPer);const d=PL.filter(x=>stOf(x.c)=='doing').map(x=>x.p);if(d.length)return Math.min(...d);if(S.me&&S.me.per)return Math.min(NPER,+S.me.per||1);return 1};
function board(){if(viewSem())return '<aside class="pl-left" aria-label="Semestre '+viewSem()+'">'+semView(viewSem())+'</aside>';const cd=credDone(),tot=totCr(),pc=Math.round(cd/tot*100),P=curPer(),lp=PL.filter(x=>x.p==P),pt=lp.reduce((a,x)=>a+x.cr,0),
 pd=lp.filter(x=>stOf(x.c)=='done').reduce((a,x)=>a+x.cr,0),pg=lp.filter(x=>stOf(x.c)=='doing').reduce((a,x)=>a+x.cr,0),pdp=pt?pd/pt*100:0,pgp=pt?pg/pt*100:0,
 cur=PL.filter(x=>stOf(x.c)=='doing').reduce((a,x)=>a+x.cr,0),any=Object.keys(S.pst).length;
 return '<aside class="pl-left" aria-label="Minhas disciplinas"><div class="pl-col"><div class="pl-sum"><div class="row"><b>'+cd+' de '+tot+' créditos</b><span class="row" style="gap:6px"><span class="mut">'+pc+'%</span><button class="rcy'+(window._rcy?' arm':'')+'" id="rcy" title="Limpar Cursando e Concluídas" aria-label="Limpar todas as disciplinas de Cursando e Concluídas"'+(any?'':' disabled')+'>'+(window._rcy?'Confirmar?':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l-3 3 3 3 M4 7h10a6 6 0 0 1 0 12h-4 M17 20l3-3-3-3"/></svg>')+'</button></span></div><div class="bar"><i style="width:'+pc+'%"></i></div>'+
 '<div class="row pper"><span class="row" style="gap:4px"><button class="pnav" data-pp="-1" aria-label="Período anterior"'+(P<=1?' disabled':'')+'>‹</button><b>'+P+'º período</b><button class="pnav" data-pp="1" aria-label="Próximo período"'+(P>=10?' disabled':'')+'>›</button></span><span class="mut">'+(pd+pg)+' de '+pt+' cr</span></div>'+
 '<div class="bar bar2" role="img" aria-label="'+pd+' créditos concluídos e '+pg+' cursando de '+pt+' no '+P+'º período"><i class="bd" style="width:'+pdp+'%"></i><i class="bg2" style="width:'+pgp+'%"></i></div>'+
 '<div class="mut lgd"><span><i class="dot bd"></i>'+pd+' concluídos</span><span><i class="dot bg2"></i>'+pg+' cursando</span><span>Semestre: '+cur+' cr em curso</span></div>'+
 catBars(true)+'</div>'+overview()+'</div>'+(S.plMap!==false?'':
 [['doing','Cursando'],['todo','Pendentes'],['done','Concluídas']].map(c=>{const l=PL.filter(x=>stOf(x.c)==c[0]);const miss=c[0]=='done'?l.filter(x=>!semKnown(S.psem[x.c])).length:0;return '<div class="kb kb-'+c[0]+'" data-col="'+c[0]+'"><div class="kh"><b>'+c[1]+'</b>'+(miss?'<button class="semfix" id="semfix" title="Informar em que semestre você concluiu cada disciplina">'+miss+' sem semestre</button>':'')+'<span class="tag">'+l.length+'</span></div><div class="kl">'+(l.map(kcard).join('')||'<div class="kempty">Solte uma disciplina aqui</div>')+'</div></div>'}).join(''))+'</aside>'}
function infoPanel(sel){
 if(!sel)return '';
 const x=PM[sel],R=rel(sel),st=stOf(sel);
 const chips=set=>[...set].map(c=>'<button class="chip2 '+stOf(c)+'" data-pl="'+c+'">'+(stOf(c)=='done'?'✓ ':'')+c+' · '+esc(PM[c].n)+'</button>').join('')||'<span class="mut">nenhum</span>';
 const ok=x.pre.every(p=>stOf(p)=='done');
 return '<div class="pr-h"><div><small class="mut">'+plCode(x)+' · '+x.p+'º período · '+x.cr+' créditos'+(CH_OB[x.c]?' · '+CH_OB[x.c]+' h':ERG[x.c]?' · '+ERG[x.c].ch+' h':'')+'</small><h3>'+esc(plName(x))+'</h3></div><button class="x" id="plclose" aria-label="Fechar detalhes">✕</button></div>'+
 (viewSem()?'<p class="mut">Você está vendo '+viewSem()+'. Volte ao semestre atual para mudar a situação.</p>':'')+'<div class="seg" role="group" aria-label="Situação da disciplina"'+(viewSem()?' hidden':'')+'>'+['todo','doing','done'].map(k=>'<button data-st="'+k+'" class="'+(st==k?'on':'')+'">'+STL[k]+'</button>').join('')+'</div>'+
 (st=='todo'?'<p class="'+(ok?'ok':'warn')+'" style="margin:8px 0 0">'+(x.pre.length?(ok?'Você já concluiu os pré-requisitos: pode cursar.':'Faltam pré-requisitos concluídos.'):'Sem pré-requisitos: pode cursar.')+'</p>':'')+
 (st=='done'?semPick(sel):'')+((S.rep||{})[sel]?'<p class="warn" style="margin:8px 0 0">Reprovações nesta disciplina: '+S.rep[sel]+'</p>':'')+(ERG[sel]?'<p style="margin:8px 0 0"><button class="b o sm" id="erpick">'+(S.erPick&&S.erPick[sel]?'Trocar a atividade do grupo '+ERG[sel].g:'Escolher a atividade do grupo '+ERG[sel].g)+'</button></p>':'')+'<h4>Exige</h4><div class="chips2">'+chips(R.up)+'</div><h4>Co-requisitos</h4><div class="chips2">'+chips(R.co)+'</div><h4>Libera</h4><div class="chips2">'+chips(R.dn)+'</div>'+
 '<p class="mut" style="margin-top:12px">Grade 2010. Pré e co-requisitos lidos do fluxograma; confirme no SIGA antes de se matricular.</p>'}
function vPlano(){
 const sel=PM[S.sel]?S.sel:'',R=sel?rel(sel):null,mine=new Set(((S.me&&S.me.areas)||[]).flatMap(a=>AREAS[a]||[])),z=S.plz||1;
 let cols='';
 const VS=viewSem(),VC=VS?semCodes(VS):null;
 for(let p=1;p<=NPER;p++)cols+='<div class="col"><div class="col-h">'+p+'º período</div>'+PL.filter(x=>x.p==p&&!(S.plHide&&stOf(x.c)=='done')).map(x=>{const st=stOf(x.c);let k='blk st-'+st;
  if(VC){k+=VC.has(x.c)?' insem':' dim'}else if(sel){k+=x.c==sel?' sel':R.up.has(x.c)?' up':R.dn.has(x.c)?' dn':R.co.has(x.c)?' co':' dim'}if(availNow(x))k+=' avail';else if(st=='todo')k+=' lock';
  return '<button class="'+k+'" data-pl="'+x.c+'" data-code="'+x.c+'"'+(VS?'':' data-drag')+'><small>'+plCode(x)+(sel&&!VC?(R.up.has(x.c)?'<i class="rel up">◀ exige</i>':R.dn.has(x.c)?'<i class="rel dn">libera ▶</i>':R.co.has(x.c)?'<i class="rel co">junto</i>':''):'')+'</small><b>'+esc(plName(x))+'</b><small>'+x.cr+' créditos'+(st=='done'?' · ✓ concluída':st=='doing'?' · ● cursando':'')+'</small></button>'}).join('')+'</div>';
 const map=S.plMap!==false,bd=boardOpen()||!map;
 return '<div class="pl-top"><div><h2 style="margin:0">Plano de estudos</h2><label class="pl-cur">Curso <select id="plcur" aria-label="Curso">'+Object.entries(CURSOS).map(([k,c])=>'<option value="'+k+'"'+(k==cursoK()?' selected':'')+'>'+esc(c.n)+'</option>').join('')+'</select></label><div class="mut">Toque numa disciplina para ver o que ela exige e libera.'+(cursoK()!='eq'?' Pré-requisitos lidos da grade oficial; confirme no SIGA.':'')+'</div>'+semBar()+'</div><div class="pl-tools"><button class="b o" id="boaimp" title="Preencher o Plano com o Boletim e o BOA do SIGA, em PDF">📄 Importar Boletim e BOA</button><button class="b o" id="crtop">🎓 Créditos</button><button class="b g" id="plgr">📋 Escolher na grade</button>'+(map?'<button class="b o" id="plbd">'+(bd?'Ocultar resumo':'Resumo de créditos')+'</button><button class="b o" id="plhide">'+(S.plHide?'Mostrar concluídas':'Ocultar concluídas')+'</button><details class="lgpop"><summary class="b o" title="O que significam as cores">ⓘ Legenda</summary>'+lgHTML(sel)+'</details><button class="b o" id="chain">'+(S.chain?'Cadeia completa':'Só diretas')+'</button><span class="zoom" role="group" aria-label="Zoom"><button class="b o" id="zm" aria-label="Diminuir blocos">−</button><button class="b o" id="zp" aria-label="Aumentar blocos">+</button></span>':'')+'<button class="b o pl-map" id="plmap" aria-pressed="'+!map+'" title="'+(map?'Ocultar a grade curricular':'Mostrar a grade curricular')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15"/></svg>'+(map?'Ocultar grade':'Mostrar grade')+'</button></div></div>'+
 '<div class="pl-wrap'+(bd?' bd':'')+(map?'':' nomap')+(sel?' has-r':'')+'" style="--z:'+z+'">'+(bd?board():'')+(map?'':'<!--')+'<section class="pl-main"><div class="plan">'+cols+'</div></section></div>'+
 '<aside class="pl-right'+(sel?' open':'')+'" id="plr" aria-label="Detalhes da disciplina">'+infoPanel(sel)+'</aside>'}

/* ---------- arrastar e soltar (mouse e toque pela alça) ---------- */
const DND={armed:false,on:false,code:null,el:null,sx:0,sy:0,ghost:null,just:false,over:null};let _dndInit=false;
function setSt(code,st){if(viewSem())return;const old=stOf(code);if(st=='todo')delete S.pst[code];else S.pst[code]=st;semRecord(code,st,old);save()}
function dndEnd(){if(DND.ghost)DND.ghost.remove();if(DND.el)DND.el.classList.remove('dragging');document.body.classList.remove('dnd');q('.kb.over',k=>k.classList.remove('over'));DND.armed=false;DND.on=false;DND.ghost=null;DND.el=null;DND.over=null}
function dndInit(){if(_dndInit)return;_dndInit=true;
 document.addEventListener('pointermove',e=>{if(!DND.armed)return;
  if(!DND.on){if(Math.hypot(e.clientX-DND.sx,e.clientY-DND.sy)<6)return;DND.on=true;const x=PM[DND.code],g=document.createElement('div');g.className='kc ghost '+stOf(DND.code);g.innerHTML='<span class="kt"><small>'+x.c+'</small><b>'+esc(x.n)+'</b></span>';document.body.appendChild(g);DND.ghost=g;DND.el.classList.add('dragging');document.body.classList.add('dnd')}
  DND.ghost.style.left=(e.clientX+10)+'px';DND.ghost.style.top=(e.clientY+6)+'px';
  const t=document.elementFromPoint(e.clientX,e.clientY),k=t&&t.closest?t.closest('.kb'):null;if(k!==DND.over){q('.kb.over',n=>n.classList.remove('over'));if(k)k.classList.add('over');DND.over=k}
  const sc=document.querySelector('.kb-todo .kl');if(sc&&k&&k.contains(sc)){const r=sc.getBoundingClientRect();if(e.clientY<r.top+30)sc.scrollTop-=10;else if(e.clientY>r.bottom-30)sc.scrollTop+=10}});
 document.addEventListener('pointerup',e=>{if(!DND.armed)return;if(DND.on){const col=DND.over&&DND.over.dataset.col;DND.just=true;setTimeout(()=>{DND.just=false},60);const c=DND.code;dndEnd();if(col){setSt(c,col)}render()}else dndEnd()});
 document.addEventListener('pointercancel',()=>{if(DND.armed)dndEnd()});
 document.addEventListener('keydown',e=>{if(e.key=='Escape'&&S.tab=='plano'&&S.sel){S.sel='';save();render()}})}
function bindPlano(){
 if(S.tab!='plano')return;dndInit();
 const rc=$('#rcy');if(rc)rc.onclick=()=>{if(!window._rcy){window._rcy=1;render();clearTimeout(window._rcyT);window._rcyT=setTimeout(()=>{window._rcy=0;if(S.tab=='plano')render()},3500);return}window._rcy=0;S.pst={};S.sel='';save();render()};
 q('[data-pp]',b=>b.onclick=()=>{S.plPer=Math.max(1,Math.min(10,curPer()+ +b.dataset.pp));save();render()});
 q('[data-pl]',b=>b.onclick=()=>{if(DND.just)return;S.sel=S.sel==b.dataset.pl&&!b.closest('.pl-right')?'':b.dataset.pl;save();render()});
 q('[data-kc]',k=>k.addEventListener('click',e=>{if(DND.just||e.target.closest('[data-mv]'))return;S.sel=S.sel==k.dataset.code?'':k.dataset.code;save();render()}));
 const sf=$('#semfix');if(sf)sf.onclick=openSemFix;const sf2=$('#semfix2');if(sf2)sf2.onclick=openSemFix;q('[data-psem]',s=>s.onchange=()=>{if(s.value)S.psem[s.dataset.psem]=s.value;else delete S.psem[s.dataset.psem];save();render()});q('[data-ovpl]',b=>b.onclick=()=>{S.sel=b.dataset.ovpl;save();render()});
 q('[data-mv]',b=>b.onclick=e=>{e.stopPropagation();const c=b.dataset.mv;setSt(c,stOf(c)=='done'?'todo':'done');render()});
 q('[data-st]',b=>b.onclick=()=>{setSt(S.sel,b.dataset.st);render()});
 q('[data-drag],[data-kc]',el=>el.addEventListener('pointerdown',e=>{if(viewSem())return;if(e.button>0||e.target.closest('[data-mv]'))return;if(e.pointerType!='mouse'&&!e.target.closest('[data-grip]'))return;DND.armed=true;DND.on=false;DND.code=el.dataset.code;DND.el=el;DND.sx=e.clientX;DND.sy=e.clientY}));
 const cl=$('#plclose');if(cl)cl.onclick=()=>{S.sel='';save();render()};
 const pb=$('#plbd');if(pb)pb.onclick=()=>{S.plBd=!boardOpen();save();render()};
 const ph=$('#plhide');if(ph)ph.onclick=()=>{S.plHide=!S.plHide;save();render()};
 $('#plmap').onclick=()=>{S.plMap=S.plMap===false;save();render()};$('#plgr').onclick=()=>openGrade('plano');
 const pc=$('#plcur');if(pc)pc.onchange=()=>{S.me=S.me||{};S.me.curso=pc.value;applyCurso(pc.value);S.sel=null;save();render();if(typeof flash=='function')flash('Plano de estudos agora segue a grade de '+esc(cursoNome())+'.')};
 bindSem();const bi=$('#boaimp');if(bi)bi.onclick=boaPick;const ct=$('#crtop');if(ct)ct.onclick=()=>openCreditos();const cb=$('#crbtn');if(cb)cb.onclick=()=>openCreditos();const ep=$('#erpick');if(ep)ep.onclick=()=>openCreditos('er');
 if($('#zm'))$('#zm').onclick=()=>{S.plz=Math.max(.8,+((S.plz||1)-.1).toFixed(1));save();render()};
 if($('#zp'))$('#zp').onclick=()=>{S.plz=Math.min(1.5,+((S.plz||1)+.1).toFixed(1));save();render()};
}
document.addEventListener('click',e=>{document.querySelectorAll('.lgpop[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});

/* legenda: situação quando nada está selecionado; relações quando há uma disciplina selecionada */
function lgHTML(sel){return sel?'<div class="lg"><b class="lgtt">Em relação a '+esc(PM[sel].n)+'</b><span class="lg-up">◀ pré-requisito (ela exige)</span><span class="lg-dn">libera ▶ (ela abre)</span><span class="lg-co">co-requisito (cursar junto)</span><span class="lg-dim">sem relação</span></div>'
 :'<div class="lg"><b class="lgtt">Situação</b><span class="lg-done">✓ concluída</span><span class="lg-doing">● cursando</span><span class="lg-av">pode cursar agora</span><span class="lg-lock">pendente, faltam pré-requisitos</span><small class="mut">Toque numa disciplina para ver o que ela exige e libera.</small></div>'}
