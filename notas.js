/* Aba Notas em formato de tabela: provas, trabalhos, listas e pontos extras por disciplina, com edição direto na célula.
   Regimento da EQ, art. 54: média ≥ 7,0 aprova; de 3,0 a 7,0 vai a exame final (nota final = (média + exame)/2, aprova com ≥ 5,0); abaixo de 3,0 reprova. */
const AVT={prova:['Prova','#5b83ff','Prova'],trab:['Trabalho','#2a9d8f','Trab.'],lista:['Lista','#e9c46a','Lista'],lab:['Laboratório','#c05299','Lab.'],sem:['Seminário','#f4a261','Sem.'],extra:['Ponto extra','#2e9e6b','Extra']};
const avType=a=>a.t&&AVT[a.t]?a.t:/^(p\d|prova|teste)/i.test(a.n||'')?'prova':/lista/i.test(a.n||'')?'lista':/relat|trab|projeto/i.test(a.n||'')?'trab':'prova';
const num=v=>v===''||v==null||isNaN(+v)?'':+v;
/* média ponderada só com as avaliações que já têm nota; pontos extras somam no fim (máx. 10) */
function media(c){const L=(c.av||[]).filter(a=>avType(a)!='extra'),g=L.filter(a=>a.g!==''&&a.g!=null),w=g.reduce((a,b)=>a+ +b.w,0),s=g.reduce((a,b)=>a+b.g*b.w,0),
 ex=(c.av||[]).filter(a=>avType(a)=='extra'&&a.g!==''&&a.g!=null).reduce((a,b)=>a+ +b.g,0),tot=L.reduce((a,b)=>a+(+b.w||0),0),base=w?s/w:null;
 return{w,s,ex,tot,base,m:base===null?null:Math.min(10,base+ex),need:w<100?(500-s)/(100-w):null}}
function nSit(c,m){if(m.m===null)return['Sem notas ainda','','—'];const fim=m.w>=Math.min(100,m.tot||100);
 if(!fim)return[m.m>=7?'No caminho da aprovação':m.m>=3?'Atenção: abaixo de 7,0':'Em risco',m.m>=7?'ok':m.m>=3?'warn':'bad','parcial'];
 if(m.m>=7)return['Aprovado por média','ok','final'];if(m.m<3)return['Reprovado (média abaixo de 3,0)','bad','final'];
 const ex=num(c.ex);if(ex==='')return['Exame final: precisa de '+fmt(Math.max(0,10-m.m))+' no exame','warn','exame'];
 const nf=(m.m+ex)/2;return[(nf>=5?'Aprovado no exame':'Reprovado no exame')+' · nota final '+fmt(nf),nf>=5?'ok':'bad','exame']}
function nNeed(m){if(m.m===null||m.w>=100)return '';const r=100-m.w,x=(700-m.s-100*m.ex)/r;
 return x<=0?'Mesmo com zero no que falta você fecha com 7,0.':x>10?'Não dá mais para fechar 7,0 por média: o exame final ainda é uma saída se ficar acima de 3,0.':'Para fechar com <b>7,0</b> você precisa de <b>'+fmt(x)+'</b> de média nos '+r+'% restantes.'}
function nCard(c){const m=media(c),st=nSit(c,m),L=c.av||[],reg=L.filter(a=>avType(a)!='extra'),ext=L.filter(a=>avType(a)=='extra'),open=(S.nOpen||{})[c.id]!==false;
 const cell=(a,k,ph,w,mx)=>'<input class="nt-in" inputmode="decimal" data-nk="'+c.id+'|'+a.id+'|'+k+'" value="'+(a[k]===''||a[k]==null?'':String(a[k]).replace('.',','))+'" placeholder="'+ph+'" aria-label="'+ph+' de '+esc(a.n||'avaliação')+'" style="width:'+w+'">';
 const row=a=>{const t=avType(a),ex=t=='extra',ct=!ex&&a.g!==''&&a.g!=null?a.g*a.w/100:null;
  return '<tr class="'+(a.g===''||a.g==null?'pend':'')+'"><td><select class="nt-ty" data-nt="'+c.id+'|'+a.id+'" aria-label="Tipo" style="--c:'+AVT[t][1]+'">'+Object.entries(AVT).map(([k,v])=>'<option value="'+k+'"'+(k==t?' selected':'')+' title="'+v[0]+'">'+v[2]+'</option>').join('')+'</select></td>'+
   '<td><input class="nt-in nm" data-nk="'+c.id+'|'+a.id+'|n" value="'+esc(a.n||'')+'" placeholder="Nome" aria-label="Nome da avaliação"></td>'+
   '<td class="r">'+(ex?'<span class="mut">—</span>':cell(a,'w','Peso','52px')+'<span class="u">%</span>')+'</td>'+
   '<td class="r">'+(ex?'<span class="u">+</span>':'')+cell(a,'g',ex?'pts':'Nota','52px')+'</td>'+
   '<td class="r ct">'+(ex?(a.g!==''&&a.g!=null?'+'+fmt(+a.g):'—'):ct===null?'<span class="mut" title="A nota ainda não saiu">—</span>':fmt(ct))+'</td>'+
   '<td><button class="x" data-nd="'+c.id+'|'+a.id+'" aria-label="Remover '+esc(a.n||'avaliação')+'">✕</button></td></tr>'};
 const pw=Math.min(100,m.tot||0),pd=Math.min(100,m.w);
 return '<article class="card nt-card '+st[1]+'"><header class="nt-h"><button class="nt-tg" data-nopen="'+c.id+'" aria-expanded="'+open+'"><span class="nt-nm"><small>'+esc(c.c||'')+(c.p?' · Prof. '+esc(c.p):'')+'</small><b>'+esc(c.n)+'</b></span></button>'+
  '<div class="nt-md"><b>'+(m.m===null?'—':fmt(m.m))+'</b><small>'+(st[2]=='parcial'?'média parcial':st[2]=='final'||st[2]=='exame'?'média':'média')+'</small></div></header>'+
  '<div class="nt-prog" title="'+m.w+'% dos pesos já têm nota"><i class="d" style="width:'+pd+'%"></i><i class="p" style="width:'+Math.max(0,pw-pd)+'%"></i></div>'+
  '<p class="nt-st '+st[1]+'">'+st[0]+'</p>'+(!open&&c.nobs?'<p class="nt-obs-r">📝 '+esc(c.nobs.length>120?c.nobs.slice(0,120)+'…':c.nobs)+'</p>':'')+
  (open?'<div class="nt-tw"><table class="nt-t"><thead><tr><th>Tipo</th><th>Avaliação</th><th class="r">Peso</th><th class="r">Nota</th><th class="r">Vale</th><th><span class="sr">Remover</span></th></tr></thead><tbody>'+
   (reg.length?reg.map(row).join(''):'<tr><td colspan="6" class="mut nt-empty">Nenhuma avaliação. Use os botões abaixo ou o modelo P1 40% · P2 40% · Trabalhos 20%.</td></tr>')+
   (ext.length?'<tr class="nt-sep"><td colspan="6">Pontos extras (somam direto na média, até 10)</td></tr>'+ext.map(row).join(''):'')+
   '</tbody><tfoot><tr><td colspan="2">Total'+(m.tot&&m.tot!=100?' <span class="warn">· os pesos somam '+m.tot+'%</span>':'')+'</td><td class="r">'+(m.tot||0)+'%</td><td class="r">'+(m.base===null?'—':fmt(m.base))+'</td><td class="r ct">'+(m.ex?'+'+fmt(m.ex):'')+'</td><td></td></tr></tfoot></table></div>'+
   (st[2]=='exame'?'<div class="nt-ex"><label>Nota do exame final '+cell(c.ex===undefined?Object.assign(c,{ex:''}):c,'ex','Exame','64px').replace('data-nk="'+c.id+'|'+c.id+'|ex"','data-nex="'+c.id+'"')+'</label><span class="mut">Nota final = (média + exame) ÷ 2; aprova com 5,0.</span></div>':'')+
   (nNeed(m)?'<p class="nt-need">'+nNeed(m)+'</p>':'')+
   '<div class="nt-obs"><label for="nob-'+c.id+'">📝 Observações</label><textarea id="nob-'+c.id+'" data-nob="'+c.id+'" rows="'+Math.min(6,Math.max(2,(c.nobs||'').split('\n').length))+'" maxlength="1500" placeholder="Ex.: P2 com consulta a uma folha; trabalho em dupla com a Ana; professor arredonda 6,8 para 7; revisão da P1 pedida em 10/12.">'+esc(c.nobs||'')+'</textarea></div>'+'<div class="nt-add">'+[['prova','+ Prova'],['trab','+ Trabalho'],['lista','+ Lista'],['extra','+ Ponto extra']].map(([k,l])=>'<button class="b o sm" data-nadd="'+c.id+'|'+k+'">'+l+'</button>').join('')+(reg.length?'':'<button class="b g sm" data-nmod="'+c.id+'">Usar modelo</button>')+'</div>':'')+'</article>'}
const nAll=()=>(S.courses||[]).concat(S.arch||[]);
const nCr=c=>(PM[c.c]||OPM[c.c]||{}).cr||+c.cr||4;
/* nota que entra no CR: média, ou (média + exame)/2 quando houve exame */
function nFinal(c){const m=media(c);if(m.m===null)return null;if(m.m>=7||m.m<3)return m.m;const ex=num(c.ex);return ex===''?m.m:(m.m+ex)/2}
const nClosed=c=>{const m=media(c);return m.m!==null&&m.w>=Math.min(100,m.tot||100)&&(m.m>=7||m.m<3||num(c.ex)!=='')};
function nSems(){const cur=curSem(),s=new Set(semList());if(cur)s.add(cur);(S.arch||[]).forEach(a=>{if(SEMOK.test(a.sem||''))s.add(a.sem)});return [...s].sort()}
const nSemV=()=>{const v=S.nSem;return v&&v!=curSem()&&nSems().includes(v)?v:''};
const f2=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(2).replace('.',',');
/* base do CR acumulado: último período fechado do boletim (pontos ÷ créditos requisitados) ou o que o aluno informou */
function crBase(){const cur=curSem(),H=S.crHist||{},fech=cur&&H[cur]&&H[cur].cr!=null,
  ks=Object.keys(H).filter(k=>SEMOK.test(k)&&H[k].acum!=null&&(!cur||k<cur||(fech&&k==cur))).sort(),k=ks[ks.length-1];let b=null;
 if(k){const h=H[k];/* o SIGA divide os pontos só pelos créditos que têm nota (aproveitamentos e atividades ficam fora), então o peso real é pontos ÷ CR */let crR=h.ptsAc&&h.acum?h.ptsAc/h.acum:null,est=false;
  if(crR==null){est=true;crR=PL.filter(x=>stOf(x.c)=='done').reduce((a,x)=>a+(x.cr||0),0)+(S.opt||[]).filter(o=>o.st=='done').reduce((a,o)=>a+(+o.cr||0),0)}
  b={acum:+h.acum,crR,sem:k,src:'boletim',est,fech:fech&&k==cur}}
 const M=S.crMan;if(M&&M.acum!==''&&M.acum!=null&&+M.crR>0&&(!b||(M.at||0)>(S.bolAt||0)))b={acum:+M.acum,crR:+M.crR,sem:M.sem||'',src:'informado',est:false};
 return b}
function crSpark(pts,prev){if(pts.length+(prev!=null)<2)return '';const all=pts.map(p=>p[1]).concat(prev!=null?[prev]:[]),lo=Math.min(...all)-.3,hi=Math.max(...all)+.3,W=96,H=30,n=all.length,
  X=i=>4+i*(W-8)/(n-1),Y=v=>H-4-(v-lo)/(hi-lo||1)*(H-8),pp=pts.map((p,i)=>X(i).toFixed(1)+','+Y(p[1]).toFixed(1));
 return '<svg class="crd-sp" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><polyline points="'+pp.join(' ')+'"/>'+(prev!=null?'<line class="pv" x1="'+X(n-2)+'" y1="'+Y(all[n-2])+'" x2="'+X(n-1)+'" y2="'+Y(prev)+'"/><circle class="pv" cx="'+X(n-1)+'" cy="'+Y(prev)+'" r="2.6"/>':'')+'<circle cx="'+X(pts.length-1)+'" cy="'+Y(pts[pts.length-1][1])+'" r="2.6"/></svg>'}
function crDash(){const b=crBase(),cur=curSem(),C=S.courses||[],G=C.map(c=>[c,nFinal(c),nCr(c)]).filter(x=>x[1]!=null),cw=G.reduce((a,x)=>a+x[2],0),
  crS=cw?G.reduce((a,x)=>a+x[1]*x[2],0)/cw:null,fe=C.filter(nClosed).length,sit=C.map(c=>nSit(c,media(c))[1]),
  prev=b&&!b.fech&&crS!=null?(b.acum*b.crR+crS*cw)/(b.crR+cw):null,
  H=S.crHist||{},hist=Object.keys(H).filter(k=>SEMOK.test(k)&&H[k].acum!=null&&(!b||k<=b.sem)).sort().map(k=>[k,+H[k].acum]);
 if(b&&b.src=='informado'&&!hist.length)hist.push([b.sem||'',b.acum]);
 return '<section class="crd" aria-label="Painel de CR">'+
  '<div class="crd-c"><span class="crd-l">CR acumulado <button class="crd-e" data-crman title="Informar CR e créditos manualmente" aria-label="Informar CR manualmente">✎</button></span>'+
   (b?'<b>'+fcr(b.acum)+'</b><small>'+(b.sem?'até '+b.sem+' · ':'')+b.src+(b.est?' · créditos estimados':'')+'</small>':'<b>—</b><small><a href="#" data-crman>Informe seu CR</a> ou importe o boletim no Plano</small>')+crSpark(hist,prev)+'</div>'+
  '<div class="crd-c"><span class="crd-l">CR do semestre'+(cur?' '+cur:'')+'</span><b>'+(crS===null?'—':(fe<C.length?'≈ ':'')+fcr(crS))+'</b><small>'+(C.length?fe+' de '+C.length+' fechadas · '+cw+' créditos com nota':'sem disciplinas')+'</small></div>'+
  '<div class="crd-c hl"><span class="crd-l">CR acumulado previsto</span><b>'+(prev===null?'—':fcr(prev))+'</b><small>'+(b&&b.fech?'o boletim já traz o CR de '+cur:prev===null?(b?'lance notas para prever':'falta a base do CR acumulado'):'<i class="'+(prev-b.acum>=0?'up':'dn')+'">'+(prev-b.acum>=0?'▲ ':'▼ ')+f2(prev-b.acum)+'</i> se o semestre fechar assim')+'</small></div>'+
  '<div class="crd-c"><span class="crd-l">Situação no semestre</span><div class="crd-s"><span class="ok">'+sit.filter(x=>x=='ok').length+'<small> no caminho</small></span><span class="warn">'+sit.filter(x=>x=='warn').length+'<small> abaixo de 7 / exame</small></span><span class="bad">'+sit.filter(x=>x=='bad').length+'<small> em risco</small></span></div></div>'+
  (b&&b.est?'<p class="crd-n">Os créditos já cursados foram estimados pelo Plano. Importe o boletim de novo para o cálculo exato.</p>':'')+'</section>'}
function semChips(){const L=nSems(),cur=curSem(),v=nSemV()||cur,H=S.crHist||{},b=crBase();
 if(!L.length)return '';
 return '<nav class="nt-sems" aria-label="Semestres">'+L.map(k=>{const on=k==v,cr=k==cur&&!(H[k]&&H[k].cr!=null)?null:(H[k]||{}).cr,tp=(H[k]||{}).tipo;
  return '<button data-nsem="'+k+'" class="'+(on?'on':'')+(k==cur?' cur':'')+'" aria-pressed="'+on+'"><b>'+k+'</b><small>'+(k==cur?'atual':cr!=null?'CR '+fcr(cr):tp?(tp=='Intercâmbio'?'intercâmbio':tp.toLowerCase()):'sem CR')+'</small></button>'}).join('')+'</nav>'}
function nPast(sem){const A=(S.arch||[]).filter(a=>a.sem==sem),have=new Set(A.map(a=>a.c)),h=(S.crHist||{})[sem]||{},
  cods=[...semCodes(sem)].filter(c=>!have.has(c)).map(c=>PM[c]||OPM[c]||{c,n:c,cr:0});
 return '<div class="nt-ps"><b>'+sem+'</b>'+(h.cr!=null?' · CR do período <b>'+fcr(h.cr)+'</b>':'')+(h.acum!=null?' · CR acumulado <b>'+fcr(h.acum)+'</b>':'')+(h.tipo?' · '+esc(h.tipo):'')+
  ' <button class="b o sm" data-nsem="'+curSem()+'">Voltar ao semestre atual</button></div>'+
  (A.length?'<div class="nt-grid">'+A.map(nCard).join('')+'</div>':'')+
  (cods.length?'<div class="card nt-pl"><h4>Disciplinas do período sem notas lançadas</h4>'+cods.map(d=>'<div class="row"><span>'+esc(d.n||d.c)+' <span class="tag">'+esc(d.c)+(d.cr?' · '+d.cr+' cr':'')+'</span></span><button class="b o sm" data-nlan="'+sem+'|'+d.c+'">Lançar notas</button></div>').join('')+'</div>':'')+
  (!A.length&&!cods.length?'<div class="empty">Nenhuma disciplina registrada em '+sem+'. Marque o semestre de conclusão das disciplinas no Plano de estudos.</div>':'')}
function vNotas(){const C=S.courses||[],ps=nSemV();
 return '<h2>Notas</h2><p class="mut">Preencha direto na tabela: peso em %, nota de 0 a 10. Pelo Regimento da EQ (art. 54), média ≥ 7,0 aprova; entre 3,0 e 7,0 vai a exame final; abaixo de 3,0 reprova. <a href="#" data-go="normas">Ver regras</a></p>'+
  crDash()+semChips()+
  (ps?nPast(ps):C.length?'<div class="nt-grid">'+C.map(nCard).join('')+'</div>':'<div class="empty">Cadastre disciplinas na aba Aulas ou escolha as que está cursando no Plano de estudos.</div>')}
function bindNotas(){if(S.tab!='notas')return;const fc=S._nf;S._nf=null;
 const find=k=>{const[ci,ai]=k.split('|');const c=nAll().find(x=>x.id==ci);return[c,c&&c.av.find(a=>a.id==ai)]};
 const keep=()=>{const e=document.activeElement,k=e&&['nk','nex','nd','nt','nadd','nmod','nopen'].find(x=>e.dataset&&e.dataset[x]);S._nf=k?{k:k+':'+e.dataset[k]}:null};
 q('[data-nk]',i=>i.onchange=()=>{const[c,a]=find(i.dataset.nk),f=i.dataset.nk.split('|')[2];if(!a)return;let v=i.value.trim().replace(',','.');
  if(f=='n')a.n=v||'Avaliação';else{v=v===''?'':+v;if(v!==''&&(isNaN(v)||v<0)){i.classList.add('bad');return}
   if(f=='w')a.w=v===''?0:Math.min(100,v);else a.g=v===''?'':Math.min(avType(a)=='extra'?5:10,v)}
  save();setTimeout(()=>{keep();render()},0)});
 q('[data-nex]',i=>i.onchange=()=>{const c=nAll().find(x=>x.id==i.dataset.nex);const v=i.value.trim().replace(',','.');c.ex=v===''||isNaN(+v)?'':Math.min(10,Math.max(0,+v));save();setTimeout(()=>{keep();render()},0)});
 q('[data-nt]',s=>s.onchange=()=>{const[c,a]=find(s.dataset.nt);a.t=s.value;if(a.t=='extra'){a.w=0;if(a.g!==''&&a.g>5)a.g=''}save();render()});
 q('[data-nd]',b=>b.onclick=()=>{const[c,a]=find(b.dataset.nd);if((a.g!==''&&a.g!=null)&&!confirm('Remover '+(a.n||'esta avaliação')+'?'))return;c.av=c.av.filter(x=>x!=a);save();render()});
 q('[data-nadd]',b=>b.onclick=()=>{const[ci,t]=b.dataset.nadd.split('|'),c=nAll().find(x=>x.id==ci),n=c.av.filter(a=>avType(a)==t).length+1;
  const a={id:uid()+Math.floor(Math.random()*1e4),t,n:t=='prova'?'P'+n:t=='extra'?'Ponto extra':AVT[t][0]+' '+n,w:t=='extra'?0:t=='prova'?40:10,g:''};c.av.push(a);S.nOpen=S.nOpen||{};S.nOpen[c.id]=true;save();render();
  const el=document.querySelector('[data-nk="'+c.id+'|'+a.id+'|n"]');if(el){el.focus();el.select()}});
 q('[data-nmod]',b=>b.onclick=()=>{const c=nAll().find(x=>x.id==b.dataset.nmod),u=()=>uid()+Math.floor(Math.random()*1e4);c.av.push({id:u(),t:'prova',n:'P1',w:40,g:''},{id:u(),t:'prova',n:'P2',w:40,g:''},{id:u(),t:'trab',n:'Trabalhos',w:20,g:''});save();render()});
 q('[data-nob]',t=>{const c=nAll().find(x=>x.id==t.dataset.nob);let tm;t.oninput=()=>{c.nobs=t.value;t.rows=Math.min(6,Math.max(2,t.value.split('\n').length));clearTimeout(tm);tm=setTimeout(save,600)};t.onchange=()=>{c.nobs=t.value.trim();save()}});
 q('[data-nsem]',b=>b.onclick=()=>{S.nSem=b.dataset.nsem==curSem()?'':b.dataset.nsem;save();render()});
 q('[data-nlan]',b=>b.onclick=()=>{const[sem,cd]=b.dataset.nlan.split('|'),d=PM[cd]||OPM[cd]||{n:cd};S.arch=S.arch||[];const c={id:uid()+Math.floor(Math.random()*1e4),n:d.n,c:cd,p:'',r:'',sl:[],prev:0,dadas:0,falt:0,av:[],sem,arch:Date.now()};S.arch.push(c);S.nOpen=S.nOpen||{};S.nOpen[c.id]=true;save();render()});
 q('[data-crman]',b=>b.onclick=e=>{e.preventDefault();const M=S.crMan||{},bb=crBase()||{};ask('CR acumulado',[{k:'acum',l:'CR acumulado (como no SIGA)',t:'number',v:M.acum!=null?M.acum:(bb.acum!=null?bb.acum:'')},{k:'crR',l:'Créditos já cursados com nota (aprox.: some os créditos das disciplinas feitas)',t:'number',v:M.crR||(bb.crR?Math.round(bb.crR):'')},{k:'sem',l:'Até qual período? (ex.: 2026.1)',v:M.sem||bb.sem||''}],
  o=>{S.crMan={acum:o.acum===''?'':Math.min(10,Math.max(0,+String(o.acum).replace(',','.'))),crR:+String(o.crR).replace(',','.')||0,sem:SEMOK.test((o.sem||'').trim())?o.sem.trim():'',at:Date.now()}},S.crMan?()=>{delete S.crMan}:null)});
 {const on=document.querySelector('.nt-sems .on');if(on&&on.scrollIntoView)on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.clientWidth/2+on.clientWidth/2}
 q('[data-nopen]',b=>b.onclick=()=>{S.nOpen=S.nOpen||{};S.nOpen[b.dataset.nopen]=!((S.nOpen[b.dataset.nopen])!==false);save();render()});
 if(fc){const[t,k]=[fc.k.slice(0,fc.k.indexOf(':')),fc.k.slice(fc.k.indexOf(':')+1)],el=document.querySelector('[data-'+t+'="'+k+'"]');if(el){el.focus();try{el.setSelectionRange(el.value.length,el.value.length)}catch(e){}}}}
