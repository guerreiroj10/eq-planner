/* Importar o BOA (Boletim de Orientação Acadêmica) em PDF.
   O arquivo é lido só no navegador do aluno, com o pdf.js (vendor/pdfjs, licença Apache 2.0); nada do PDF é enviado.
   Do BOA guardamos a situação de cada disciplina; do boletim, também o grau (nota final) e a situação por semestre, para o histórico em Notas.
   Nome, matrícula, filiação e demais dados pessoais são descartados. */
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
function impMsg(h){const d=crDlg();d.innerHTML='<form method="dialog" class="wz">'+h+'<div class="sub" style="margin-top:10px"><button class="b o" value="x">Fechar</button></div></form>';if(!d.open)d.showModal()}
function boaPick(){const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='application/pdf,.pdf';i.style.display='none';document.body.appendChild(i);
 i.onchange=async()=>{const fs=[...i.files];i.remove();if(!fs.length)return;const d=crDlg();d.innerHTML='<div class="wz"><b>Lendo '+(fs.length>1?'os arquivos':'o arquivo')+'…</b><p class="mut">Os PDFs são lidos aqui no seu navegador; nada é enviado.</p><div class="bar"><i style="width:60%"></i></div></div>';if(!d.open)d.showModal();
  const res={bad:[]};
  try{for(const f of fs){const L=await boaLines(f),R=parseBOA(L);if(R.ok&&Object.keys(R.ob).length>=10){res.boa=R;continue}const B=parseBoletim(L);if(B.ok&&B.disc.length){res.bol=B;continue}res.bad.push(f.name)}
   if(!res.boa&&!res.bol)return impMsg('<b>Não reconheci '+(fs.length>1?'esses arquivos':'esse arquivo')+'</b><p class="mut">Use o <b>BOA</b> (Boletim de Orientação Acadêmica) e/ou o <b>Boletim</b>, ambos em PDF baixados no SIGA.</p>');
   impPreview(res)}catch(e){impMsg('<b>Não consegui ler o PDF</b><p class="mut">'+esc(e.message||String(e))+'</p><p>Baixe o documento de novo no SIGA e tente outra vez.</p>')}};
 i.click()}
function boaSection(R){const C=boaCalc(R),rs=R.resumo,cnt=s=>Object.values(R.ob).filter(v=>v==s).length,doing=Object.keys(R.ob).filter(c=>R.ob[c]=='doing'&&PM[c]);
 const mk=(site,boa)=>boa==null?'':site==boa?' <span class="ok">✓</span>':' <span class="warn">≠</span>';
 const rows=[['Obrigatórias',C.ob,rs.ob&&rs.ob.done,'cr'],['Escolha restrita · grupo 1',C.er[1],rs.g1&&rs.g1.done,'cr'],['Escolha restrita · grupo 2',C.er[2],rs.g2&&rs.g2.done,'cr'],['Escolha restrita · grupo 3',C.er[3],rs.g3&&rs.g3.done,'cr'],['Optativas (condicionada)',C.cond,rs.cond&&rs.cond.done,'cr'],['Livre escolha',C.livre,rs.livre&&rs.livre.done,'cr'],['Extensão',C.ext,rs.ext&&rs.ext.doneH,'h']];
 const bad=rows.some(r=>r[2]!=null&&r[1]!=r[2]);
 return '<h4>📄 BOA</h4>'+(R.versao&&R.versao!='2010/2'?'<p class="gp-warn">Seu BOA é da versão curricular '+esc(R.versao)+'. O EQ Planner tem a grade da versão 2010/2, então algumas disciplinas podem não ser reconhecidas.</p>':'')+
  '<p>Encontrei <b>'+cnt('done')+' obrigatórias concluídas</b>, <b>'+cnt('doing')+' cursando</b> e '+cnt('todo')+' pendentes; '+R.opt.length+' optativas ou atividades e '+R.nexp.length+' disciplinas não explicitadas.</p>'+
  (doing.length?'<p class="mut">Cursando agora: '+doing.map(c=>esc(PM[c].n)).join(', ')+'.</p>':'')+
  '<table class="boa-t"><thead><tr><th>Categoria</th><th>Cumprido no BOA</th><th>No site após importar</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+(r[2]==null?'—':r[2])+'</td><td><b>'+r[1]+' '+r[3]+'</b>'+mk(r[1],r[2])+'</td></tr>').join('')+'</tbody></table>'+
  (bad?'<p class="gp-warn">Alguns totais não bateram com o resumo do BOA. Pode ser equivalência ou disciplina fora da grade 2010/2; confira em Créditos depois de importar.</p>':'<p class="ok" style="margin:6px 0 0">Todos os totais conferem com o resumo do BOA.</p>')}
function bolSection(B){const ks=Object.keys(B.sems).filter(k=>SEMOK.test(k)).sort(),last=[...ks].reverse().find(k=>B.sems[k].acum!=null),ac=last?B.sems[last].acum:null,
  ints=ks.filter(k=>B.sems[k].tipo),ap=B.disc.filter(d=>d.sf=='AP'),aprov=ap.filter(d=>/^aprov/.test(d.sem)),nrep=Object.values(B.rep).reduce((a,b)=>a+b,0);
 return '<h4>📑 Boletim</h4><p><b>'+ks.length+' períodos</b>'+(ks.length?' ('+ks[0]+' a '+ks[ks.length-1]+')':'')+(ac!=null?', <b>CR acumulado '+ac.toFixed(1).replace('.',',')+'</b>':'')+'; '+ap.length+' aprovações com semestre'+(aprov.length?' ('+aprov.length+' por aproveitamento de créditos)':'')+'; '+nrep+' reprovaç'+(nrep==1?'ão':'ões')+'.</p>'+
  (ints.length?'<p class="mut">'+[...new Set(ints.map(k=>B.sems[k].tipo))].map(t=>t+': '+ints.filter(k=>B.sems[k].tipo==t).join(', ')).join(' · ')+(B.inter.inst?' — '+esc(B.inter.inst)+(B.inter.pais?', '+esc(B.inter.pais):''):'')+'.</p>':'')+
  '<p class="mut">Vou usar o boletim para: o semestre em que você concluiu cada disciplina, o monitor de CR por período, as reprovações e os períodos de intercâmbio ou trancamento.</p>'}
function impPreview(res){const d=crDlg();
 d.innerHTML='<form method="dialog" class="wz"><div class="row"><b>Importar Boletim e BOA</b><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
  (res.boa?boaSection(res.boa):'<p class="gp-tip">💡 Importe também o <b>BOA</b> para marcar cursando, optativas, escolha restrita e conferir os créditos por categoria.</p>')+
  (res.bol?bolSection(res.bol):'<p class="gp-tip">💡 Importe também o <b>Boletim</b> para preencher o semestre de cada disciplina e ativar o monitor de CR.</p>')+
  (res.bad.length?'<p class="gp-warn">Não reconheci: '+res.bad.map(esc).join(', ')+'.</p>':'')+
  '<p class="mut">'+(res.boa?'O BOA substitui o que você marcou na grade e as optativas importadas antes; lançamentos feitos à mão continuam. ':'')+'Nome, matrícula, CPF, filiação, documentos e professores não são guardados'+(res.bol?'; do boletim ficam os semestres, a nota final e a situação de cada disciplina, o CR por período e os períodos de intercâmbio ou trancamento':'')+'.</p>'+
  (res.boa&&(S.opt||[]).some(o=>!o.c&&/sem detalhe/.test(o.n))?'<label class="ck"><input type="checkbox" id="boarm" checked> Remover os créditos de eletivas lançados antes sem detalhe (o BOA já traz cada um)</label>':'')+
  '<div class="sub" style="margin-top:10px"><button type="button" class="b g" id="boaok">Importar</button><button type="button" class="b o" id="boamore">+ Adicionar outro PDF</button><button class="b o" value="x">Cancelar</button></div></form>';
 d.querySelector('#boamore').onclick=()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='.pdf,application/pdf';i.onchange=async()=>{for(const f of i.files){const L=await boaLines(f),R=parseBOA(L);if(R.ok&&Object.keys(R.ob).length>=10){res.boa=R;continue}const B=parseBoletim(L);if(B.ok&&B.disc.length){res.bol=B;continue}res.bad.push(f.name)}impPreview(res)};i.click()};
 d.querySelector('#boaok').onclick=()=>{const rm=d.querySelector('#boarm');if(res.boa)boaApply(res.boa,{rmOld:rm?rm.checked:false});if(res.bol)bolApply(res.bol,!!res.boa);d.close();if(S.tab!='plano')go('plano');else render();
  const miss=PL.filter(x=>stOf(x.c)=='done'&&!semKnown((S.psem||{})[x.c])).length;
  flash((res.boa&&res.bol?'BOA e boletim importados.':res.boa?'BOA importado.':'Boletim importado.')+(miss?' <a href="#" id="tsf">Informar '+miss+' semestre'+(miss>1?'s':'')+' que faltam</a>':''));const a=document.getElementById('tsf');if(a)a.onclick=e=>{e.preventDefault();openSemFix()}}}
function boaApply(R,o){credInit();const sel={};
 PL.forEach(x=>{if(ERG[x.c])return;const st=R.ob[x.c];if(st=='done'||st=='doing')sel[x.c]=st});
 [1,2,3].forEach(g=>{const x=R.er[g],slot=ERSLOT[g];if(x&&x.st!='todo'){sel[slot]=x.st;S.erPick[slot]=x.c}});
 gradeApply({sel,sem:curSem()});
 S.opt=S.opt.filter(x=>x.src!='boa'&&!(o.rmOld&&!x.c&&/sem detalhe/.test(x.n)));
 const put=(it)=>{const ex=S.opt.find(x=>x.c&&x.c==it.c);if(ex){Object.assign(ex,{st:it.st,cat:it.cat,src:'boa'});return}S.opt.push(Object.assign({id:uid()+Math.floor(Math.random()*1e4),sem:'',src:'boa'},it))};
 R.opt.forEach(x=>{const k=OPM[x.c];if(!k)return;const cat=k.k=='ext'?'ext':k.cr>0?'cond':'';if(!cat)return;put({c:k.c,n:k.n,cr:k.cr,ch:k.ch,cat,st:x.st})});
 R.nexp.forEach(x=>put({c:x.c,n:x.n,cr:x.cr,ch:x.ch,cat:'livre',st:'done'}));
 S.boaAt=Date.now();save()}

/* ---------- Boletim (histórico por período) ---------- */
/* Do boletim aproveitamos: em que semestre cada disciplina foi aprovada, o CR de cada período e o acumulado,
   a nota final e a situação de cada disciplina, as reprovações e os semestres de intercâmbio ou trancamento.
   Nome, CPF, filiação, documentos e professores são descartados na leitura. */
const EQUIV={IQF231:'IQF241',MAE125:'MAE245',MAD231:'MAD469',IQF362:'IQF351'};
const numTok=s=>/^\d{1,3}(,\d{3})*(\.\d+)?$/.test(s)?+s.replace(/,/g,''):null;
function parseBoletim(lines){const B={ok:false,sems:{},disc:[],rep:{},ativ:[],ing:'',inter:{}};let sem='',inAtiv=false,pend=null;
 lines.forEach(t=>{const l=t.join(' ');
  if(/BOLETIM N[ÃA]O OFICIAL|Nome da Disciplina\/RCC/.test(l))B.ok=true;
  const ig=l.match(/Matr[íi]cula por .* em:\s*(\d{4})\/([12])/);if(ig&&!B.ing)B.ing=ig[1]+'.'+ig[2];
  if(/Seq\s+C[óo]digo\s+Nome do RCC/.test(l)){inAtiv=true;return}
  if(inAtiv){const i=t.findIndex(isCode);if(i>=0){const ss=t.slice(i+1).filter(s=>/^\d{4}\/[12]$/.test(s));const ch=t.slice(i+1).map(numTok).filter(v=>v!=null).pop();B.ativ.push({c:t[i],ini:ss[0]?ss[0].replace('/','.'):'',fim:ss[1]?ss[1].replace('/','.'):(ss[0]||'').replace('/','.'),ch:ch||0})}return}
  const p=t[0]&&t[0].match(/^(\d{4})(?:\/([12]))?$/);
  if(p){sem=p[2]?p[1]+'.'+p[2]:'aprov '+p[1];B.sems[sem]=B.sems[sem]||{};
   const rest=t.slice(1).join(' ');const st=rest.match(/Matr[íi]cula Aluno em Int/i)?'Intercâmbio':/Tranc/i.test(rest)?'Trancamento':/Cancel/i.test(rest)?'Cancelamento':/Afast|Licen/i.test(rest)?'Afastamento':'';if(st)B.sems[sem].tipo=st}
  const mi=l.match(/(Matr[íi]cula Aluno em Int|Trancamento|Cancelamento|Afastamento)[^\d]*(\d{4})\/([12])/i);if(mi){const k=mi[2]+'.'+mi[3];B.sems[k]=B.sems[k]||{};B.sems[k].tipo=/Int/i.test(mi[1])?'Intercâmbio':mi[1][0].toUpperCase()+mi[1].slice(1).toLowerCase()}
  const pi=l.match(/Pa[íi]s:\s*(.+)$/),ii=l.match(/Institui[çc][ãa]o:\s*(.+)$/);if(ii)B.inter.inst=ii[1].replace(/\s{2,}.*/,'').trim();if(pi)B.inter.pais=pi[1].replace(/\s{2,}.*/,'').trim();
  if(/Totais:\s*no per[íi]odo/.test(l)){pend=sem;const n=t.map(numTok).filter(v=>v!=null);const cr=/\*{3}/.test(l)?null:n[n.length-1];if(sem&&B.sems[sem]){B.sems[sem].cr=cr;B.sems[sem].crR=n[0];B.sems[sem].crO=n[2];if(n.length>=4)B.sems[sem].pts=n[3]}return}
  if(/^acumulado/.test(l.trim())&&pend){const n=t.map(numTok).filter(v=>v!=null);B.sems[pend].acum=/\*{3}/.test(l)||n.length<5?(n.length>=4&&n[0]?Math.round(n[3]/n[0]*10)/10:null):n[n.length-1];B.sems[pend].crOac=n[2];if(n.length>=4){B.sems[pend].crRac=n[0];B.sems[pend].ptsAc=n[3]}pend=null;return}
  const ci=t.findIndex(isCode);if(ci<0||ci>1||!sem)return;
  const sf=t.slice(ci+1).find(s=>/^(AP|RM|RF|RFM|TR|DI|CA|IN)$/.test(s));if(!sf)return;
  const nums=t.slice(ci+1).map(numTok).filter(v=>v!=null);const g=nums.length>=5&&nums[2]>=0&&nums[2]<=10?nums[2]:null;B.disc.push({c:t[ci],sem,sf,cr:nums[0]||0,g});
  if(/^R/.test(sf))B.rep[t[ci]]=(B.rep[t[ci]]||0)+1});
 return B}

const semKnown=v=>SEMOK.test(v||'')||/^aprov \d{4}$/.test(v||'');
function bolTarget(c){if(PM[c]&&!ERG[c])return c;if(EQUIV[c]&&PM[EQUIV[c]])return EQUIV[c];const slot=Object.keys(ERG).find(k=>ERG[k].o.some(o=>o[0]==c));return slot||''}
function bolApply(B,hasBoa){credInit();S.psem=S.psem||{};
 const target=bolTarget;
 B.disc.filter(d=>d.sf=='AP').forEach(d=>{const t=target(d.c);
  if(t){S.psem[t]=d.sem;if(ERG[t]&&!S.erPick[t])S.erPick[t]=d.c;if(!hasBoa&&stOf(t)!='done'){S.pst[t]='done'}}
  S.opt.filter(o=>o.c==d.c).forEach(o=>{o.sem=d.sem;if(o.st!='done')o.st='done'})});
 B.ativ.forEach(a=>{S.opt.filter(o=>o.c==a.c&&!SEMOK.test(o.sem||'')).slice(0,1).forEach(o=>o.sem=a.fim)});
 S.crHist={};Object.entries(B.sems).forEach(([k,v])=>{S.crHist[k]={cr:v.cr==null?null:v.cr,acum:v.acum==null?null:v.acum,crO:v.crO||0,tipo:v.tipo||'',crR:v.crR==null?null:v.crR,crRac:v.crRac==null?null:v.crRac,ptsAc:v.ptsAc==null?null:v.ptsAc}});
 S.bolN=B.disc.filter(d=>d.g!=null||/^(AP|R|TR|CA|DI|IN)/.test(d.sf)).map(d=>({c:d.c,t:target(d.c)||d.c,sem:d.sem,g:d.g,sf:d.sf,cr:d.cr}));S.rep=B.rep;S.repD=B.disc.filter(d=>/^R/.test(d.sf)).map(d=>({c:d.c,sem:d.sem,sf:d.sf}));S.inter=B.inter.inst?{inst:B.inter.inst,pais:B.inter.pais||''}:S.inter;
 S.me=S.me||{};if(B.ing&&!SEMOK.test(S.me.ing||''))S.me.ing=B.ing;
 S.hist=S.hist||{};Object.keys(B.sems).filter(k=>SEMOK.test(k)).forEach(k=>{S.hist[k]=S.hist[k]||{codes:[]}});
 S.bolAt=Date.now();save()}
