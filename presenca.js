/* Aba Presença: registro visual de faltas por disciplina.
   Regimento da EQ, art. 54, § 1º: frequência mínima de 75% das aulas ministradas → limite recomendado de 25% de faltas.
   O aluno pode ajustar o limite (ex.: o professor conta por tempos), mas o valor recomendado fica sempre visível. */
const PR_FREQ=.75,PR_SEM=15;
const presRec=c=>Math.floor((+c.prev||0)*(1-PR_FREQ));
function pres(c){const rec=presRec(c),cus=c.lim!=null&&c.lim!==''?+c.lim:null,lim=cus!=null?cus:rec;return{lim,rec,cus,off:!!c.pOff,rest:c.pOff?Infinity:lim-(c.falt||0),used:lim?(c.falt||0)/lim:(c.falt?1:0)}}
const prDay=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const prBr=d=>d?d.slice(8,10)+'/'+d.slice(5,7):'';
/* histórico de aulas; registros antigos (só contadores) viram aulas sem data */
function prLog(c){const L=(c.plog||[]).slice(),d=c.dadas||0,f=c.falt||0;if(L.length>=d)return L;
 const nl=d-L.length,nf=Math.max(0,Math.min(nl,f-L.filter(x=>x.f).length)),leg=[];for(let i=0;i<nl;i++)leg.push({d:'',f:i>=nl-nf?1:0});return leg.concat(L)}
function prSet(c,L){c.plog=L;c.dadas=L.length;c.falt=L.filter(x=>x.f).length}
const prSug=c=>(c.sl||[]).length?(c.sl||[]).length*PR_SEM:0;
function prNext(c){const sl=c.sl||[];if(!sl.length)return '';const now=new Date(),dw=now.getDay(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
 let best=null;sl.forEach(s=>{let dd=(s.d-dw+7)%7;if(dd==0&&s.e<=hm)dd=7;const k=dd*1440+(+s.s.slice(0,2))*60+(+s.s.slice(3));if(!best||k<best[0])best=[k,dd,s]});
 return best[1]==0?'hoje, '+best[2].s:best[1]==1?'amanhã, '+best[2].s:DIAS[best[2].d]+', '+best[2].s}
function prTone(c){const p=pres(c);return p.off?'off':p.rest<=1?'bad':p.used>=.5?'warn':'ok'}
const prFreq=c=>c.dadas?Math.round((c.dadas-(c.falt||0))/c.dadas*100):null;
function prRing(c){if(c.pOff){const fr=prFreq(c),R=38,C=2*Math.PI*R;return '<svg class="pr-ring" data-tone="off" viewBox="0 0 100 100" role="img" aria-label="Frequência '+(fr==null?'sem aulas registradas':fr+'%')+'"><circle class="bg" cx="50" cy="50" r="'+R+'"/><circle class="fg" cx="50" cy="50" r="'+R+'" stroke-dasharray="'+(C*(fr||0)/100).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 50 50)"/><text x="50" y="52" text-anchor="middle" class="n" style="font-size:'+(fr==100?17:19)+'px">'+(fr==null?'—':fr+'%')+'</text><text x="50" y="66" text-anchor="middle" class="s">frequência</text></svg>'}
 const p=pres(c),f=c.falt||0,R=38,C=2*Math.PI*R,used=p.lim?Math.min(1,f/p.lim):f?1:0,t=prTone(c);
 const recM=p.cus!=null&&p.cus!=p.rec&&p.cus>0?'<line class="rk" x1="50" y1="6" x2="50" y2="16" transform="rotate('+(Math.min(1,p.rec/p.cus)*360)+' 50 50)"/>':'';
 return '<svg class="pr-ring" data-tone="'+t+'" viewBox="0 0 100 100" role="img" aria-label="'+f+' de '+p.lim+' faltas permitidas usadas"><circle class="bg" cx="50" cy="50" r="'+R+'"/><circle class="fg" cx="50" cy="50" r="'+R+'" stroke-dasharray="'+(C*used).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 50 50)"/>'+recM+
  '<text x="50" y="49" text-anchor="middle" class="n">'+(p.rest<0?'+'+(-p.rest):Math.max(0,p.rest))+'</text><text x="50" y="65" text-anchor="middle" class="s">'+(p.rest<0?'acima':p.rest==1?'resta':'restam')+'</text></svg>'}
function prCard(c){const p=pres(c),L=prLog(c),f=c.falt||0,d=c.dadas||0,t=prTone(c),fr=prFreq(c),prev=+c.prev||0,today=prDay(),hoje=L.length&&L[L.length-1].d==today?L[L.length-1]:null,
  N=Math.max(prev,L.length),cap=Math.min(N,120),sg=prSug(c),open=(S.prOpen||{})[c.id],off=p.off,pc=Math.round(p.used*100);
 const dots=Array.from({length:cap},(_,i)=>{const x=L[i];if(!x)return '<i class="fu" title="Aula '+(i+1)+' (prevista)"></i>';
  return '<button class="'+(x.f?'fa':'pr')+'" data-prt="'+c.id+'|'+i+'" title="Aula '+(i+1)+(x.d?' · '+prBr(x.d):'')+': '+(x.f?'falta':'presença')+'. Clique para trocar." aria-label="Aula '+(i+1)+(x.d?' de '+prBr(x.d):'')+', '+(x.f?'falta':'presença')+'"></button>'}).join('');
 const al=off?'':p.rest<0?['bad','⛔ Limite ultrapassado: '+f+' faltas para '+p.lim+' permitidas. Pelo Regimento, abaixo de 75% de frequência a reprovação é por falta.']:p.rest==0?['bad','⛔ Limite atingido: a próxima falta passa dos 25%.']:p.rest==1?['bad','🚨 Só resta 1 falta permitida.']:p.used>=.5?['warn','⚠ Você já usou '+pc+'% das faltas permitidas ('+f+' de '+p.lim+'). Segure as próximas!']:'';
 const motiv=off?(d?(fr>=90?'Contador desligado: o professor não cobra presença. Mesmo assim você está em '+fr+'% — ótimo ritmo, quem assiste às aulas costuma ir melhor nas provas.':fr>=75?'Contador desligado, sem risco de reprovação por falta. Sua frequência está em '+fr+'%: dá para subir, e as aulas ajudam nas provas.':'Contador desligado, mas sua frequência está em '+fr+'%. Mesmo sem chamada, a aula é onde o conteúdo da prova aparece primeiro.'):'Contador desligado: sem alertas de falta. Registre as aulas mesmo assim para acompanhar sua frequência.'):'';
 return '<article class="card pr-card" data-tone="'+t+'"><div class="pr-top"><small>'+esc(c.c||'')+(c.p?' · Prof. '+esc(c.p):'')+'</small>'+
   '<button class="pr-sw" role="switch" aria-checked="'+!off+'" data-prof="'+c.id+'" title="'+(off?'Ligar o contador de faltas':'Desligar o contador (professor não cobra presença)')+'"><span>Contador</span><i></i><b>'+(off?'Off':'On')+'</b></button></div>'+
  '<header class="pr-h"><div><h3>'+esc(c.n)+'</h3>'+(prNext(c)?'<span class="pr-nx">Próxima aula: '+prNext(c)+'</span>':'')+'</div>'+prRing(c)+'</header>'+
  (al?'<p class="pr-al" data-tone="'+al[0]+'">'+al[1]+'</p>':'')+
  (!off&&p.lim?'<div class="pr-meter" title="'+f+' de '+p.lim+' faltas permitidas"><i style="width:'+Math.min(100,pc)+'%"></i><span style="left:50%"></span></div>':'')+
  '<div class="pr-kp">'+(off?'<div><b>'+(d-f)+'</b><span>presenças</span></div>':'<div><b>'+f+'<small>/'+p.lim+'</small></b><span>faltas</span></div>')+'<div><b>'+(fr===null?'—':fr+'%')+'</b><span>frequência</span></div><div><b>'+d+'<small>/'+prev+'</small></b><span>aulas dadas</span></div></div>'+
  (motiv?'<p class="pr-mo">💡 '+motiv+'</p>':'')+
  '<div class="pr-dots" aria-label="Aulas do semestre">'+dots+(N>cap?'<span class="mut">+'+(N-cap)+'</span>':'')+'</div>'+
  '<div class="pr-act">'+(hoje?'<span class="pr-ok">'+(hoje.f?'✗ Falta registrada hoje':'✓ Presença registrada hoje')+'</span>':'')+
   '<button class="b g" data-pra="'+c.id+'|p">✓ Presente</button><button class="b pr-fb" data-pra="'+c.id+'|f">✗ Faltei</button><button class="b o" data-pra="'+c.id+'|u"'+(L.length?'':' disabled')+'>↶ Desfazer</button>'+
   '<button class="b o pr-cfg" data-pro="'+c.id+'" aria-expanded="'+!!open+'">⚙ Ajustar</button></div>'+
  (open?'<div class="pr-set"><label class="pr-sll" for="prsl-'+c.id+'">Aulas previstas no semestre: <output id="pro-'+c.id+'">'+prev+'</output> aulas</label>'+
    '<div class="pr-sl"><span>'+Math.max(1,d)+'</span><input type="range" id="prsl-'+c.id+'" data-prsl="'+c.id+'" min="'+Math.max(1,d)+'" max="'+Math.max(120,prev,d)+'" step="1" value="'+prev+'" style="--p:'+((prev-Math.max(1,d))/Math.max(1,Math.max(120,prev,d)-Math.max(1,d))*100)+'%"><span>'+Math.max(120,prev,d)+'</span></div>'+
    '<span class="pr-rec" id="prsr-'+c.id+'">'+(off?'':'Pela regra da EQ: até <b>'+p.rec+'</b> faltas (25% de '+prev+' aulas)')+'</span>'+
    (sg&&sg!=prev?'<button class="lk" data-prg="'+c.id+'">Usar '+sg+' pelo horário ('+(c.sl||[]).length+'×/semana × '+PR_SEM+' semanas)</button>':'')+
   (off?'':'<label>Faltas permitidas<span class="pr-step"><button data-prs="'+c.id+'|lim|-1" aria-label="Menos uma falta">−</button><input inputmode="numeric" data-prv="'+c.id+'|lim" value="'+p.lim+'"><button data-prs="'+c.id+'|lim|1" aria-label="Mais uma falta">+</button></span>'+
    '<span class="pr-rec">Recomendado pela regra da EQ: <b>'+p.rec+'</b> (25% de '+prev+' aulas)'+(p.cus!=null&&p.cus!=p.rec?' · <button class="lk" data-prr="'+c.id+'">usar recomendado</button>':'')+'</span>'+
    (p.cus!=null&&p.cus>p.rec?'<span class="pr-w bad">Acima do limite do Regimento (frequência mínima de 75%). Use só se o professor contar de outro jeito, por tempos por exemplo.</span>':p.cus!=null&&p.cus<p.rec?'<span class="pr-w ok">Limite pessoal mais rígido que o do Regimento: boa margem de segurança.</span>':'')+'</label>')+
   '<p class="mut pr-tip">Conte do mesmo jeito que o professor faz a chamada (por aula ou por tempo). Clique numa bolinha para trocar presença ↔ falta.</p></div>':'')+'</article>'}
/* painel geral do período: frequência, sequência sem faltas, semanas e conquistas */
function prWeek(d){const x=new Date(d+'T12:00:00'),k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return prDay(x)}
function prDash(){const C=S.courses||[],tf=C.reduce((a,c)=>a+(c.falt||0),0),td=C.reduce((a,c)=>a+(c.dadas||0),0),fr=td?Math.round((td-tf)/td*100):null,
  E=C.flatMap(c=>prLog(c).filter(x=>x.d).map(x=>({d:x.d,f:x.f}))).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
 let stk=0;for(let i=E.length-1;i>=0&&!E[i].f;i--)stk++;
 const wk=prWeek(prDay()),W=[];for(let i=7;i>=0;i--){const x=new Date(wk+'T12:00:00');x.setDate(x.getDate()-7*i);W.push(prDay(x))}
 const per=W.map(w=>{const l=E.filter(x=>prWeek(x.d)==w);return[w,l.filter(x=>!x.f).length,l.filter(x=>x.f).length]}),mx=Math.max(1,...per.map(x=>x[1]+x[2])),cw=per[per.length-1];
 const on=C.filter(c=>!c.pOff),risk=[...on].sort((a,b)=>pres(a).rest-pres(b).rest)[0],emRisco=on.filter(c=>prTone(c)!='ok').length,
  best=C.filter(c=>c.dadas>=3).sort((a,b)=>prFreq(b)-prFreq(a))[0];
 const B=[];if(fr!=null&&fr>=90&&td>=5)B.push(['🏅','Assíduo','90% ou mais de frequência']);if(stk>=10)B.push(['🔥','Sequência '+stk,stk+' aulas seguidas sem faltar']);
 if(cw[1]>=2&&!cw[2])B.push(['⭐','Semana perfeita','nenhuma falta nesta semana']);if(on.length&&td&&!emRisco)B.push(['🛡','Tudo sob controle','nenhuma disciplina com metade das faltas usadas']);
 const msg=fr==null?'Registre suas aulas para acompanhar a frequência do período.':fr>=90?'Excelente! Você está entre os mais assíduos — esse ritmo pesa a favor nas provas.':fr>=80?'Bom ritmo! Mais algumas presenças seguidas e você chega aos 90%.':fr>=75?'Atenção: você está perto do mínimo de 75%. Cada presença agora faz diferença.':'Sua frequência geral está abaixo de 75%. Priorize as disciplinas em alerta abaixo.';
 const R=40,Cc=2*Math.PI*R,tone=fr==null?'off':fr>=90?'ok':fr>=80?'ok':fr>=75?'warn':'bad';
 return '<section class="pr-dash"><div class="pr-dr"><svg class="pr-ring big" data-tone="'+tone+'" viewBox="0 0 100 100" role="img" aria-label="Frequência geral '+(fr==null?'sem dados':fr+'%')+'"><circle class="bg" cx="50" cy="50" r="'+R+'"/><circle class="fg" cx="50" cy="50" r="'+R+'" stroke-dasharray="'+(Cc*(fr||0)/100).toFixed(1)+' '+Cc.toFixed(1)+'" transform="rotate(-90 50 50)"/><text x="50" y="52" text-anchor="middle" class="n" style="font-size:22px">'+(fr==null?'—':fr+'%')+'</text><text x="50" y="66" text-anchor="middle" class="s">frequência</text></svg>'+
   '<div class="pr-dm"><b>Seu período em presença</b><p>'+msg+'</p>'+(B.length?'<div class="pr-bd">'+B.map(b=>'<span title="'+b[2]+'">'+b[0]+' '+b[1]+'</span>').join('')+'</div>':'')+'</div></div>'+
  '<div class="pr-dk"><div><b>'+(td-tf)+'</b><span>presenças no período</span></div><div><b>🔥 '+stk+'</b><span>aulas seguidas sem faltar</span></div><div><b>'+cw[1]+(cw[1]+cw[2]?'<small>/'+(cw[1]+cw[2])+'</small>':'')+'</b><span>presenças nesta semana</span></div>'+
   '<div data-tone="'+(risk?prTone(risk):'')+'"><b>'+(risk?Math.max(0,pres(risk).rest):'—')+'</b><span>'+(risk?(Math.max(0,pres(risk).rest)==1?'falta restante':'faltas restantes')+' em '+esc(risk.n)+' (a mais apertada)':'nenhum contador ligado')+'</span></div></div>'+
  '<div class="pr-wk"><span class="pr-wl">Últimas 8 semanas</span><div class="pr-wb">'+per.map(([w,pp,ff],i)=>'<div title="Semana de '+prBr(w)+': '+pp+' presença(s), '+ff+' falta(s)"><i class="f" style="height:'+(ff/mx*100)+'%"></i><i class="p" style="height:'+(pp/mx*100)+'%"></i><small>'+(i==7?'esta':prBr(w))+'</small></div>').join('')+'</div>'+
   (E.length?'':'<span class="mut pr-wn">O gráfico enche conforme você registra as aulas.</span>')+(best&&fr!=null?'<span class="pr-wn">Melhor frequência: <b>'+esc(best.n)+'</b> ('+prFreq(best)+'%)</span>':'')+'</div></section>'}
function vPres(){const C=S.courses||[],dw=new Date().getDay(),today=prDay(),hj=C.filter(c=>(c.sl||[]).some(s=>s.d==dw));
 return '<h2>Presença</h2><p class="mut">Regimento da EQ (art. 54, § 1º): frequência mínima de 75% das aulas ministradas, ou seja, até 25% de faltas. O limite de cada disciplina pode ser ajustado em ⚙ Ajustar, e o contador pode ser desligado quando o professor não cobra presença.</p>'+
  (C.length?prDash()+(hj.length?'<section class="pr-today"><b>Aulas de hoje</b>'+hj.map(c=>{const L=prLog(c),x=L.length&&L[L.length-1].d==today?L[L.length-1]:null,s=(c.sl||[]).find(s=>s.d==dw);
     return '<div class="pr-tr"><span><b>'+esc(c.n)+'</b> <small>'+s.s+'–'+s.e+(c.r?' · '+esc(c.r):'')+'</small></span>'+(x?'<span class="'+(x.f?'bad':'ok')+'">'+(x.f?'✗ falta':'✓ presente')+' <button class="lk" data-pra="'+c.id+'|u">desfazer</button></span>':'<span><button class="b g sm" data-pra="'+c.id+'|p">✓ Presente</button> <button class="b sm pr-fb" data-pra="'+c.id+'|f">✗ Faltei</button></span>')+'</div>'}).join('')+'</section>':'')+
   '<div class="pr-grid">'+C.map(prCard).join('')+'</div>':'<div class="empty">Cadastre disciplinas na aba Aulas ou escolha as que está cursando no Plano de estudos.</div>')}
function bindPres(){if(S.tab!='pres')return;const F=id=>S.courses.find(x=>x.id==id);
 q('[data-pra]',b=>b.onclick=()=>{const[i,k]=b.dataset.pra.split('|'),c=F(i),L=prLog(c);if(k=='u')L.pop();else L.push({d:prDay(),f:k=='f'?1:0});prSet(c,L);
  if(k=='f'&&!c.pOff){const p=pres(c);if(p.used>=.5&&p.rest>1&&typeof flash=='function')flash('⚠ '+esc(c.n)+': você já usou '+Math.round(p.used*100)+'% das faltas permitidas.');if(p.rest<=1&&typeof flash=='function')flash(p.rest<0?'⚠ '+esc(c.n)+': você passou do limite de faltas.':'⚠ '+esc(c.n)+': '+(p.rest==1?'resta 1 falta.':'limite de faltas atingido.'))}save();render()});
 q('[data-prt]',b=>b.onclick=()=>{const[i,j]=b.dataset.prt.split('|'),c=F(i),L=prLog(c);L[+j]=Object.assign({},L[+j],{f:L[+j].f?0:1});prSet(c,L);save();render();
  const el=document.querySelector('[data-prt="'+i+'|'+j+'"]');if(el)el.focus()});
 q('[data-pro]',b=>b.onclick=()=>{S.prOpen=S.prOpen||{};S.prOpen[b.dataset.pro]=!S.prOpen[b.dataset.pro];save();render()});
 const setv=(c,k,v)=>{v=Math.max(0,Math.round(v));if(isNaN(v))return;if(k=='prev'){c.prev=Math.max(1,v)}else{c.lim=v==presRec(c)?null:v}};
 q('[data-prs]',b=>b.onclick=()=>{const[i,k,dl]=b.dataset.prs.split('|'),c=F(i);setv(c,k,(k=='lim'?pres(c).lim:+c.prev||0)+(+dl));save();render()});
 q('[data-prv]',n=>n.onchange=()=>{const[i,k]=n.dataset.prv.split('|');setv(F(i),k,+n.value);save();render()});
 q('[data-prof]',b=>b.onclick=()=>{const c=F(b.dataset.prof);c.pOff=!c.pOff;if(typeof flash=='function')flash(c.pOff?'Contador de faltas desligado em '+esc(c.n)+'. Continue registrando para ver sua frequência.':'Contador de faltas ligado em '+esc(c.n)+'.');save();render()});
 q('[data-prsl]',r=>{const c=F(r.dataset.prsl),o=$('#pro-'+c.id),t=$('#prsr-'+c.id),mn=+r.min,mx=+r.max;
  r.oninput=()=>{const v=+r.value;o.textContent=v;r.style.setProperty('--p',((v-mn)/Math.max(1,mx-mn)*100)+'%');if(t&&!c.pOff)t.innerHTML='Pela regra da EQ: até <b>'+Math.floor(v*(1-PR_FREQ))+'</b> faltas (25% de '+v+' aulas)'};
  r.onchange=()=>{c.prev=Math.max(1,+r.value);save();render();const n=document.querySelector('[data-prsl="'+c.id+'"]');if(n)n.focus()}});
 q('[data-prr]',b=>b.onclick=()=>{F(b.dataset.prr).lim=null;save();render()});
 q('[data-prg]',b=>b.onclick=()=>{const c=F(b.dataset.prg);c.prev=prSug(c);save();render()})}
