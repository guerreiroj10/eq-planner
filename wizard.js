/* Apresentação inicial do Claudinei e seletor visual de disciplinas na grade (vários períodos) */
const SEMRX=/^(19|20)\d{2}\.[12]$/;
const semIdx=s=>{const a=String(s).split('.');return(+a[0])*2+(+a[1]-1)};
const semNext=s=>{const a=s.split('.');return a[1]=='1'?a[0]+'.2':(+a[0]+1)+'.1'};
const semNow=()=>{const d=new Date();return d.getFullYear()+'.'+(d.getMonth()<7?1:2)};
const dcode=c=>/^(PROJ|ER2|CDR001)$/.test(c)?'sem código':c;
/* ---------- seletor de disciplinas na grade ---------- */
function gradeHTML(G){const cnt={doing:0,done:0},cr={doing:0,done:0};Object.entries(G.sel).forEach(([c,v])=>{if(PM[c]&&cnt[v]!==undefined){cnt[v]++;cr[v]+=PM[c].cr}});
 const miss=c=>PM[c].pre.filter(p=>G.sel[p]!='done').concat(G.sel[c]=='doing'?PM[c].co.filter(p=>!G.sel[p]):[]);
 const warn=Object.keys(G.sel).filter(c=>G.sel[c]=='doing'&&PM[c]&&miss(c).length);
 let cols='';for(let p=1;p<=NPER;p++)cols+='<div class="gp-col"><div class="gp-h">'+p+'º<button type="button" class="gp-all" data-gpp="'+p+'" title="Aplicar a todo o '+p+'º período" aria-label="Aplicar o modo atual a todo o '+p+'º período">todo</button></div>'+PL.filter(x=>x.p==p).map(x=>{const v=G.sel[x.c]||'',m=v=='doing'&&miss(x.c);
  return '<button type="button" class="gp-b'+(v?' '+v:'')+(m&&m.length?' warn':'')+'" data-gpc="'+x.c+'" aria-pressed="'+!!v+'" title="'+esc(x.n+(m&&m.length?' · falta: '+m.map(c=>PM[c]?PM[c].n:c).join(', '):''))+'"><small>'+dcode(x.c)+' · '+x.cr+' cr</small><b>'+esc(x.n)+'</b>'+(v=='done'?'<i>✓</i>':v=='doing'?'<i>●</i>':'')+'</button>'}).join('')+'</div>';
 return '<div class="gp-tools"><div class="seg gp-seg" role="group" aria-label="O que marcar"><button type="button" class="'+(G.mode=='doing'?'on':'')+'" data-gpm="doing">● Vou cursar'+(G.sem?' em '+esc(G.sem):'')+'</button><button type="button" class="'+(G.mode=='done'?'on':'')+'" data-gpm="done">✓ Já concluí</button><button type="button" class="'+(G.mode==''?'on':'')+'" data-gpm="">Desmarcar</button></div>'+
  '<div class="gp-sum"><span class="gp-k doing">● '+cnt.doing+' cursando · '+cr.doing+' cr</span><span class="gp-k done">✓ '+cnt.done+' concluídas · '+cr.done+' cr</span></div></div>'+
  (warn.length?'<p class="gp-warn">⚠ '+warn.length+' disciplina(s) marcada(s) para cursar sem os pré ou co-requisitos concluídos: '+warn.map(c=>esc(PM[c].n)).join(', ')+'. Confira com a coordenação se a inscrição é permitida.</p>':'')+
  '<div class="gp-grid" style="grid-template-columns:repeat('+NPER+',minmax(108px,1fr))">'+cols+'</div><p class="mut gp-tip">Toque nas disciplinas para marcar. Use "todo" no topo de cada coluna para marcar o período inteiro. Dá para misturar disciplinas de períodos diferentes.</p>'}
function gradeBind(root,G,repaint){root.querySelectorAll('[data-gpm]').forEach(b=>b.onclick=()=>{G.mode=b.dataset.gpm;repaint()});
 root.querySelectorAll('[data-gpc]').forEach(b=>b.onclick=()=>{const c=b.dataset.gpc;if(!G.mode||G.sel[c]==G.mode)delete G.sel[c];else G.sel[c]=G.mode;repaint()});
 root.querySelectorAll('[data-gpp]').forEach(b=>b.onclick=()=>{const p=+b.dataset.gpp,l=PL.filter(x=>x.p==p),all=l.every(x=>(G.sel[x.c]||'')==G.mode);l.forEach(x=>{if(!G.mode||all)delete G.sel[x.c];else G.sel[x.c]=G.mode});repaint()})}
function gradeApply(G){const sem=G.sem||(S.me&&S.me.sem)||'';
 Object.keys(PM).forEach(c=>{const v=G.sel[c];if(v)S.pst[c]=v;else if(S.pst[c])delete S.pst[c]});
 S.psem=S.psem||{};/* concluídas marcadas aqui são de semestres anteriores: o semestre exato é informado no Plano */
 const doing=Object.keys(G.sel).filter(c=>G.sel[c]=='doing'&&PM[c]);
 /* disciplinas da grade que não estão mais marcadas como "cursando" saem do semestre atual;
    as que têm notas, faltas ou sala vão para o histórico em vez de serem apagadas */
 S.arch=S.arch||[];S.courses=S.courses.filter(c=>{if(!PM[c.c]||doing.includes(c.c))return true;
  if(c.av.length||c.falt||c.dadas||c.r||c.p||c.sl.length)S.arch.push(Object.assign({},c,{sem:c.sem||'sem registro',arch:Date.now()}));return false});
 if(SEMOK.test(sem))S.courses=S.courses.map(c=>{if(!doing.includes(c.c)||!SEMOK.test(c.sem||'')||c.sem>=sem)return c;if(c.av.length||c.falt||(c.plog||[]).length)S.arch.push(Object.assign({},c,{arch:Date.now()}));return Object.assign({},c,{id:uid()+Math.floor(Math.random()*1e4),sem,av:[],falt:0,dadas:0,plog:[],ex:'',nobs:''})});
 doing.forEach(c=>{const d=PM[c];if(!S.courses.some(x=>x.c==c))S.courses.push({id:uid()+Math.floor(Math.random()*1e4),n:d.n,c:d.c,p:'',r:'',sl:[],prev:d.cr>=4?60:30,dadas:0,falt:0,av:[],sem})});
 if(sem){S.hist[sem]=Object.assign({},S.hist[sem],{codes:doing,at:Date.now()})}
 return doing.length}
function openGrade(from){const d=$('#cld'),G={mode:'doing',sel:Object.assign({},S.pst),sem:S.me&&S.me.sem};
 const paint=()=>{d.innerHTML='<form method="dialog" class="wz wz-big"><div class="row"><b>Minhas disciplinas na grade</b><button class="x" value="x" aria-label="Fechar">✕</button></div>'+gradeHTML(G)+'<div class="sub" style="margin-top:10px"><button type="button" class="b g" id="gpok">Salvar</button></div></form>';
  gradeBind(d,G,paint);$('#gpok').onclick=()=>{const n=gradeApply(G);save();d.close();render();if(from=='aulas'&&S.courses.some(c=>!c.sl.length))setTimeout(openSched,250)}};
 paint();d.showModal()}
/* ---------- apresentação inicial ---------- */
function openWizard(){const d=$('#cld'),me=S.me||{},a0=me.atv||{};
 const W={curso:me.curso||cursoK(),sem:me.sem||'',ing:me.ing||'',per:me.per||'',obj:me.obj||OBJ[0],areas:new Set(me.areas||[]),atv:{est:Object.assign({on:false,n:'',h:20},a0.est),ic:Object.assign({on:false,n:'',h:12},a0.ic),ext:Object.assign({on:false,n:'',h:4},a0.ext)},G:{mode:'doing',sel:Object.assign({},S.pst),sem:''},err:''};
 const steps=['curso','sem','perfil','atv','imp','grade','fim'];let i=0;W.imp=W.imp||{};
 const estPer=()=>SEMRX.test(W.sem)&&SEMRX.test(W.ing)&&semIdx(W.sem)>=semIdx(W.ing)?Math.min(15,semIdx(W.sem)-semIdx(W.ing)+1):'';
 function body(){const s=steps[i];
  if(s=='curso')return '<p class="wz-q">Oi! Eu sou o Claudinei e vou montar o EQ Planner do seu jeito. Primeiro, <b>qual é o seu curso?</b></p><div class="wz-cur">'+
   Object.entries(CURSOS).map(([k,c])=>'<button type="button" class="chip2'+(W.curso==k?' on':'')+'" data-wc="'+k+'" aria-pressed="'+(W.curso==k)+'">'+esc(c.n)+'</button>').join('')+'</div>'+
   '<p class="mut">A grade do curso vira o molde do seu plano de estudos. Na Química Industrial, a grade até 2024/2 vale para quem entrou antes da mudança curricular; na dúvida, confira no SIGA.</p>';
  if(s=='sem')return '<p class="wz-q"><b>Qual semestre você está cursando agora?</b></p>'+
   '<div class="wz-g2"><div><label for="w-sem">Semestre atual</label><input id="w-sem" inputmode="decimal" placeholder="ex.: '+semNow()+'" value="'+esc(W.sem)+'" autocomplete="off"></div><div><label for="w-ing">Semestre em que você entrou na EQ</label><input id="w-ing" inputmode="decimal" placeholder="ex.: 2023.1" value="'+esc(W.ing)+'" autocomplete="off"></div></div>'+
   '<p class="mut" id="w-est">'+(estPer()?'Pelas datas, você está no '+estPer()+'º semestre do curso.':'Use o formato ano.semestre, como 2026.1. Vamos usar isso para guardar seu histórico ao longo dos anos.')+'</p>';
  if(s=='perfil')return '<p class="wz-q"><b>Qual é o seu objetivo acadêmico?</b></p><div class="chips2 row2">'+OBJ.map(o=>'<button type="button" class="chip2'+(W.obj==o?' on':'')+'" data-wo="'+esc(o)+'">'+esc(o)+'</button>').join('')+'</div>'+
   '<p class="wz-q" style="margin-top:16px"><b>Quais áreas despertam seu interesse?</b> Escolha quantas quiser.</p><div class="chips2 row2">'+Object.keys(AREAS).map(a=>'<button type="button" class="chip2'+(W.areas.has(a)?' on':'')+'" data-wa="'+esc(a)+'">'+esc(a)+'</button>').join('')+'</div>';
  if(s=='atv')return '<p class="wz-q"><b>Além das aulas, você faz alguma destas atividades em '+esc(W.sem)+'?</b> Elas entram no seu calendário semanal.</p>'+
   Object.entries(ATVK).map(([k,v])=>{const a=W.atv[k];return '<div class="wz-atv'+(a.on?' on':'')+'"><label class="ck2"><input type="checkbox" data-wk="'+k+'"'+(a.on?' checked':'')+'><span><b>'+v[0]+'</b></span></label>'+(a.on?'<div class="wz-g2"><div><label>Nome ou local</label><input data-wn="'+k+'" placeholder="'+(k=='est'?'ex.: Estágio na Empresa X':k=='ic'?'ex.: IC no Laboratório Y':'ex.: Projeto de extensão Z')+'" value="'+esc(a.n)+'"></div><div><label>Horas por semana</label><input data-wh="'+k+'" type="number" min="1" max="40" value="'+esc(a.h)+'"></div></div>':'')+'</div>'}).join('');
  if(s=='imp'){const I=W.imp,R=I.boa,B=I.bol;
   const nB=R?Object.values(R.ob).filter(v=>v=='done').length:0,nC=R?Object.values(R.ob).filter(v=>v=='doing').length:0;
   const bk=B?Object.keys(B.sems).filter(k=>SEMOK.test(k)).sort():[],ac=B?[...bk].reverse().map(k=>B.sems[k].acum).find(v=>v!=null):null;
   return '<p class="wz-q"><b>Tem o seu BOA ou o Boletim em PDF?</b> Com eles eu marco a grade por você: o que já concluiu, o que está cursando e em que semestre fez cada disciplina.</p>'+
    '<div class="wz-imp"><button type="button" class="b '+(R||B?'o':'g')+'" id="w-imp"'+(I.busy?' disabled':'')+'>'+(I.busy?'Lendo…':R||B?'Trocar ou adicionar PDF':'Escolher PDFs')+'</button><span class="mut">Baixe no SIGA o <b>BOA</b> (Boletim de Orientação Acadêmica) e o <b>Boletim</b>. Pode escolher os dois de uma vez.</span></div>'+
    (R||B?'<ul class="wz-res">'+(R?'<li>✓ <b>BOA:</b> '+nB+' disciplina'+(nB==1?'':'s')+' concluída'+(nB==1?'':'s')+(nC?', '+nC+' cursando':'')+(R.opt.length||R.nexp.length?', '+(R.opt.length+R.nexp.length)+' optativa(s)':'')+'</li>':'')+
     (B?'<li>✓ <b>Boletim:</b> '+bk.length+' semestre'+(bk.length==1?'':'s')+(bk.length?' ('+bk[0]+' a '+bk[bk.length-1]+')':'')+(ac!=null?' · CR acumulado '+fmt(ac):'')+'</li>':'')+'</ul>'+
     '<p class="mut">Na próxima etapa a grade já vem marcada: confira e ajuste o que precisar.'+(B&&!R?' Só com o boletim eu marco as concluídas; as que você cursa agora, marque com "Vou cursar".':'')+(R&&!B?' Com o boletim eu também saberia o semestre e a nota de cada disciplina.':'')+'</p>':'')+
    (I.bad&&I.bad.length?'<p class="gp-warn">Não reconheci: '+I.bad.map(esc).join(', ')+'. Use os PDFs baixados no SIGA.</p>':'')+
    '<p class="mut">Os PDFs são lidos aqui no seu navegador e nada é enviado. Ficam as disciplinas, os semestres, as notas finais e o CR; nome, matrícula, CPF e filiação são descartados. Sem os PDFs agora? Continue e importe depois no Plano de estudos.</p>'}
  if(s=='grade')return '<p class="wz-q"><b>Marque suas disciplinas na grade.</b> Escolha "Vou cursar" para as de '+esc(W.sem)+' e "Já concluí" para as que você já fez, de qualquer período.</p>'+gradeHTML(W.G);
  const doing=Object.keys(W.G.sel).filter(c=>W.G.sel[c]=='doing'),done=Object.keys(W.G.sel).filter(c=>W.G.sel[c]=='done'),atv=Object.entries(W.atv).filter(([k,a])=>a.on);
  return '<p class="wz-q"><b>Tudo pronto!</b> Confira o resumo:</p><ul class="wz-res"><li><b>Curso:</b> '+esc(cursoNome(W.curso))+'</li><li><b>Semestre:</b> '+esc(W.sem)+(W.ing?' · entrou em '+esc(W.ing):'')+(estPer()?' · '+estPer()+'º semestre do curso':'')+'</li><li><b>Objetivo:</b> '+esc(W.obj)+(W.areas.size?' · '+[...W.areas].map(esc).join(', '):'')+'</li>'+
   '<li><b>Cursando:</b> '+doing.length+' disciplina(s), '+doing.reduce((x,c)=>x+(PM[c]||{cr:0}).cr,0)+' créditos</li><li><b>Concluídas:</b> '+done.length+' disciplina(s), '+done.reduce((x,c)=>x+(PM[c]||{cr:0}).cr,0)+' créditos</li>'+
   (atv.length?'<li><b>Atividades:</b> '+atv.map(([k,a])=>esc(a.n||ATVK[k][0])+' ('+(a.h||'?')+' h/sem)').join(', ')+'</li>':'')+'</ul><p class="mut">Ao concluir, abro o calendário semanal para você arrastar cada disciplina'+(atv.length?' e atividade':'')+' para o horário certo.</p>'}
 function paint(){const big=steps[i]=='grade';
  d.innerHTML='<form method="dialog" class="wz'+(big?' wz-big':'')+'"><div class="row" style="justify-content:flex-start;gap:12px"><span class="cav">'+claudAvatar()+'</span><div><b>Claudinei</b><div class="mut" style="font-size:12px">Passo '+(i+1)+' de '+steps.length+'</div></div><button class="x" value="x" aria-label="Fechar" style="margin-left:auto">✕</button></div><div class="wz-p"><i style="width:'+((i+1)/steps.length*100)+'%"></i></div>'+
   body()+'<p class="bad" id="w-err" role="alert">'+esc(W.err)+'</p><div class="sub" style="margin-top:12px">'+(i?'<button type="button" class="b o" id="wb">Voltar</button>':'')+'<button type="button" class="b g" id="wn">'+(i==steps.length-1?'Concluir e montar horário':'Continuar')+'</button></div></form>';
  W.err='';
  const si=$('#w-sem'),ii=$('#w-ing'),upd=()=>{W.sem=si.value.trim().replace(',','.');W.ing=ii.value.trim().replace(',','.');const e=$('#w-est');if(e)e.textContent=estPer()?'Pelas datas, você está no '+estPer()+'º semestre do curso.':'Use o formato ano.semestre, como 2026.1. Vamos usar isso para guardar seu histórico ao longo dos anos.'};
  if(si){si.oninput=upd;ii.oninput=upd;if(!W.sem)si.focus()}
  q('[data-wc]',b=>b.onclick=()=>{W.curso=b.dataset.wc;applyCurso(W.curso);paint()});
  q('[data-wo]',b=>b.onclick=()=>{W.obj=b.dataset.wo;paint()});q('[data-wa]',b=>b.onclick=()=>{const a=b.dataset.wa;W.areas.has(a)?W.areas.delete(a):W.areas.add(a);paint()});
  q('[data-wk]',b=>b.onchange=()=>{W.atv[b.dataset.wk].on=b.checked;paint()});q('[data-wn]',b=>b.oninput=()=>W.atv[b.dataset.wn].n=b.value);q('[data-wh]',b=>b.oninput=()=>W.atv[b.dataset.wh].h=+b.value||'');
  if(steps[i]=='grade'){W.G.sem=W.sem;gradeBind(d,W.G,paint)}
  const wi=$('#w-imp');if(wi)wi.onclick=()=>{const inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.accept='application/pdf,.pdf';
   inp.onchange=async()=>{const fs=[...inp.files];if(!fs.length)return;W.imp.busy=1;W.imp.bad=[];paint();
    try{for(const f of fs){const L=await boaLines(f),R=parseBOA(L);if(R.ok&&Object.keys(R.ob).length>=10){W.imp.boa=R;continue}const B=parseBoletim(L);if(B.ok&&B.disc.length){W.imp.bol=B;continue}W.imp.bad.push(f.name)}
     wzImpFill(W)}catch(e){W.err='Não consegui ler o PDF ('+(e.message||e)+'). Baixe de novo no SIGA e tente outra vez.'}
    W.imp.busy=0;paint()};inp.click()};
  const wb=$('#wb');if(wb)wb.onclick=()=>{i--;paint()};
  $('#wn').onclick=()=>{if(steps[i]=='sem'){if(!SEMRX.test(W.sem)){W.err='Digite o semestre atual no formato ano.semestre, por exemplo '+semNow()+'.';return paint()}if(W.ing&&(!SEMRX.test(W.ing)||semIdx(W.ing)>semIdx(W.sem))){W.err='O semestre de entrada precisa estar no formato 2023.1 e não pode ser depois do semestre atual.';return paint()}}
   if(steps[i]=='grade'&&!Object.values(W.G.sel).includes('doing')){W.err='Marque pelo menos uma disciplina com "Vou cursar", ou volte depois pelo botão "Escolher disciplinas na grade" na aba Aulas.';if(!W.skipOk){W.skipOk=1;return paint()}}
   if(i<steps.length-1){i++;return paint()}finish()}}
 function finish(){const atv={};Object.entries(W.atv).forEach(([k,a])=>{if(a.on)atv[k]={on:true,n:a.n,h:a.h}});
  S.me={curso:W.curso,sem:W.sem,ing:W.ing,per:estPer()||W.per||'',obj:W.obj,areas:[...W.areas],atv};
  if(W.imp&&W.imp.boa){try{boaApply(W.imp.boa,{rmOld:false})}catch(e){console.error(e)}}
 W.G.sem=W.sem;W.G.prevSem=true;gradeApply(W.G);
 if(W.imp&&W.imp.bol){try{bolApply(W.imp.bol,!!W.imp.boa);if(typeof hHistFix=='function')hHistFix()}catch(e){console.error(e)}}
  Object.entries(atv).forEach(([k,a])=>{const ex=S.atv.find(x=>x.k==k);if(ex){ex.n=a.n||ATVK[k][0];ex.h=a.h}else S.atv.push({id:'a'+uid()+k,k,n:a.n||ATVK[k][0],h:a.h,sl:[],sem:W.sem})});
  S.atv=S.atv.filter(x=>!x.k||atv[x.k]||x.sl.length);
  save();d.close();go('aulas');setTimeout(()=>{openSched();const sd=$('#schd');if(sd&&typeof jorStart=='function'&&!(S.jor&&S.jor.started))sd.addEventListener('close',()=>setTimeout(jorStart,250),{once:true})},300)}
 d.onclose=()=>{if(CURSO_ATUAL!=cursoK()){applyCurso(cursoK());if(typeof render=='function')render()}};
 paint();d.showModal()}

/* marca a grade do assistente a partir do BOA (concluídas e cursando) ou, sem ele, das aprovações do boletim */
function wzImpFill(W){const R=W.imp.boa,B=W.imp.bol,sel={};
 if(R){PL.forEach(x=>{if(ERG[x.c])return;const st=R.ob[x.c];if(st=='done'||st=='doing')sel[x.c]=st});
  [1,2,3].forEach(g=>{const x=R.er[g],slot=ERSLOT[g];if(x&&x.st!='todo'&&PM[slot])sel[slot]=x.st})}
 else if(B){B.disc.filter(d=>d.sf=='AP').forEach(d=>{const t=bolTarget(d.c);if(t&&PM[t])sel[t]='done'})}
 if(Object.keys(sel).length)W.G.sel=sel;
 if(B&&B.ing&&!SEMRX.test(W.ing||''))W.ing=B.ing}
