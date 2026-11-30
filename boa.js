/* Importar o BOA (Boletim de Orientação Acadêmica) em PDF.
   O arquivo é lido só no navegador do aluno, com o pdf.js (vendor/pdfjs, licença Apache 2.0); nada do PDF é enviado.
   Guardamos apenas a situação de cada disciplina (concluída, cursando, pendente); nome, matrícula e notas são descartados. */
const PDFJS_BASE=(()=>{try{return new URL('vendor/pdfjs/',document.baseURI).href}catch(e){return 'vendor/pdfjs/'}})();
const PDFJS_CDN='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
async function pdfLib(){let lib,base=PDFJS_BASE;try{lib=await import(base+'pdf.min.mjs')}catch(e){base=PDFJS_CDN;lib=await import(base+'pdf.min.mjs')}lib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';return lib}
async function boaLines(file){const lib=await pdfLib(),doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise,out=[];
 for(let p=1;p<=doc.numPages;p++){const pg=await doc.getPage(p),tc=await pg.getTextContent(),rows=[];
  /* o BOA vem em paisagem com o texto girado: aí a linha é dada por e (x) e a coluna por f (y) */
  tc.items.forEach(it=>{const s=(it.str||'').trim();if(!s)return;const m=it.transform,rot=Math.abs(m[1])>Math.abs(m[0]),y=rot?-m[4]:m[5],x=rot?m[5]:m[4];
   let r=rows.find(r=>Math.abs(r.y-y)<2.5);if(!r){r={y,t:[]};rows.push(r)}r.t.push({x,s})});
  rows.sort((a,b)=>b.y-a.y).forEach(r=>{r.t.sort((a,b)=>a.x-b.x);out.push(r.t.map(t=>t.s))})}
 return out}
const BCODE=/^[A-Z]{3}[A-Z0-9]{3}$/,isCode=s=>BCODE.test(s)&&/\d/.test(s);
function parseBOA(lines){const R={versao:'',ob:{},er:{},opt:[],nexp:[],resumo:{},ok:false};let sec='',grp=0;
 const flat=lines.map(t=>t.join(' '));
 flat.forEach((l,i)=>{if(/BOLETIM DE ORIENTA/.test(l))R.ok=true;const v=l.match(/(\d{4}\/[12])\b/);if(!R.versao&&v&&/Vers/.test(flat[i-1]||''))R.versao=v[1]});
 lines.forEach((t,i)=>{const l=flat[i];
  if(/Atividades Acad[êe]micas Obrigat/.test(l)){sec='ob';return}
  if(/Optativas \(Escolha Restrita\)/.test(l)){sec='er';return}
  if(/Atividades Acad[êe]micas Optativas/.test(l)){sec='opt';return}
  if(/Cursadas e N[ãa]o Explicitadas/.test(l)){sec='nexp';return}
  if(/Total de Livre Escolha|Observa[çc][õo]es Finais|Relat[óo]rio de Extens/.test(l)){sec='';return}
  if(/^Resumo$/.test(l.trim())){sec='res';return}
  if(sec=='er'){const g=l.match(/^Grupo (\d)/);if(g){grp=+g[1];return}}
  if(sec=='res'){const m=l.match(/^(Obrigat[óo]rias|Escolha condicionada|Escolha Restrita - Grupo (\d)|Livre escolha|Extens[ãa]o)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
   if(m){const k=/^Obrig/.test(m[1])?'ob':/condic/.test(m[1])?'cond':/Grupo/.test(m[1])?'g'+m[2]:/Livre/.test(m[1])?'livre':'ext';R.resumo[k]={tot:+m[3],totH:+m[4],done:+m[5],doneH:+m[6]}}return}
  if(!isCode(t[0]))return;
  const codes=t.filter(isCode),cur=t.some(s=>/^Cursando$/i.test(s)),st=cur?'doing':codes.length>=2?'done':'todo';
  if(sec=='ob')R.ob[t[0]]=st;
  else if(sec=='er'&&grp){if(st!='todo'||!R.er[grp])R.er[grp]=st=='todo'?R.er[grp]:{c:t[0],st}}
  else if(sec=='opt'){if(st!='todo')R.opt.push({c:t[0],st})}
  else if(sec=='nexp'){const nums=t.slice(1).filter(s=>/^\d+(\.\d+)?$/.test(s));const name=t.slice(1).filter(s=>!/^\d+(\.\d+)?$/.test(s));R.nexp.push({c:t[0],n:name[0]||t[0],cr:+(nums[0]||0),ch:+(nums[1]||0)})}});
 return R}
const ERSLOT={1:'CDR001',2:'ER2',3:'PROJ'};
function boaCalc(R){const crOf=c=>PM[c]?PM[c].cr:0;let ob=0,er={},cond=0,ext=0;
 Object.entries(R.ob).forEach(([c,st])=>{if(st=='done'&&PM[c]&&!ERG[c])ob+=crOf(c)});
 [1,2,3].forEach(g=>{const x=R.er[g];er[g]=x&&x.st=='done'?ERG[ERSLOT[g]].cr:0});
 R.opt.forEach(o=>{const k=OPM[o.c];if(!k||o.st!='done')return;if(k.k=='ext')ext+=k.ch;else cond+=k.cr});
 const nx=R.nexp.reduce((a,o)=>a+o.cr,0);return{ob,er,cond,livre:nx+Math.max(0,cond-12),ext}}
function boaPick(){const i=document.createElement('input');i.type='file';i.accept='application/pdf,.pdf';i.style.display='none';document.body.appendChild(i);
 i.onchange=async()=>{const f=i.files[0];i.remove();if(!f)return;const d=crDlg();d.innerHTML='<div class="wz"><b>Lendo o BOA…</b><p class="mut">O arquivo é lido aqui no seu navegador; nada é enviado.</p><div class="bar"><i style="width:60%"></i></div></div>';if(!d.open)d.showModal();
  try{const R=parseBOA(await boaLines(f));boaPreview(R)}catch(e){d.innerHTML='<form method="dialog" class="wz"><b>Não consegui ler esse PDF</b><p class="mut">'+esc(e.message||String(e))+'</p><p>Baixe o BOA de novo no SIGA (Boletim de Orientação Acadêmica, em PDF) e tente outra vez.</p><div class="sub"><button class="b o" value="x">Fechar</button></div></form>'}};
 i.click()}
function boaPreview(R){const d=crDlg(),n=Object.keys(R.ob).length;
 if(!R.ok||n<10){d.innerHTML='<form method="dialog" class="wz"><b>Esse arquivo não parece um BOA</b><p class="mut">Use o Boletim de Orientação Acadêmica em PDF, baixado no SIGA. Histórico escolar e outros documentos não servem.</p><div class="sub"><button class="b o" value="x">Fechar</button></div></form>';return}
 const C=boaCalc(R),rs=R.resumo,cnt=s=>Object.values(R.ob).filter(v=>v==s).length,doing=Object.keys(R.ob).filter(c=>R.ob[c]=='doing'&&PM[c]);
 const ck=(site,boa)=>boa==null?'<td class="mut">—</td>':'<td>'+boa+'</td>',mk=(site,boa)=>boa==null?'':site==boa?' <span class="ok">✓</span>':' <span class="warn">≠</span>';
 const rows=[['Obrigatórias',C.ob,rs.ob&&rs.ob.done,'cr'],['Escolha restrita · grupo 1',C.er[1],rs.g1&&rs.g1.done,'cr'],['Escolha restrita · grupo 2',C.er[2],rs.g2&&rs.g2.done,'cr'],['Escolha restrita · grupo 3',C.er[3],rs.g3&&rs.g3.done,'cr'],['Optativas (condicionada)',C.cond,rs.cond&&rs.cond.done,'cr'],['Livre escolha',C.livre,rs.livre&&rs.livre.done,'cr'],['Extensão',C.ext,rs.ext&&rs.ext.doneH,'h']];
 const bad=rows.some(r=>r[2]!=null&&r[1]!=r[2]);
 d.innerHTML='<form method="dialog" class="wz"><div class="row"><b>Importar o BOA</b><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
  (R.versao&&R.versao!='2010/2'?'<p class="gp-warn">Seu BOA é da versão curricular '+esc(R.versao)+'. O EQ Planner tem a grade da versão 2010/2, então algumas disciplinas podem não ser reconhecidas.</p>':'')+
  '<p>Encontrei <b>'+cnt('done')+' obrigatórias concluídas</b>, <b>'+cnt('doing')+' cursando</b> e '+cnt('todo')+' pendentes; '+R.opt.length+' optativas ou atividades e '+R.nexp.length+' disciplinas não explicitadas.</p>'+
  (doing.length?'<p class="mut">Cursando agora: '+doing.map(c=>esc(PM[c].n)).join(', ')+'.</p>':'')+
  '<table class="boa-t"><thead><tr><th>Categoria</th><th>Cumprido no BOA</th><th>No site após importar</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r[0]+'</td>'+ck(r[1],r[2])+'<td><b>'+r[1]+' '+r[3]+'</b>'+mk(r[1],r[2])+'</td></tr>').join('')+'</tbody></table>'+
  (bad?'<p class="gp-warn">Alguns totais não bateram com o resumo do BOA. Pode ser equivalência ou disciplina fora da grade 2010/2; confira em Créditos depois de importar.</p>':'<p class="ok" style="margin:8px 0 0">Todos os totais conferem com o resumo do BOA.</p>')+
  '<p class="mut">Isto substitui o que você marcou na grade (concluídas, cursando, pendentes) e as optativas importadas antes. Lançamentos feitos à mão continuam. Nome, matrícula e notas do BOA não são guardados. O BOA não informa em que semestre você concluiu cada disciplina; depois você pode informar no Plano.</p>'+
  ((S.opt||[]).some(o=>!o.c&&/sem detalhe/.test(o.n))?'<label class="ck"><input type="checkbox" id="boarm" checked> Remover os créditos de eletivas lançados antes sem detalhe (o BOA já traz cada um)</label>':'')+
  '<div class="sub" style="margin-top:10px"><button type="button" class="b g" id="boaok">Importar</button><button class="b o" value="x">Cancelar</button></div></form>';
 d.querySelector('#boaok').onclick=()=>{const rm=d.querySelector('#boarm');boaApply(R,{rmOld:rm?rm.checked:false});d.close();if(S.tab!='plano')go('plano');else render();
  flash('BOA importado. '+(PL.filter(x=>stOf(x.c)=='done'&&!SEMOK.test((S.psem||{})[x.c]||'')).length?'<a href="#" id="tsf">Informar semestres das concluídas</a>':''));const a=document.getElementById('tsf');if(a)a.onclick=e=>{e.preventDefault();openSemFix()}}}
function boaApply(R,o){credInit();const sel={};
 PL.forEach(x=>{if(ERG[x.c])return;const st=R.ob[x.c];if(st=='done'||st=='doing')sel[x.c]=st});
 [1,2,3].forEach(g=>{const x=R.er[g],slot=ERSLOT[g];if(x&&x.st!='todo'){sel[slot]=x.st;S.erPick[slot]=x.c}});
 gradeApply({sel,sem:curSem()});
 S.opt=S.opt.filter(x=>x.src!='boa'&&!(o.rmOld&&!x.c&&/sem detalhe/.test(x.n)));
 const put=(it)=>{const ex=S.opt.find(x=>x.c&&x.c==it.c);if(ex){Object.assign(ex,{st:it.st,cat:it.cat,src:'boa'});return}S.opt.push(Object.assign({id:uid()+Math.floor(Math.random()*1e4),sem:'',src:'boa'},it))};
 R.opt.forEach(x=>{const k=OPM[x.c];if(!k)return;const cat=k.k=='ext'?'ext':k.cr>0?'cond':'';if(!cat)return;put({c:k.c,n:k.n,cr:k.cr,ch:k.ch,cat,st:x.st})});
 R.nexp.forEach(x=>put({c:x.c,n:x.n,cr:x.cr,ch:x.ch,cat:'livre',st:'done'}));
 S.boaAt=Date.now();save()}
