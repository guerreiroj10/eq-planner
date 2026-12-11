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
  (()=>{const ex=num(c.ex),fin=st[2]=='exame'&&ex!==''?(m.m+ex)/2:null;return '<div class="nt-md'+(fin!=null?' fin':'')+'"><b>'+(m.m===null?'—':fmt(fin!=null?fin:m.m))+'</b><small>'+(fin!=null?'média final':st[2]=='parcial'?'média parcial':st[2]=='final'?'média final':'média')+'</small></div>'})()+'</header>'+
  '<div class="nt-prog" title="'+m.w+'% dos pesos já têm nota"><i class="d" style="width:'+pd+'%"></i><i class="p" style="width:'+Math.max(0,pw-pd)+'%"></i></div>'+
  '<p class="nt-st '+st[1]+'">'+st[0]+'</p>'+nOkRow(c)+(!open&&c.nobs?'<p class="nt-obs-r">📝 '+esc(c.nobs.length>120?c.nobs.slice(0,120)+'…':c.nobs)+'</p>':'')+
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
const nSemV=()=>{if(typeof hSel=='function'){const v=hSel();return v&&v!='all'&&v!=curSem()?v:''}const v=S.nSem;return v&&v!=curSem()&&nSems().includes(v)?v:''};
const f2=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(2).replace('.',',');
/* base do CR acumulado: último período fechado do boletim (pontos ÷ créditos requisitados) ou o que o aluno informou */
function crBase(){const cur=curSem(),H=S.crHist||{},fech=cur&&H[cur]&&H[cur].cr!=null,
  ks=Object.keys(H).filter(k=>SEMOK.test(k)&&H[k].acum!=null&&(!cur||k<cur||(fech&&k==cur))).sort(),k=ks[ks.length-1];let b=null;
 if(k){const h=H[k];/* o SIGA divide os pontos só pelos créditos que têm nota (aproveitamentos e atividades ficam fora), então o peso real é pontos ÷ CR */let crR=h.ptsAc&&h.acum?h.ptsAc/h.acum:null,est=false;
  if(crR==null){est=true;crR=PL.filter(x=>stOf(x.c)=='done').reduce((a,x)=>a+(x.cr||0),0)+(S.opt||[]).filter(o=>o.st=='done').reduce((a,o)=>a+(+o.cr||0),0)}
  b={acum:+h.acum,crR,sem:k,src:'boletim',est,fech:fech&&k==cur}}
 const M=S.crMan;if(M&&M.acum!==''&&M.acum!=null&&+M.crR>0&&(!b||(M.at||0)>(S.bolAt||0)))b={acum:+M.acum,crR:+M.crR,sem:M.sem||'',src:'informado',est:false};
 return b}
function crCalc(){const b=crBase(),C=(typeof curCourses=='function'?curCourses():S.courses)||[],G=C.map(c=>[c,nFinal(c),nCr(c)]).filter(x=>x[1]!=null),cw=G.reduce((a,x)=>a+x[2],0),
  crS=cw?G.reduce((a,x)=>a+x[1]*x[2],0)/cw:null,prev=b&&!b.fech&&crS!=null?(b.acum*b.crR+crS*cw)/(b.crR+cw):null;
 return{b,C,cw,crS,prev,fe:C.filter(nClosed).length,sit:C.map(c=>nSit(c,media(c))[1])}}
/* série do gráfico: CR do período (barras) e CRA (linha); o semestre atual entra como previsão */
function crSeries(){const H=S.crHist||{},cur=curSem(),K=crCalc();
 return nSems().map(k=>{const h=H[k]||{};let cr=h.cr!=null?+h.cr:null,ac=h.acum!=null?+h.acum:null,pj='';
  if(k==cur&&cr==null){cr=K.crS;ac=K.prev;pj='prev'}
  else if(cr==null){const A=(S.arch||[]).filter(a=>a.sem==k).map(a=>[nFinal(a),nCr(a)]).filter(x=>x[0]!=null),w=A.reduce((a,x)=>a+x[1],0);if(w){cr=A.reduce((a,x)=>a+x[0]*x[1],0)/w;pj='arch'}}
  return{k,cr,ac,pj,tipo:h.tipo||'',n:(S.arch||[]).filter(a=>a.sem==k).length+(k==cur?(S.courses||[]).length:0)}})}
function crDash(){const K=crCalc(),{b,C,cw,crS,prev,fe,sit}=K,cur=curSem(),ser=crSeries(),has=ser.filter(x=>x.cr!=null||x.ac!=null).length;
 const st='<div class="crd-c"><span class="crd-l">CR acumulado <button class="crd-e" data-crman title="Informar CR e créditos manualmente" aria-label="Informar CR manualmente">✎</button></span>'+
   (b?'<b>'+fcr(b.acum)+'</b><small>'+(b.sem?'até '+b.sem+' · ':'')+b.src+(b.est?' · créditos estimados':'')+'</small>':'<b>—</b><small><a href="#" data-crman>Informe seu CR</a> ou importe o boletim no Plano</small>')+'</div>'+
  '<div class="crd-c hl"><span class="crd-l">CRA previsto</span><b>'+(prev===null?'—':fcr(prev))+'</b><small>'+(b&&b.fech?'o boletim já traz o CR de '+cur:prev===null?(b?'lance notas para prever':'falta a base do CR acumulado'):'<i class="'+(prev-b.acum>=0?'up':'dn')+'">'+(prev-b.acum>=0?'▲ ':'▼ ')+f2(prev-b.acum)+'</i> se '+(cur||'o semestre')+' fechar assim')+'</small></div>'+
  '<div class="crd-c"><span class="crd-l">CR do semestre'+(cur?' '+cur:'')+'</span><b>'+(crS===null?'—':(fe<C.length?'≈ ':'')+fcr(crS))+'</b><small>'+(C.length?fe+' de '+C.length+' fechadas · '+cw+' créditos com nota':'sem disciplinas')+'</small></div>'+
  '<div class="crd-c"><span class="crd-l">Situação no semestre</span><div class="crd-s"><span class="ok">'+sit.filter(x=>x=='ok').length+'<small> no caminho</small></span><span class="warn">'+sit.filter(x=>x=='warn').length+'<small> abaixo de 7 / exame</small></span><span class="bad">'+sit.filter(x=>x=='bad').length+'<small> em risco</small></span></div></div>';
 return '<section class="crh'+(has<2?' nochart':'')+'" aria-label="Painel de CR">'+
  (has>=2?'<div class="crh-ch"><div class="crh-hd"><b>Evolução do CRA</b><span class="crh-lg"><i class="l"></i>CRA <i class="br"></i>CR do período <i class="pj"></i>previsão</span></div><div class="crh-cv" id="crch" role="group" aria-label="Gráfico do CRA por semestre. Escolha um semestre para filtrar as notas."></div><p class="crh-tip">Passe o cursor para ver o CRA de cada semestre; clique para ver as notas daquele período.</p></div>':'')+
  '<div class="crh-st">'+st+'</div>'+(b&&b.est?'<p class="crd-n">Os créditos já cursados foram estimados pelo Plano. Importe o boletim de novo para o cálculo exato.</p>':'')+'</section>'}
function drawCR(){const el=document.getElementById('crch');if(!el)return;const ser=crSeries(),cur=curSem(),sel=(typeof hSel=='function'&&hSel()=='all')?'':(nSemV()||cur),n=ser.length;
 const vals=ser.flatMap(x=>[x.cr,x.ac]).filter(v=>v!=null);if(!vals.length)return;
 let lo=Math.max(0,Math.floor(Math.min(...vals)-.4)),hi=Math.min(10,Math.ceil(Math.max(...vals)+.2));if(hi-lo<2){lo=Math.max(0,hi-2)}
 const cw=el.clientWidth||600,mob=cw<520,H=mob?170:200,pl=28,pr=10,pt=14,pb=24,colW=Math.max(mob?22:44,(cw-pl-pr)/n),W=Math.max(cw,pl+pr+colW*n),
  X=i=>pl+colW*i+colW/2,Y=v=>pt+(hi-v)/(hi-lo)*(H-pt-pb),bw=Math.min(26,colW*.5),fx=v=>fcr(v);
 let g='<defs><linearGradient id="crg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--teal)" stop-opacity=".28"/><stop offset="1" stop-color="var(--teal)" stop-opacity="0"/></linearGradient><pattern id="crhatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--line)" stroke-width="2"/></pattern></defs>';
 for(let t=lo;t<=hi;t++)g+='<line class="gl" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(t)+'" y2="'+Y(t)+'"/><text class="yl" x="'+(pl-6)+'" y="'+(Y(t)+3.5)+'" text-anchor="end">'+t+'</text>';
 if(7>lo&&7<hi)g+='<line class="g7" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(7)+'" y2="'+Y(7)+'"/>';
 ser.forEach((x,i)=>{const on=x.k==sel;
  if(on)g+='<rect class="selb" x="'+(X(i)-colW/2+2)+'" y="'+(pt-6)+'" width="'+(colW-4)+'" height="'+(H-pt-pb+6)+'" rx="8"/>';
  if(x.cr==null&&x.tipo)g+='<rect x="'+(X(i)-bw/2)+'" y="'+pt+'" width="'+bw+'" height="'+(H-pt-pb)+'" fill="url(#crhatch)" rx="4"/><text class="int" x="'+X(i)+'" y="'+(H-pb-6)+'" text-anchor="middle">'+(x.tipo=='Intercâmbio'?'INT':x.tipo.slice(0,4).toUpperCase())+'</text>';
  if(x.cr!=null)g+='<rect class="crb'+(x.pj?' pj':'')+(x.cr<5?' lo':'')+'" x="'+(X(i)-bw/2)+'" y="'+Y(x.cr)+'" width="'+bw+'" height="'+Math.max(1,H-pb-Y(x.cr))+'" rx="4"/>';
  if(i%Math.ceil(n/(mob?6:14))==0||i==n-1||on)g+='<text class="xl'+(on?' on':'')+'" x="'+X(i)+'" y="'+(H-6)+'" text-anchor="middle">'+x.k.replace(/^20/,'')+'</text>'});
 const P=ser.map((x,i)=>x.ac!=null?[X(i),Y(x.ac),x.pj=='prev']:null).filter(Boolean),R=P.filter(p=>!p[2]);
 if(R.length>1)g+='<path class="area" d="M'+R[0][0]+','+(H-pb)+' L'+R.map(p=>p[0]+','+p[1]).join(' L')+' L'+R[R.length-1][0]+','+(H-pb)+' Z"/><polyline class="ln" points="'+R.map(p=>p[0]+','+p[1]).join(' ')+'"/>';
 const pv=P.find(p=>p[2]);if(pv&&R.length)g+='<line class="ln pj" x1="'+R[R.length-1][0]+'" y1="'+R[R.length-1][1]+'" x2="'+pv[0]+'" y2="'+pv[1]+'"/>';
 P.forEach(p=>g+='<circle class="pt'+(p[2]?' pj':'')+'" cx="'+p[0]+'" cy="'+p[1]+'" r="'+(p[2]?4:3.4)+'"/>');
 ser.forEach((x,i)=>{const lab=x.k+(x.k==cur?' (atual)':'')+': '+(x.ac!=null?'CRA '+(x.pj=='prev'?'previsto ':'')+fx(x.ac):'sem CRA')+(x.cr!=null?', CR do período '+fx(x.cr):x.tipo?', '+x.tipo:'');
  g+='<rect class="hit" data-ck="'+x.k+'" data-i="'+i+'" tabindex="0" role="button" aria-pressed="'+(x.k==sel)+'" aria-label="'+esc(lab)+'" x="'+(X(i)-colW/2)+'" y="0" width="'+colW+'" height="'+H+'"/>'});
 el.innerHTML='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">'+g+'</svg><div class="crh-tt" hidden></div>';
 const tt=el.querySelector('.crh-tt'),show=r=>{const x=ser[+r.dataset.i],i=+r.dataset.i;
   tt.innerHTML='<b>'+x.k+(x.k==cur?' · atual':'')+'</b>'+(x.ac!=null?'<span>CRA'+(x.pj=='prev'?' previsto':'')+' <b>'+fx(x.ac)+'</b></span>':'')+(x.cr!=null?'<span>CR do período'+(x.pj=='prev'?' (parcial)':x.pj=='arch'?' (pelas notas lançadas)':'')+' <b>'+fx(x.cr)+'</b></span>':'')+(x.tipo?'<span>'+esc(x.tipo)+'</span>':'')+(x.cr==null&&x.ac==null&&!x.tipo?'<span>sem dados de CR</span>':'')+(x.n?'<span>'+x.n+' disciplina'+(x.n>1?'s':'')+' com notas</span>':'');
   tt.hidden=false;const sl=el.scrollLeft;tt.style.left=Math.max(sl+4,Math.min(sl+el.clientWidth-tt.offsetWidth-4,X(i)-tt.offsetWidth/2))+'px';tt.style.top=Math.max(0,(x.ac!=null?Y(x.ac):x.cr!=null?Y(x.cr):pt)-tt.offsetHeight-12)+'px'},
  pick=r=>{S.nSem='';S.hSem=r.dataset.ck==cur?'':r.dataset.ck;S._crf=r.dataset.ck;save();render()};
 el.querySelectorAll('.hit').forEach(r=>{r.onmouseenter=()=>show(r);r.onfocus=()=>show(r);r.onmouseleave=()=>{if(document.activeElement!=r)tt.hidden=true};r.onblur=()=>tt.hidden=true;r.onclick=()=>pick(r);
  r.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();pick(r)}else if(e.key=='ArrowRight'||e.key=='ArrowLeft'){e.preventDefault();const nx=el.querySelector('.hit[data-i="'+(+r.dataset.i+(e.key=='ArrowRight'?1:-1))+'"]');if(nx)nx.focus()}}});
 const si=ser.findIndex(x=>x.k==sel);if(W>cw&&si>=0)el.scrollLeft=X(si)-cw/2;
 if(S._crf){const f=el.querySelector('.hit[data-ck="'+S._crf+'"]');S._crf=null;if(f)f.focus({preventScroll:true})}
 if(!window._crRz){window._crRz=1;let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{if(S.tab=='notas')drawCR()},150)})}}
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
  crDash()+(crSeries().filter(x=>x.cr!=null||x.ac!=null).length>=2?'':semChips())+
  (ps?nPast(ps):C.length?'<div class="nt-grid">'+C.map(nCard).join('')+'</div>':'<div class="empty">Cadastre disciplinas na aba Aulas ou escolha as que está cursando no Plano de estudos.</div>')}
function bindNotas(){if(S.tab!='notas')return;if(nSyncOk()){save();render();return}
 if(S._nOkMsg&&S._nOkMsg.length){const L=S._nOkMsg;S._nOkMsg=null;nOkToast(L)}
 const fc=S._nf;S._nf=null;
 q('[data-nok]',i=>i.onchange=()=>{const c=nAll().find(x=>x.id==i.dataset.nok);if(!c)return;const v=i.checked;
  if(v===nOkAuto(c))delete c.okM;else c.okM=v;
  if(c.c&&nNow(c)){const P=planSt(c.c);if(P){if(v&&P.st=='doing'){nPlanSet(c,'done');c.autoOk=1}else if(!v&&P.st=='done'){nPlanSet(c,'doing');delete c.autoOk}}}
  save();render()});
 q('[data-nokr]',b=>b.onclick=()=>{const c=nAll().find(x=>x.id==b.dataset.nokr);if(!c)return;delete c.okM;
  if(c.c&&nNow(c)){const P=planSt(c.c);if(P){if(nOkAuto(c)&&P.st=='doing'){nPlanSet(c,'done');c.autoOk=1}else if(!nOkAuto(c)&&P.st=='done'){nPlanSet(c,'doing');delete c.autoOk}}}
  save();render()});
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
 drawCR();
 {const on=document.querySelector('.nt-sems .on');if(on&&on.scrollIntoView)on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.clientWidth/2+on.clientWidth/2}
 q('[data-nopen]',b=>b.onclick=()=>{S.nOpen=S.nOpen||{};S.nOpen[b.dataset.nopen]=!((S.nOpen[b.dataset.nopen])!==false);save();render()});
 if(fc){const[t,k]=[fc.k.slice(0,fc.k.indexOf(':')),fc.k.slice(fc.k.indexOf(':')+1)],el=document.querySelector('[data-'+t+'="'+k+'"]');if(el){el.focus();try{el.setSelectionRange(el.value.length,el.value.length)}catch(e){}}}}

/* Aprovação reconhecida pelas notas: com média final suficiente (≥ 7,0 direto, ou ≥ 5,0 depois do exame) a disciplina
   passa de Cursando para Concluída no Plano de estudos. O check do cartão cobre as exceções (c.okM: true = concluída à mão,
   false = não concluir mesmo com nota). c.autoOk marca o que o app mudou, para desfazer se a nota mudar. */
function nOkAuto(c){const m=media(c),st=nSit(c,m);return st[1]=='ok'&&(st[2]=='final'||st[2]=='exame')}
function nOk(c){return c.okM===true||(c.okM!==false&&nOkAuto(c))}
function nNow(c){const cur=curSem();return !!cur&&(hLive(c)||hSemC(c)==cur)}
function nPlanSet(c,st){const cur=curSem(),P=planSt(c.c);if(!P)return false;
 if(P.opt){P.opt.st=st;if(st=='done')P.opt.sem=SEMOK.test(P.opt.sem||'')?P.opt.sem:cur;else if(P.opt.sem==cur)delete P.opt.sem;return true}
 const k=P.key||(PM[c.c]?c.c:Object.keys(S.erPick||{}).find(x=>S.erPick[x]==c.c));if(!k)return false;
 const old=stOf(k);S.pst=S.pst||{};S.psem=S.psem||{};S.pst[k]=st;
 if(st=='done'){if(!SEMOK.test(S.psem[k]||''))S.psem[k]=cur;semRecord(k,'done','doing')}else{if(S.psem[k]==cur)delete S.psem[k];semRecord(k,'doing',old)}return true}
function nSyncOk(){if(typeof planSt!='function'||!curSem())return false;let ch=false;
 nAll().forEach(c=>{if(!c.c||!nNow(c))return;const P=planSt(c.c);if(!P)return;const ok=nOk(c);
  if(ok&&P.st=='doing'){if(nPlanSet(c,'done')){c.autoOk=1;ch=true;S._nOkMsg=(S._nOkMsg||[]).concat(c.n)}}
  else if(!ok&&c.autoOk&&P.st=='done'){nPlanSet(c,'doing');delete c.autoOk;ch=true}});
 return ch}
function nOkRow(c){if(!c.c&&c.okM==null&&!nOkAuto(c))return '';
 const P=typeof planSt=='function'&&c.c?planSt(c.c):null,ok=nOk(c)||(P&&P.st=='done'&&nNow(c)),man=c.okM!=null&&c.okM!==nOkAuto(c);
 const why=man?(c.okM?'Marcada à mão como concluída.':'Marcada à mão: não concluir, mesmo com a nota.')+' <button class="lnk" data-nokr="'+c.id+'">Voltar ao automático</button>'
  :ok?(nOkAuto(c)?'Reconhecida pelas notas'+(P?' e marcada como Concluída no Plano de estudos.':'.'):'Concluída no Plano de estudos.')
  :'Vira Concluída sozinha quando a média final aprovar. Marque à mão se o professor usar outro critério.';
 return '<div class="nt-ok'+(ok?' on':'')+'"><label><input type="checkbox" data-nok="'+c.id+'"'+(ok?' checked':'')+'> <b>Concluída</b></label><span>'+why+'</span></div>'}
function nOkToast(L){const d=document.createElement('div');d.className='nt-toast';d.setAttribute('role','status');
 d.innerHTML='🎉 <b>'+esc(L.length>1?L.length+' disciplinas concluídas':L[0]+' concluída')+'</b><span>Aprovação reconhecida pelas notas e marcada no Plano de estudos.</span>';
 document.body.appendChild(d);setTimeout(()=>d.classList.add('out'),4200);setTimeout(()=>d.remove(),4800)}
