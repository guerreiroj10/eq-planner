/* Aba Presença: registro visual de faltas por disciplina.
   Regimento da EQ, art. 54, § 1º: frequência mínima de 75% das aulas ministradas → limite recomendado de 25% de faltas.
   O aluno pode ajustar o limite (ex.: o professor conta por tempos), mas o valor recomendado fica sempre visível. */
const PR_FREQ=.75,PR_SEM=15;
const presRec=c=>Math.floor((+c.prev||0)*(1-PR_FREQ));
function pres(c){const rec=presRec(c),cus=c.lim!=null&&c.lim!==''?+c.lim:null,lim=cus!=null?cus:rec;return{lim,rec,cus,rest:lim-(c.falt||0)}}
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
function prTone(c){const p=pres(c);return p.rest<0?'bad':p.rest<=1?'bad':p.rest<=Math.max(2,Math.ceil(p.lim/3))?'warn':'ok'}
function prRing(c){const p=pres(c),f=c.falt||0,R=38,C=2*Math.PI*R,used=p.lim?Math.min(1,f/p.lim):f?1:0,t=prTone(c);
 const recM=p.cus!=null&&p.cus!=p.rec&&p.cus>0?'<line class="rk" x1="50" y1="6" x2="50" y2="16" transform="rotate('+(Math.min(1,p.rec/p.cus)*360)+' 50 50)"/>':'';
 return '<svg class="pr-ring" data-tone="'+t+'" viewBox="0 0 100 100" role="img" aria-label="'+f+' de '+p.lim+' faltas permitidas usadas"><circle class="bg" cx="50" cy="50" r="'+R+'"/><circle class="fg" cx="50" cy="50" r="'+R+'" stroke-dasharray="'+(C*used).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 50 50)"/>'+recM+
  '<text x="50" y="49" text-anchor="middle" class="n">'+(p.rest<0?'+'+(-p.rest):Math.max(0,p.rest))+'</text><text x="50" y="65" text-anchor="middle" class="s">'+(p.rest<0?'acima':p.rest==1?'resta':'restam')+'</text></svg>'}
function prCard(c){const p=pres(c),L=prLog(c),f=c.falt||0,d=c.dadas||0,t=prTone(c),fr=d?Math.round((d-f)/d*100):null,prev=+c.prev||0,today=prDay(),hoje=L.length&&L[L.length-1].d==today?L[L.length-1]:null,
  N=Math.max(prev,L.length),cap=Math.min(N,120),sg=prSug(c),open=(S.prOpen||{})[c.id];
 const dots=Array.from({length:cap},(_,i)=>{const x=L[i];if(!x)return '<i class="fu" title="Aula '+(i+1)+' (prevista)"></i>';
  return '<button class="'+(x.f?'fa':'pr')+'" data-prt="'+c.id+'|'+i+'" title="Aula '+(i+1)+(x.d?' · '+prBr(x.d):'')+': '+(x.f?'falta':'presença')+'. Clique para trocar." aria-label="Aula '+(i+1)+(x.d?' de '+prBr(x.d):'')+', '+(x.f?'falta':'presença')+'"></button>'}).join('');
 const warn=p.rest<0?'Você passou do limite: com mais de 25% de faltas o Regimento prevê reprovação por frequência.':p.rest==0?'Limite atingido: a próxima falta passa dos 25%.':p.rest==1?'Só resta 1 falta.':'';
 return '<article class="card pr-card" data-tone="'+t+'"><header class="pr-h"><div><small>'+esc(c.c||'')+(c.p?' · Prof. '+esc(c.p):'')+'</small><h3>'+esc(c.n)+'</h3>'+(prNext(c)?'<span class="pr-nx">Próxima aula: '+prNext(c)+'</span>':'')+'</div>'+prRing(c)+'</header>'+
  '<div class="pr-kp"><div><b>'+f+'<small>/'+p.lim+'</small></b><span>faltas</span></div><div><b>'+(fr===null?'—':fr+'%')+'</b><span>frequência</span></div><div><b>'+d+'<small>/'+prev+'</small></b><span>aulas dadas</span></div></div>'+
  (warn?'<p class="pr-w '+t+'">'+warn+'</p>':'')+
  '<div class="pr-dots" aria-label="Aulas do semestre">'+dots+(N>cap?'<span class="mut">+'+(N-cap)+'</span>':'')+'</div>'+
  '<div class="pr-act">'+(hoje?'<span class="pr-ok">'+(hoje.f?'✗ Falta registrada hoje':'✓ Presença registrada hoje')+'</span>':'')+
   '<button class="b g" data-pra="'+c.id+'|p">✓ Presente</button><button class="b pr-fb" data-pra="'+c.id+'|f">✗ Faltei</button><button class="b o" data-pra="'+c.id+'|u"'+(L.length?'':' disabled')+'>↶ Desfazer</button>'+
   '<button class="b o pr-cfg" data-pro="'+c.id+'" aria-expanded="'+!!open+'">⚙ Ajustar</button></div>'+
  (open?'<div class="pr-set"><label>Aulas previstas no semestre<span class="pr-step"><button data-prs="'+c.id+'|prev|-1" aria-label="Menos uma aula">−</button><input inputmode="numeric" data-prv="'+c.id+'|prev" value="'+prev+'"><button data-prs="'+c.id+'|prev|1" aria-label="Mais uma aula">+</button></span>'+
    (sg&&sg!=prev?'<button class="lk" data-prg="'+c.id+'">Usar '+sg+' pelo horário ('+(c.sl||[]).length+'×/semana × '+PR_SEM+' semanas)</button>':'')+'</label>'+
   '<label>Faltas permitidas<span class="pr-step"><button data-prs="'+c.id+'|lim|-1" aria-label="Menos uma falta">−</button><input inputmode="numeric" data-prv="'+c.id+'|lim" value="'+p.lim+'"><button data-prs="'+c.id+'|lim|1" aria-label="Mais uma falta">+</button></span>'+
    '<span class="pr-rec">Recomendado pela regra da EQ: <b>'+p.rec+'</b> (25% de '+prev+' aulas)'+(p.cus!=null&&p.cus!=p.rec?' · <button class="lk" data-prr="'+c.id+'">usar recomendado</button>':'')+'</span>'+
    (p.cus!=null&&p.cus>p.rec?'<span class="pr-w bad">Acima do limite do Regimento (frequência mínima de 75%). Use só se o professor contar de outro jeito, por tempos por exemplo.</span>':p.cus!=null&&p.cus<p.rec?'<span class="pr-w ok">Limite pessoal mais rígido que o do Regimento: boa margem de segurança.</span>':'')+'</label>'+
   '<p class="mut pr-tip">Conte do mesmo jeito que o professor faz a chamada (por aula ou por tempo). Clique numa bolinha para trocar presença ↔ falta.</p></div>':'')+'</article>'}
function vPres(){const C=S.courses||[],dw=new Date().getDay(),today=prDay(),hj=C.filter(c=>(c.sl||[]).some(s=>s.d==dw)),
  tf=C.reduce((a,c)=>a+(c.falt||0),0),td=C.reduce((a,c)=>a+(c.dadas||0),0),risk=[...C].sort((a,b)=>pres(a).rest-pres(b).rest)[0];
 return '<h2>Presença</h2><p class="mut">Regimento da EQ (art. 54, § 1º): frequência mínima de 75% das aulas ministradas, ou seja, até 25% de faltas. O limite de cada disciplina pode ser ajustado em ⚙ Ajustar.</p>'+
  (C.length?'<div class="pr-sum"><div><b>'+tf+'</b><span>faltas no semestre</span></div><div><b>'+(td?Math.round((td-tf)/td*100)+'%':'—')+'</b><span>frequência geral</span></div>'+
   '<div data-tone="'+(risk?prTone(risk):'')+'"><b>'+(risk?Math.max(0,pres(risk).rest):'—')+'</b><span>'+(risk?(Math.max(0,pres(risk).rest)==1?'falta restante':'faltas restantes')+' em '+esc(risk.n)+' (a mais apertada)':'')+'</span></div></div>'+
   (hj.length?'<section class="pr-today"><b>Aulas de hoje</b>'+hj.map(c=>{const L=prLog(c),x=L.length&&L[L.length-1].d==today?L[L.length-1]:null,s=(c.sl||[]).find(s=>s.d==dw);
     return '<div class="pr-tr"><span><b>'+esc(c.n)+'</b> <small>'+s.s+'–'+s.e+(c.r?' · '+esc(c.r):'')+'</small></span>'+(x?'<span class="'+(x.f?'bad':'ok')+'">'+(x.f?'✗ falta':'✓ presente')+' <button class="lk" data-pra="'+c.id+'|u">desfazer</button></span>':'<span><button class="b g sm" data-pra="'+c.id+'|p">✓ Presente</button> <button class="b sm pr-fb" data-pra="'+c.id+'|f">✗ Faltei</button></span>')+'</div>'}).join('')+'</section>':'')+
   '<div class="pr-grid">'+C.map(prCard).join('')+'</div>':'<div class="empty">Cadastre disciplinas na aba Aulas ou escolha as que está cursando no Plano de estudos.</div>')}
function bindPres(){if(S.tab!='pres')return;const F=id=>S.courses.find(x=>x.id==id);
 q('[data-pra]',b=>b.onclick=()=>{const[i,k]=b.dataset.pra.split('|'),c=F(i),L=prLog(c);if(k=='u')L.pop();else L.push({d:prDay(),f:k=='f'?1:0});prSet(c,L);
  if(k=='f'){const p=pres(c);if(p.rest<=1&&typeof flash=='function')flash(p.rest<0?'⚠ '+esc(c.n)+': você passou do limite de faltas.':'⚠ '+esc(c.n)+': '+(p.rest==1?'resta 1 falta.':'limite de faltas atingido.'))}save();render()});
 q('[data-prt]',b=>b.onclick=()=>{const[i,j]=b.dataset.prt.split('|'),c=F(i),L=prLog(c);L[+j]=Object.assign({},L[+j],{f:L[+j].f?0:1});prSet(c,L);save();render();
  const el=document.querySelector('[data-prt="'+i+'|'+j+'"]');if(el)el.focus()});
 q('[data-pro]',b=>b.onclick=()=>{S.prOpen=S.prOpen||{};S.prOpen[b.dataset.pro]=!S.prOpen[b.dataset.pro];save();render()});
 const setv=(c,k,v)=>{v=Math.max(0,Math.round(v));if(isNaN(v))return;if(k=='prev'){c.prev=Math.max(1,v)}else{c.lim=v==presRec(c)?null:v}};
 q('[data-prs]',b=>b.onclick=()=>{const[i,k,dl]=b.dataset.prs.split('|'),c=F(i);setv(c,k,(k=='lim'?pres(c).lim:+c.prev||0)+(+dl));save();render()});
 q('[data-prv]',n=>n.onchange=()=>{const[i,k]=n.dataset.prv.split('|');setv(F(i),k,+n.value);save();render()});
 q('[data-prr]',b=>b.onclick=()=>{F(b.dataset.prr).lim=null;save();render()});
 q('[data-prg]',b=>b.onclick=()=>{const c=F(b.dataset.prg);c.prev=prSug(c);save();render()})}
