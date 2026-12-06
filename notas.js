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
   '<td class="r ct">'+(ex?(a.g!==''&&a.g!=null?'+'+fmt(+a.g):'—'):ct===null?'<span class="mut">a sair</span>':fmt(ct))+'</td>'+
   '<td><button class="x" data-nd="'+c.id+'|'+a.id+'" aria-label="Remover '+esc(a.n||'avaliação')+'">✕</button></td></tr>'};
 const pw=Math.min(100,m.tot||0),pd=Math.min(100,m.w);
 return '<article class="card nt-card '+st[1]+'"><header class="nt-h"><button class="nt-tg" data-nopen="'+c.id+'" aria-expanded="'+open+'"><span class="nt-nm"><small>'+esc(c.c||'')+(c.p?' · Prof. '+esc(c.p):'')+'</small><b>'+esc(c.n)+'</b></span></button>'+
  '<div class="nt-md"><b>'+(m.m===null?'—':fmt(m.m))+'</b><small>'+(st[2]=='parcial'?'média parcial':st[2]=='final'||st[2]=='exame'?'média':'média')+'</small></div></header>'+
  '<div class="nt-prog" title="'+m.w+'% dos pesos já têm nota"><i class="d" style="width:'+pd+'%"></i><i class="p" style="width:'+Math.max(0,pw-pd)+'%"></i></div>'+
  '<p class="nt-st '+st[1]+'">'+st[0]+'</p>'+
  (open?'<div class="nt-tw"><table class="nt-t"><thead><tr><th>Tipo</th><th>Avaliação</th><th class="r">Peso</th><th class="r">Nota</th><th class="r">Vale</th><th><span class="sr">Remover</span></th></tr></thead><tbody>'+
   (reg.length?reg.map(row).join(''):'<tr><td colspan="6" class="mut nt-empty">Nenhuma avaliação. Use os botões abaixo ou o modelo P1 40% · P2 40% · Trabalhos 20%.</td></tr>')+
   (ext.length?'<tr class="nt-sep"><td colspan="6">Pontos extras (somam direto na média, até 10)</td></tr>'+ext.map(row).join(''):'')+
   '</tbody><tfoot><tr><td colspan="2">Total'+(m.tot&&m.tot!=100?' <span class="warn">· os pesos somam '+m.tot+'%</span>':'')+'</td><td class="r">'+(m.tot||0)+'%</td><td class="r">'+(m.base===null?'—':fmt(m.base))+'</td><td class="r ct">'+(m.ex?'+'+fmt(m.ex):'')+'</td><td></td></tr></tfoot></table></div>'+
   (st[2]=='exame'?'<div class="nt-ex"><label>Nota do exame final '+cell(c.ex===undefined?Object.assign(c,{ex:''}):c,'ex','Exame','64px').replace('data-nk="'+c.id+'|'+c.id+'|ex"','data-nex="'+c.id+'"')+'</label><span class="mut">Nota final = (média + exame) ÷ 2; aprova com 5,0.</span></div>':'')+
   (nNeed(m)?'<p class="nt-need">'+nNeed(m)+'</p>':'')+
   '<div class="nt-add">'+[['prova','+ Prova'],['trab','+ Trabalho'],['lista','+ Lista'],['extra','+ Ponto extra']].map(([k,l])=>'<button class="b o sm" data-nadd="'+c.id+'|'+k+'">'+l+'</button>').join('')+(reg.length?'':'<button class="b g sm" data-nmod="'+c.id+'">Usar modelo</button>')+'</div>':'')+'</article>'}
function vNotas(){const C=S.courses||[],ms=C.map(c=>[c,media(c)]),com=ms.filter(x=>x[1].m!==null),sit=ms.map(([c,m])=>nSit(c,m)[1]);
 const cr=com.length?com.reduce((a,[c,m])=>a+m.m*((PM[c.c]||{}).cr||4),0)/com.reduce((a,[c])=>a+((PM[c.c]||{}).cr||4),0):null;
 return '<h2>Notas</h2><p class="mut">Preencha direto na tabela: peso em %, nota de 0 a 10. Pelo Regimento da EQ (art. 54), média ≥ 7,0 aprova; entre 3,0 e 7,0 vai a exame final; abaixo de 3,0 reprova. <a href="#" data-go="normas">Ver regras</a></p>'+
  (C.length?'<div class="nt-sum"><div><b>'+(cr===null?'—':fmt(cr))+'</b><span>média do semestre, ponderada por créditos</span></div><div class="ok"><b>'+sit.filter(x=>x=='ok').length+'</b><span>no caminho ou aprovadas</span></div><div class="warn"><b>'+sit.filter(x=>x=='warn').length+'</b><span>abaixo de 7,0 ou em exame</span></div><div class="bad"><b>'+sit.filter(x=>x=='bad').length+'</b><span>em risco</span></div></div>'+
   '<div class="nt-grid">'+C.map(nCard).join('')+'</div>':'<div class="empty">Cadastre disciplinas na aba Aulas ou escolha as que está cursando no Plano de estudos.</div>')}
function bindNotas(){if(S.tab!='notas')return;const fc=S._nf;S._nf=null;
 const find=k=>{const[ci,ai]=k.split('|');const c=S.courses.find(x=>x.id==ci);return[c,c&&c.av.find(a=>a.id==ai)]};
 const keep=()=>{const e=document.activeElement,k=e&&['nk','nex','nd','nt','nadd','nmod','nopen'].find(x=>e.dataset&&e.dataset[x]);S._nf=k?{k:k+':'+e.dataset[k]}:null};
 q('[data-nk]',i=>i.onchange=()=>{const[c,a]=find(i.dataset.nk),f=i.dataset.nk.split('|')[2];if(!a)return;let v=i.value.trim().replace(',','.');
  if(f=='n')a.n=v||'Avaliação';else{v=v===''?'':+v;if(v!==''&&(isNaN(v)||v<0)){i.classList.add('bad');return}
   if(f=='w')a.w=v===''?0:Math.min(100,v);else a.g=v===''?'':Math.min(avType(a)=='extra'?5:10,v)}
  save();setTimeout(()=>{keep();render()},0)});
 q('[data-nex]',i=>i.onchange=()=>{const c=S.courses.find(x=>x.id==i.dataset.nex);const v=i.value.trim().replace(',','.');c.ex=v===''||isNaN(+v)?'':Math.min(10,Math.max(0,+v));save();setTimeout(()=>{keep();render()},0)});
 q('[data-nt]',s=>s.onchange=()=>{const[c,a]=find(s.dataset.nt);a.t=s.value;if(a.t=='extra'){a.w=0;if(a.g!==''&&a.g>5)a.g=''}save();render()});
 q('[data-nd]',b=>b.onclick=()=>{const[c,a]=find(b.dataset.nd);if((a.g!==''&&a.g!=null)&&!confirm('Remover '+(a.n||'esta avaliação')+'?'))return;c.av=c.av.filter(x=>x!=a);save();render()});
 q('[data-nadd]',b=>b.onclick=()=>{const[ci,t]=b.dataset.nadd.split('|'),c=S.courses.find(x=>x.id==ci),n=c.av.filter(a=>avType(a)==t).length+1;
  const a={id:uid()+Math.floor(Math.random()*1e4),t,n:t=='prova'?'P'+n:t=='extra'?'Ponto extra':AVT[t][0]+' '+n,w:t=='extra'?0:t=='prova'?40:10,g:''};c.av.push(a);S.nOpen=S.nOpen||{};S.nOpen[c.id]=true;save();render();
  const el=document.querySelector('[data-nk="'+c.id+'|'+a.id+'|n"]');if(el){el.focus();el.select()}});
 q('[data-nmod]',b=>b.onclick=()=>{const c=S.courses.find(x=>x.id==b.dataset.nmod),u=()=>uid()+Math.floor(Math.random()*1e4);c.av.push({id:u(),t:'prova',n:'P1',w:40,g:''},{id:u(),t:'prova',n:'P2',w:40,g:''},{id:u(),t:'trab',n:'Trabalhos',w:20,g:''});save();render()});
 q('[data-nopen]',b=>b.onclick=()=>{S.nOpen=S.nOpen||{};S.nOpen[b.dataset.nopen]=!((S.nOpen[b.dataset.nopen])!==false);save();render()});
 if(fc){const[t,k]=[fc.k.slice(0,fc.k.indexOf(':')),fc.k.slice(fc.k.indexOf(':')+1)],el=document.querySelector('[data-'+t+'="'+k+'"]');if(el){el.focus();try{el.setSelectionRange(el.value.length,el.value.length)}catch(e){}}}}
