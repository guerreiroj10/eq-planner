/* Aba Presença: presença presumida de 100%; o aluno registra só as faltas e a frequência vai diminuindo.
   Regimento da EQ, art. 54, § 1º: frequência mínima de 75% das aulas ministradas → limite recomendado de 25% de faltas.
   O aluno pode ajustar o limite (ex.: o professor conta por tempos), mas o valor recomendado fica sempre visível. */
const PR_FREQ=.75,PR_SEM=15;
const presRec=c=>Math.floor((+c.prev||0)*(1-PR_FREQ));
function pres(c){const rec=presRec(c),cus=c.lim!=null&&c.lim!==''?+c.lim:null,lim=cus!=null?cus:rec;return{lim,rec,cus,off:!!c.pOff,rest:c.pOff?Infinity:lim-(c.falt||0),used:lim?(c.falt||0)/lim:(c.falt?1:0)}}
const prDay=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const prBr=d=>d?d.slice(8,10)+'/'+d.slice(5,7):'';
/* faltas com data; faltas antigas (só contador) aparecem sem data */
function prFal(c){const L=(c.plog||[]).filter(x=>x.f).map(x=>({d:x.d||''})),n=c.falt||0;while(L.length<n)L.unshift({d:''});return L.slice(L.length-n).sort((a,b)=>(a.d||'')<(b.d||'')?-1:1)}
function prSetF(c,L){c.plog=L.sort((a,b)=>(a.d||'')<(b.d||'')?-1:1).map(x=>({d:x.d,f:1}));c.falt=L.length}
/* frequência presumida: começa em 100% e cai a cada falta, sobre as aulas previstas */
const prFreq=c=>{const n=+c.prev||0;return n?Math.max(0,Math.round((n-(c.falt||0))/n*100)):null};
const prSug=c=>(c.sl||[]).length?(c.sl||[]).length*PR_SEM:0;
function prNext(c){const sl=c.sl||[];if(!sl.length)return '';const now=new Date(),dw=now.getDay(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
 let best=null;sl.forEach(s=>{let dd=(s.d-dw+7)%7;if(dd==0&&s.e<=hm)dd=7;const k=dd*1440+(+s.s.slice(0,2))*60+(+s.s.slice(3));if(!best||k<best[0])best=[k,dd,s]});
 return best[1]==0?'hoje, '+best[2].s:best[1]==1?'amanhã, '+best[2].s:DIAS[best[2].d]+', '+best[2].s}
function prTone(c){const p=pres(c);return p.off?'off':(p.rest<=1&&(c.falt||0)>0)||p.rest<0?'bad':p.used>=.5?'warn':'ok'}
function prRingSvg(v,tone,mark,big){const R=40,C=2*Math.PI*R;
 return '<svg class="pr-ring'+(big?' big':'')+'" data-tone="'+tone+'" viewBox="0 0 100 100" role="img" aria-label="Frequência '+v+'%"><circle class="bg" cx="50" cy="50" r="'+R+'"/><circle class="fg" cx="50" cy="50" r="'+R+'" stroke-dasharray="'+(C*v/100).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 50 50)"/>'+
  (mark?'<line class="rk" x1="50" y1="5" x2="50" y2="15" transform="rotate('+(PR_FREQ*360)+' 50 50)"><title>mínimo de 75%</title></line>':'')+
  '<text x="50" y="53" text-anchor="middle" class="n" style="font-size:'+(v==100?19:21)+'px">'+v+'%</text><text x="50" y="67" text-anchor="middle" class="s">frequência</text></svg>'}
function prCard(c){const p=pres(c),F=prFal(c),f=F.length,t=prTone(c),fr=prFreq(c),prev=+c.prev||0,today=prDay(),hoje=F.some(x=>x.d==today),
  sg=prSug(c),open=(S.prOpen||{})[c.id],off=p.off,pc=Math.round(p.used*100),rs=Math.max(0,p.rest);
 const al=off?'':p.rest<0?['bad','⛔ Limite ultrapassado: '+f+' faltas para '+p.lim+' permitidas. Pelo Regimento, abaixo de 75% de frequência a reprovação é por falta.']:p.rest==0&&f?['bad','⛔ Limite atingido: a próxima falta passa dos 25%.']:p.rest==1&&f?['bad','🚨 Só resta 1 falta permitida.']:p.used>=.5?['warn','⚠ Você já usou '+pc+'% das faltas permitidas ('+f+' de '+p.lim+'). Segure as próximas!']:'';
 const motiv=off?(fr>=95?'Contador desligado: o professor não cobra presença. Você segue com '+fr+'% de frequência, ótimo ritmo; quem assiste às aulas costuma ir melhor nas provas.':fr>=75?'Contador desligado, sem risco de reprovação por falta. Sua frequência está em '+fr+'%: as aulas ainda são o melhor resumo do que cai na prova.':'Contador desligado, mas sua frequência caiu para '+fr+'%. Mesmo sem chamada, é na aula que o conteúdo da prova aparece primeiro.')
  :!f?'Nenhuma falta até aqui: presença de 100%. Continue assim!':'';
 /* orçamento de faltas: um quadradinho por falta permitida */
 const fb=(x,i,ov)=>'<button class="fa'+(ov?' over':'')+'" data-prd="'+c.id+'|'+i+'" title="Falta'+(x.d?' em '+prBr(x.d):' sem data')+'. Clique para remover." aria-label="Remover falta'+(x.d?' de '+prBr(x.d):'')+'">'+(x.d?prBr(x.d):'✗')+'</button>';
 const slots=off?F.map((x,i)=>fb(x,i)).join(''):Array.from({length:Math.max(p.lim,f)},(_,i)=>F[i]?fb(F[i],i,i>=p.lim):'<i title="Falta ainda permitida"></i>').join('');
 return '<article class="card pr-card" data-tone="'+t+'"><div class="pr-top"><small>'+esc(c.c||'')+(c.p?' · Prof. '+esc(c.p):'')+'</small>'+
   '<button class="pr-sw" role="switch" aria-checked="'+!off+'" data-prof="'+c.id+'" title="'+(off?'Ligar o contador de faltas':'Desligar o contador (professor não cobra presença)')+'"><span>Contador</span><i></i><b>'+(off?'Off':'On')+'</b></button></div>'+
  '<header class="pr-h"><div><h3>'+esc(c.n)+'</h3>'+(prNext(c)?'<span class="pr-nx">Próxima aula: '+prNext(c)+'</span>':'')+
   '<div class="pr-big">'+(off?'<b>'+f+'</b> falta'+(f==1?'':'s')+' registrada'+(f==1?'':'s'):'<b>'+rs+'</b> falta'+(rs==1?'':'s')+' restante'+(rs==1?'':'s')+' <span>de '+p.lim+' permitidas</span>')+'</div></div>'+prRingSvg(fr==null?100:fr,t,!off)+'</header>'+
  (al?'<p class="pr-al" data-tone="'+al[0]+'">'+al[1]+'</p>':'')+
  '<div class="pr-bud"><span class="pr-bl">'+(off?'Faltas registradas':'Faltas permitidas · '+f+' usada'+(f==1?'':'s'))+'</span><div class="pr-slots">'+(slots||'<span class="mut">nenhuma</span>')+'</div></div>'+
  (motiv?'<p class="pr-mo">💡 '+motiv+'</p>':'')+
  '<div class="pr-act">'+(hoje?'<span class="pr-ok bad">✗ Falta registrada hoje</span>':'')+
   '<button class="b pr-fb" data-pra="'+c.id+'|f">✗ Faltei'+(hoje?' de novo':' hoje')+'</button><button class="b o" data-pra="'+c.id+'|u"'+(f?'':' disabled')+'>↶ Desfazer falta</button>'+
   '<button class="b o pr-cfg" data-pro="'+c.id+'" aria-expanded="'+!!open+'">⚙ Ajustar</button></div>'+
  (open?'<div class="pr-set"><label class="pr-sll" for="prdt-'+c.id+'">Falta em outro dia</label><span class="pr-od"><input type="date" id="prdt-'+c.id+'" max="'+today+'" value="'+today+'"><button class="b o sm" data-prod="'+c.id+'">Registrar falta</button></span>'+
   '<label class="pr-sll" for="prsl-'+c.id+'">Aulas previstas no semestre: <output id="pro-'+c.id+'">'+prev+'</output> aulas</label>'+
    '<div class="pr-sl"><span>'+Math.max(1,f)+'</span><input type="range" id="prsl-'+c.id+'" data-prsl="'+c.id+'" min="'+Math.max(1,f)+'" max="'+Math.max(120,prev,f)+'" step="1" value="'+prev+'" style="--p:'+((prev-Math.max(1,f))/Math.max(1,Math.max(120,prev,f)-Math.max(1,f))*100)+'%"><span>'+Math.max(120,prev,f)+'</span></div>'+
    '<span class="pr-rec" id="prsr-'+c.id+'">'+(off?'':'Pela regra da EQ: até <b>'+p.rec+'</b> faltas (25% de '+prev+' aulas)')+'</span>'+
    (sg&&sg!=prev?'<button class="lk" data-prg="'+c.id+'">Usar '+sg+' pelo horário ('+(c.sl||[]).length+'×/semana × '+PR_SEM+' semanas)</button>':'')+
   (off?'':'<label>Faltas permitidas<span class="pr-step"><button data-prs="'+c.id+'|lim|-1" aria-label="Menos uma falta">−</button><input inputmode="numeric" data-prv="'+c.id+'|lim" value="'+p.lim+'"><button data-prs="'+c.id+'|lim|1" aria-label="Mais uma falta">+</button></span>'+
    '<span class="pr-rec">Recomendado pela regra da EQ: <b>'+p.rec+'</b> (25% de '+prev+' aulas)'+(p.cus!=null&&p.cus!=p.rec?' · <button class="lk" data-prr="'+c.id+'">usar recomendado</button>':'')+'</span>'+
    (p.cus!=null&&p.cus>p.rec?'<span class="pr-w bad">Acima do limite do Regimento (frequência mínima de 75%). Use só se o professor contar de outro jeito, por tempos por exemplo.</span>':p.cus!=null&&p.cus<p.rec?'<span class="pr-w ok">Limite pessoal mais rígido que o do Regimento: boa margem de segurança.</span>':'')+'</label>')+
   '<p class="mut pr-tip">A presença é contada automaticamente: registre só as faltas, do mesmo jeito que o professor faz a chamada (por aula ou por tempo). Clique numa falta para removê-la.</p></div>':'')+'</article>'}
/* painel geral do período */
function prWeek(d){const x=new Date(d+'T12:00:00'),k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return prDay(x)}
function prDash(){const C=S.courses||[],tp=C.reduce((a,c)=>a+(+c.prev||0),0),tf=C.reduce((a,c)=>a+(c.falt||0),0),fr=tp?Math.max(0,Math.round((tp-tf)/tp*100)):null,
  D=C.flatMap(c=>prFal(c).filter(x=>x.d).map(x=>x.d)).sort(),last=D[D.length-1],today=prDay(),
  dias=last?Math.round((new Date(today+'T12:00:00')-new Date(last+'T12:00:00'))/864e5):null;
 const wk=prWeek(today),W=[];for(let i=7;i>=0;i--){const x=new Date(wk+'T12:00:00');x.setDate(x.getDate()-7*i);W.push(prDay(x))}
 const per=W.map(w=>[w,D.filter(d=>prWeek(d)==w).length]),mx=Math.max(3,...per.map(x=>x[1])),cw=per[per.length-1][1],limpas=per.filter(x=>!x[1]).length;
 const on=C.filter(c=>!c.pOff),risk=[...on].sort((a,b)=>pres(a).rest-pres(b).rest)[0],emAl=on.filter(c=>prTone(c)!='ok').length,zero=C.filter(c=>!(c.falt||0)).length;
 const B=[];if(!tf&&C.length)B.push(['🏆','100% de presença','nenhuma falta no período']);if(fr!=null&&fr>=90&&tf)B.push(['🏅','Assíduo','90% ou mais de frequência']);
 if(dias!=null&&dias>=14)B.push(['🔥',dias+' dias sem faltar','desde a última falta']);if(!cw)B.push(['⭐','Semana perfeita','nenhuma falta nesta semana']);if(on.length&&!emAl)B.push(['🛡','Tudo sob controle','nenhuma disciplina com metade das faltas usadas']);
 const msg=fr==null?'Cadastre suas disciplinas para acompanhar a frequência.':fr>=100?'Presença perfeita até aqui! Cada aula assistida soma nas provas.':fr>=90?'Excelente! Você está entre os mais assíduos, mantenha esse ritmo.':fr>=80?'Bom ritmo. Segure as faltas para voltar aos 90%.':fr>=75?'Atenção: você está perto do mínimo de 75%. Cada aula agora faz diferença.':'Sua frequência geral está abaixo de 75%. Priorize as disciplinas em alerta abaixo.';
 const v=fr==null?100:fr,tone=fr==null?'off':fr>=80?'ok':fr>=75?'warn':'bad';
 return '<section class="pr-dash"><div class="pr-dr">'+prRingSvg(v,tone,true,true)+
   '<div class="pr-dm"><b>Seu período em presença</b><p>'+msg+'</p>'+(B.length?'<div class="pr-bd">'+B.map(b=>'<span title="'+b[2]+'">'+b[0]+' '+b[1]+'</span>').join('')+'</div>':'')+'</div></div>'+
  '<div class="pr-dk"><div><b>'+tf+'</b><span>falta'+(tf==1?'':'s')+' no período</span></div>'+
   '<div><b>🔥 '+(dias==null?(tf?'—':'100%'):dias)+'</b><span>'+(dias==null?(tf?'faltas antigas, sem data':'de presença até agora'):'dia'+(dias==1?'':'s')+' sem faltar')+'</span></div>'+
   '<div><b>'+zero+'<small>/'+C.length+'</small></b><span>disciplinas sem nenhuma falta</span></div>'+
   '<div data-tone="'+(risk?prTone(risk):'')+'"><b>'+(risk?Math.max(0,pres(risk).rest):'—')+'</b><span>'+(risk?(Math.max(0,pres(risk).rest)==1?'falta restante':'faltas restantes')+' em '+esc(risk.n)+' (a mais apertada)':'nenhum contador ligado')+'</span></div></div>'+
  '<div class="pr-wk"><span class="pr-wl">Faltas nas últimas 8 semanas · '+limpas+' semana'+(limpas==1?'':'s')+' sem faltar</span><div class="pr-wb">'+per.map(([w,n],i)=>'<div title="Semana de '+prBr(w)+': '+(n?n+' falta(s)':'sem faltas')+'">'+(n?'<i class="f" style="height:'+(n/mx*100)+'%"></i>':'<i class="ok">✓</i>')+'<small>'+(i==7?'esta':prBr(w))+'</small></div>').join('')+'</div></div></section>'}
function vPres(){const C=S.courses||[],dw=new Date().getDay(),today=prDay(),hj=C.filter(c=>(c.sl||[]).some(s=>s.d==dw));
 return '<h2>Presença</h2><p class="mut">Sua presença começa em 100% e é contada automaticamente: registre só as faltas. Pelo Regimento da EQ (art. 54, § 1º), a frequência mínima é de 75% das aulas, ou seja, até 25% de faltas. O limite pode ser ajustado em ⚙ Ajustar, e o contador pode ser desligado quando o professor não cobra presença.</p>'+
  (C.length?prDash()+(hj.length?'<section class="pr-today"><b>Aulas de hoje</b>'+hj.map(c=>{const x=prFal(c).some(f=>f.d==today),s=(c.sl||[]).find(s=>s.d==dw);
     return '<div class="pr-tr"><span><b>'+esc(c.n)+'</b> <small>'+s.s+'–'+s.e+(c.r?' · '+esc(c.r):'')+'</small></span>'+(x?'<span class="bad">✗ falta registrada <button class="lk" data-pra="'+c.id+'|u">desfazer</button></span>':'<span><span class="ok">✓ presença contada</span> <button class="b sm pr-fb" data-pra="'+c.id+'|f">✗ Faltei</button></span>')+'</div>'}).join('')+'</section>':'')+
   '<div class="pr-grid">'+C.map(prCard).join('')+'</div>':'<div class="empty">Cadastre disciplinas na aba Aulas ou escolha as que está cursando no Plano de estudos.</div>')}
function bindPres(){if(S.tab!='pres')return;const F=id=>(typeof nAll=='function'?nAll():S.courses).find(x=>x.id==id);
 const addF=(c,d)=>{const L=prFal(c);L.push({d});prSetF(c,L);
  if(!c.pOff&&typeof flash=='function'){const p=pres(c);flash(p.rest<0?'⚠ '+esc(c.n)+': você passou do limite de faltas.':p.rest==0?'⚠ '+esc(c.n)+': limite de faltas atingido.':p.rest==1?'⚠ '+esc(c.n)+': resta 1 falta.':p.used>=.5?'⚠ '+esc(c.n)+': você já usou '+Math.round(p.used*100)+'% das faltas permitidas.':'Falta registrada em '+esc(c.n)+'. Frequência: '+prFreq(c)+'%.')}};
 q('[data-pra]',b=>b.onclick=()=>{const[i,k]=b.dataset.pra.split('|'),c=F(i);if(k=='f')addF(c,prDay());else{const L=prFal(c);if(!L.length)return;const td=L.map(x=>x.d).lastIndexOf(prDay());L.splice(td>=0?td:L.length-1,1);prSetF(c,L)}save();render()});
 q('[data-prd]',b=>b.onclick=()=>{const[i,j]=b.dataset.prd.split('|'),c=F(i),L=prFal(c),x=L[+j];if(!confirm('Remover a falta'+(x&&x.d?' de '+prBr(x.d):'')+'?'))return;L.splice(+j,1);prSetF(c,L);save();render()});
 q('[data-prod]',b=>b.onclick=()=>{const c=F(b.dataset.prod),v=($('#prdt-'+c.id)||{}).value;if(!v)return;addF(c,v);save();render()});
 q('[data-pro]',b=>b.onclick=()=>{S.prOpen=S.prOpen||{};S.prOpen[b.dataset.pro]=!S.prOpen[b.dataset.pro];save();render()});
 const setv=(c,k,v)=>{v=Math.max(0,Math.round(v));if(isNaN(v))return;if(k=='prev'){c.prev=Math.max(1,v)}else{c.lim=v==presRec(c)?null:v}};
 q('[data-prs]',b=>b.onclick=()=>{const[i,k,dl]=b.dataset.prs.split('|'),c=F(i);setv(c,k,(k=='lim'?pres(c).lim:+c.prev||0)+(+dl));save();render()});
 q('[data-prv]',n=>n.onchange=()=>{const[i,k]=n.dataset.prv.split('|');setv(F(i),k,+n.value);save();render()});
 q('[data-prof]',b=>b.onclick=()=>{const c=F(b.dataset.prof);c.pOff=!c.pOff;if(typeof flash=='function')flash(c.pOff?'Contador de faltas desligado em '+esc(c.n)+'. A frequência continua aparecendo.':'Contador de faltas ligado em '+esc(c.n)+'.');save();render()});
 q('[data-prsl]',r=>{const c=F(r.dataset.prsl),o=$('#pro-'+c.id),t=$('#prsr-'+c.id),mn=+r.min,mx=+r.max;
  r.oninput=()=>{const v=+r.value;o.textContent=v;r.style.setProperty('--p',((v-mn)/Math.max(1,mx-mn)*100)+'%');if(t&&!c.pOff)t.innerHTML='Pela regra da EQ: até <b>'+Math.floor(v*(1-PR_FREQ))+'</b> faltas (25% de '+v+' aulas)'};
  r.onchange=()=>{c.prev=Math.max(1,+r.value);save();render();const n=document.querySelector('[data-prsl="'+c.id+'"]');if(n)n.focus()}});
 q('[data-prr]',b=>b.onclick=()=>{F(b.dataset.prr).lim=null;save();render()});
 q('[data-prg]',b=>b.onclick=()=>{const c=F(b.dataset.prg);c.prev=prSug(c);save();render()})}
