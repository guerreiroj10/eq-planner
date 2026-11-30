/* Estrutura da EQ (organograma clicável) e perfis de docentes */
const DNF={DEB:'Departamento de Engenharia Bioquímica',DEQ:'Departamento de Engenharia Química',DPI:'Departamento de Processos Inorgânicos',DPO:'Departamento de Processos Orgânicos'};
const nm=t=>norm(t).replace(/\(.*?\)/g,'').replace(/[^a-z ]/g,' ').split(/\s+/).filter(w=>w&&!['jr','junior','da','de','do','dos','das','e'].includes(w));
function findDoc(name){const a=nm(name);if(!a.length)return null;return allProf().find(p=>{const b=nm(p.n);return b[0]==a[0]&&b[b.length-1]==a[a.length-1]})||null}
function roles(p){const r=[],me=nm(p.n),is=n=>{const a=nm(n);return a[0]==me[0]&&a[a.length-1]==me[me.length-1]};
 EQC.dir.forEach(x=>{if(is(x[1]))r.push(x[0])});
 EQC.grad.forEach(x=>{if(x[1].some(is))r.push('Coordenação de '+x[0])});
 EQC.pos.forEach(x=>{if(x[1].some(is))r.push('Coordenação da pós em '+x[0])});
 EQC.vin.forEach(x=>{if(x[1].some(is))r.push('Coordenação de '+x[0])});return r}
const areasOf=p=>String(p.a||'').split(/[,;\/]/).map(s=>s.trim()).filter(Boolean);
/* ---------- organograma ---------- */
const ORG={
 cong:{t:'Congregação',s:'Órgão colegiado máximo da Escola',k:'col',d:'Presidida pelo Diretor. Reúne o Vice-Diretor, representantes de cada classe docente, professores eméritos, chefes de departamento, representantes discentes e técnico-administrativos, um representante dos ex-alunos e um da comunidade externa (Regimento, art. 13). O mandato discente é de 1 ano, com uma recondução.',pp:()=>[['Presidente (Diretor)',EQC.dir[0][1]],['Vice-Diretor',EQC.dir[1][1]]],l:'https://eq.ufrj.br/congregacao/'},
 cons:{t:'Conselho Consultivo',s:'Ponte com o setor produtivo',k:'col',d:'Órgão consultivo da Direção: identifica demandas do setor produtivo, aproxima a Escola de empresas e instituições e orienta mudanças nas grades e em programas extracurriculares (art. 23).'},
 dir:{t:'Direção',s:'Diretor e Vice-Diretor',k:'dir',d:'O Diretor representa a Escola, preside a Congregação e o Conselho Departamental, indica coordenadores e assina diplomas com o Reitor (art. 3). O Vice substitui o Diretor e o assessora (art. 4).',pp:()=>EQC.dir.slice(0,2).map(x=>[x[0],x[1]]),l:'https://eq.ufrj.br/diretorias/'},
 cdep:{t:'Conselho Departamental',s:'Direção, chefes e representantes',k:'col',d:'Formado pelo Diretor, Vice, diretores adjuntos, chefes de departamento e representantes discentes e técnico-administrativos (art. 15).',l:'https://eq.ufrj.br/conselho-departamental/'},
 ccoo:{t:'Conselho de Coordenadores',s:'Onde seus pedidos são julgados',k:'col',d:'Reúne os coordenadores de graduação, um representante da secretaria acadêmica e um representante discente indicado pelo DAEQ (art. 17). Julga processos abertos por alunos: horários sobrepostos, trancamento fora do prazo, inscrição acima ou abaixo do limite de créditos, entre outros (art. 18). Reúne-se uma vez por mês e organiza o horário de aulas (arts. 19 e 50).',pp:()=>EQC.grad.flatMap(x=>x[1].map(n=>['Coordenação · '+x[0],n]))},
 nde:{t:'Núcleo Docente Estruturante',s:'Projeto pedagógico do curso',k:'col',d:'Cada curso tem um NDE, presidido pelo coordenador, que elabora e atualiza o Projeto Pedagógico e harmoniza os programas das disciplinas (arts. 20 e 21).'},
 adj:{t:'Diretorias adjuntas',s:EQC.dir.length-2+' diretorias',k:'dir',d:'Auxiliam o Diretor nas atribuições que ele delega (art. 6).',pp:()=>EQC.dir.slice(2).map(x=>[x[0].replace('Diretoria Adjunta de ',''),x[1]])},
 cgr:{t:'Coordenações de graduação',s:'6 cursos',k:'coo',d:'O coordenador responde pelo funcionamento do curso e atende os alunos em dúvidas sobre ele (art. 5).',pp:()=>EQC.grad.flatMap(x=>x[1].map(n=>[x[0],n,x[2]]))},
 cpo:{t:'Coordenações de pós-graduação',s:'EPQB e PEA',k:'coo',d:'Programas de mestrado e doutorado da Escola (arts. 58 a 60).',pp:()=>EQC.pos.flatMap(x=>x[1].map(n=>[x[0],n,x[2]]))},
 cvi:{t:'Coordenações vinculadas à Direção',s:'Estágio, intercâmbio, TCC e outras',k:'coo',d:'Coordenações indicadas pelo Diretor e apreciadas pela Congregação (art. 3, IV).',pp:()=>EQC.vin.flatMap(x=>x[1].map(n=>[x[0],n,x[2]]))},
 DEB:{t:'DEB',s:DNF.DEB,k:'dep',dep:1},DEQ:{t:'DEQ',s:DNF.DEQ,k:'dep',dep:1},DPI:{t:'DPI',s:DNF.DPI,k:'dep',dep:1},DPO:{t:'DPO',s:DNF.DPO,k:'dep',dep:1},
 inf:{t:'Infraestrutura e setores',s:'Secretarias, biblioteca, TI',k:'inf',d:'Seção de atividades gerenciais (SAG), recursos humanos, setor financeiro, secretarias acadêmicas de graduação e de pós (Seção de ensino), protocolo, biblioteca setorial, tecnologia da informação, secretarias e laboratórios departamentais (art. 66).',x:'Seção de ensino: '+mt('secaodeensino@eq.ufrj.br')+' · Geral: '+mt('contato@eq.ufrj.br')+' · <a href="tel:+552139387040">(21) 3938-7040</a>'}};
const onode=(k,cls)=>{const o=ORG[k],n=o.dep?allProf().filter(p=>p.d==k).length:o.pp?o.pp().length:0;return '<button class="on-b k-'+o.k+(S.od==k?' sel':'')+(cls?' '+cls:'')+'" data-on="'+k+'"><b>'+esc(o.t)+'</b><small>'+esc(o.s)+'</small>'+(n?'<em>'+n+(o.dep?' docentes':' pessoa(s)')+'</em>':'')+'</button>'};
function personRow(r){const p=findDoc(r[1]);return '<div class="pr-p"><span class="av">'+esc(nm(r[1]).slice(0,2).map(w=>w[0].toUpperCase()).join(''))+'</span><span class="pr-t"><b>'+esc(r[1])+'</b><small>'+esc(r[0])+'</small>'+(r[2]?'<a href="mailto:'+esc(r[2])+'">'+esc(r[2])+'</a>':'')+'</span>'+(p?'<button class="b o sm" data-pfo="'+p.id+'">Perfil</button>':'')+'</div>'}
function orgPanel(){const k=S.od,o=ORG[k];if(!o)return '<div class="op-empty"><h3>Toque num bloco</h3><p class="mut">Veja quem faz parte, o que cada órgão faz e onde ele aparece no Regimento da EQ.</p></div>';
 let ppl='';
 if(o.dep){const l=allProf().filter(p=>p.d==k).sort((a,b)=>a.n.localeCompare(b.n)),f=norm(window._oq||'');ppl='<input id="oq" placeholder="Filtrar docentes do '+k+'" value="'+esc(window._oq||'')+'"><div class="op-l">'+l.filter(p=>norm(p.n).includes(f)).map(p=>{const r=roles(p);return '<div class="pr-p"><span class="av">'+esc(nm(p.n).slice(0,2).map(w=>w[0].toUpperCase()).join(''))+'</span><span class="pr-t"><b>'+esc(p.n)+'</b>'+(r.length?'<small>'+esc(r.join(' · '))+'</small>':'')+'</span><button class="b o sm" data-pfo="'+p.id+'">Perfil</button></div>'}).join('')+'</div>'}
 else if(o.pp)ppl='<div class="op-l">'+o.pp().map(personRow).join('')+'</div>';
 return '<div class="row"><h3>'+esc(o.t)+'</h3><button class="x" data-on="" aria-label="Fechar">✕</button></div><p class="mut">'+esc(o.s)+'</p>'+(o.d?'<p>'+esc(o.d)+'</p>':'')+(o.x?'<p>'+o.x+'</p>':'')+ppl+
  (o.dep?'<div class="sub"><button class="b o" data-org="'+k+'">Abrir no catálogo de professores</button></div>':'')+(o.l?'<p class="mut">'+LK(o.l,'Página oficial ↗')+'</p>':'')+'<p class="mut">'+LK('#','Ver no Regimento').replace('target="_blank" rel="noopener" href="#"','href="#" data-go="normas"')+'</p>'}
function vOrg(){
 return '<h2>Estrutura da Escola de Química</h2><p class="mut">Toque num bloco para ver quem faz parte. Montado a partir do Regimento da EQ (Res. CONSUNI nº 02/2020) e das páginas de direção, coordenações e docentes. '+LK('https://eq.ufrj.br/organograma/','Organograma oficial ↗')+'</p>'+
 '<div class="ow"><div class="otree">'+
  '<div class="olv"><span class="olt">Deliberação</span><div class="orow">'+onode('cong','big')+onode('cons','oside')+'</div></div><div class="ovl"></div>'+
  '<div class="olv"><span class="olt">Direção e colegiados</span><div class="orow">'+onode('dir','big')+'<div class="ocol">'+onode('cdep')+onode('ccoo')+onode('nde')+'</div></div></div><div class="ovl"></div>'+
  '<div class="olv"><span class="olt">Execução</span><div class="ogrid">'+
   '<div class="ogc"><h4>Diretorias adjuntas</h4>'+onode('adj')+'</div>'+
   '<div class="ogc"><h4>Coordenações</h4>'+onode('cgr')+onode('cpo')+onode('cvi')+'</div>'+
   '<div class="ogc"><h4>Departamentos</h4>'+['DEB','DEQ','DPI','DPO'].map(k=>onode(k)).join('')+'</div>'+
   '<div class="ogc"><h4>Apoio</h4>'+onode('inf')+'</div></div></div>'+
 '</div><aside class="opan" id="opan" aria-live="polite">'+orgPanel()+'</aside></div>'+
 '<div class="card"><h3>Contatos gerais</h3><div>'+EQC.mail.map(mt).join(' · ')+'</div><div class="mut"><a href="tel:+552139387040">'+EQC.tel+'</a> · '+esc(EQC.end)+'</div></div>'}
function setOd(k){S.od=k;window._oq='';save();const p=$('#opan');if(!p){render();return}p.innerHTML=orgPanel();q('.on-b',b=>b.classList.toggle('sel',b.dataset.on==k));bindOpan();if(window.innerWidth<1000&&k)p.scrollIntoView({behavior:RM()?'auto':'smooth',block:'start'})}
function bindOpan(){q('#opan [data-on]',b=>b.onclick=()=>setOd(b.dataset.on));q('#opan [data-pfo]',b=>b.onclick=()=>openProf(b.dataset.pfo));q('#opan [data-org]',b=>b.onclick=()=>{S.pf=b.dataset.org;go('prof')});q('#opan [data-go]',b=>b.onclick=e=>{e.preventDefault();go(b.dataset.go)});
 const oq=$('#oq');if(oq)oq.oninput=()=>{window._oq=oq.value;const c=oq.selectionStart;$('#opan').innerHTML=orgPanel();bindOpan();const n=$('#oq');n.focus();n.setSelectionRange(c,c)}}
/* ---------- professores ---------- */
function vProf(){const f=S.pf,k=norm(window._pq||'');const l=allProf().filter(p=>(!f||(f=='fn'?roles(p).length:p.d==f))&&norm(p.n+' '+p.e+' '+(p.a||'')+' '+roles(p).join(' ')).includes(k)).sort((a,b)=>a.n.localeCompare(b.n));
 return '<h2>Professores e contatos</h2><p class="mut">'+allProf().length+' docentes listados em eq.ufrj.br/docentes. Toque em Perfil para ver funções na EQ e campos de atuação. O site não publica e-mails, salas nem áreas: complete pelo botão Editar ou importe uma lista.</p><div class="sub" style="margin:0 0 8px">'+['',...DEP.filter(d=>DNF[d]),'fn'].map(d=>'<button class="b '+(f==d?'g':'o')+'" data-pf="'+d+'">'+(d==''?'Todos':d=='fn'?'Com função na EQ':d)+'</button>').join('')+'</div><input id="pq" placeholder="Buscar por nome, e-mail, área ou função" value="'+esc(window._pq||'')+'" style="margin-bottom:12px">'+
 '<div class="pgrid">'+(l.map(p=>{const r=roles(p),a=areasOf(p);return '<div class="card pcard"><div class="row" style="justify-content:flex-start;gap:10px"><span class="av">'+esc(nm(p.n).slice(0,2).map(w=>w[0].toUpperCase()).join(''))+'</span><span><h3>'+esc(p.n)+'</h3><div class="mut">'+esc(DNF[p.d]||p.d)+(p.r?' · sala '+esc(p.r):'')+'</div></span></div>'+
  (r.length||a.length?'<div class="sub" style="margin:8px 0 0">'+r.map(x=>'<span class="tag t-fn">'+esc(x)+'</span>').join('')+a.slice(0,3).map(x=>'<span class="tag">'+esc(x)+'</span>').join('')+'</div>':'')+
  '<div class="sub" style="margin-top:10px"><button class="b o sm" data-pfo="'+p.id+'">Perfil</button>'+(/^[^\s@]+@[^\s@]+$/.test(p.e)?'<a class="b sm" href="mailto:'+esc(p.e)+'" aria-label="Copiar o e-mail de '+esc(p.n)+'">📋 Copiar e-mail</a>':'')+'<button class="b o sm" data-epf="'+p.id+'">Editar</button></div></div>'}).join('')||'<div class="empty">Nenhum docente encontrado.</div>')+'</div>'+
 '<div class="sub"><button class="b o" id="imp">Importar lista</button></div><button class="b fab" id="add">+ Professor</button>'}
function editProf(p){const n=!p;
 if(p&&p.s){ask('Dados de '+p.n,[{k:'e',l:'E-mail',t:'email',v:p.e},{k:'r',l:'Sala',v:p.r},{k:'a',l:'Campos de atuação (separe por vírgula)',v:p.a||''}],o=>{S.ov[p.id]={e:o.e,r:o.r,a:o.a}});return}
 p=p||{id:uid(),n:'',d:S.pf&&DEP.includes(S.pf)?S.pf:'DEQ',e:'',r:'',a:''};
 ask(n?'Novo contato':'Editar contato',[{k:'n',l:'Nome',v:p.n},{k:'d',l:'Departamento ou setor',t:'sel',o:DEP.map(d=>[d,d]),v:p.d},{k:'e',l:'E-mail',t:'email',v:p.e},{k:'r',l:'Sala',v:p.r},{k:'a',l:'Campos de atuação (separe por vírgula)',v:p.a||''}],o=>{Object.assign(p,{n:o.n||'Sem nome',d:o.d,e:o.e,r:o.r,a:o.a});if(n)S.prof.push(p)},n?null:()=>{S.prof=S.prof.filter(x=>x!=p)})}
function impProf(){ask('Importar lista',[{k:'x',l:'Uma linha por pessoa: Nome;Depto;E-mail;Sala;Campos de atuação. Docentes já listados são atualizados pelo nome.',t:'area',v:''}],o=>{o.x.split('\n').forEach((l,i)=>{const a=l.split(';').map(s=>s.trim());if(!a[0])return;const ex=findDoc(a[0]);
  if(ex&&ex.s){S.ov[ex.id]=Object.assign({},S.ov[ex.id],{e:a[2]||ex.e,r:a[3]||ex.r,a:a[4]||ex.a||''})}else S.prof.push({id:uid()+i,n:a[0],d:DEP.includes(a[1])?a[1]:'DEQ',e:a[2]||'',r:a[3]||'',a:a[4]||''})})})}
function openProf(id){const p=allProf().find(x=>x.id==id);if(!p)return;const d=$('#pfd'),r=roles(p),a=areasOf(p);
 d.innerHTML='<div class="pf"><div class="row"><span class="av big">'+esc(nm(p.n).slice(0,2).map(w=>w[0].toUpperCase()).join(''))+'</span><button class="x" id="pfx" aria-label="Fechar">✕</button></div><h3>'+esc(p.n)+'</h3><p class="mut">'+esc(DNF[p.d]||p.d)+'</p>'+
 '<h4>Funções na EQ</h4>'+(r.length?'<div class="sub">'+r.map(x=>'<span class="tag t-fn">'+esc(x)+'</span>').join('')+'</div>':'<p class="mut">Nenhuma função de direção ou coordenação listada.</p>')+
 '<h4>Campos de atuação</h4>'+(a.length?'<div class="sub">'+a.map(x=>'<span class="tag">'+esc(x)+'</span>').join('')+'</div>':'<p class="mut">Ainda não informados. Toque em Editar para adicionar.</p>')+
 '<h4>Contato</h4><p>'+(p.e?mt(p.e):'<span class="mut">E-mail não cadastrado</span>')+(p.r?' · sala '+esc(p.r):'')+'</p>'+
 '<div class="sub">'+(p.s?'<a class="b o" target="_blank" rel="noopener" href="https://eq.ufrj.br/equipes/'+p.s+'/">Perfil no site da EQ ↗</a>':'')+'<button class="b g" id="pfe">Editar</button></div></div>';
 $('#pfx').onclick=()=>d.close();$('#pfe').onclick=()=>{d.close();editProf(p)};d.showModal()}
function bindOrg(){if(S.tab=='org'){q('.on-b',b=>b.onclick=()=>setOd(S.od==b.dataset.on?'':b.dataset.on));bindOpan()}
 if(S.tab=='prof')q('[data-pfo]',b=>b.onclick=()=>openProf(b.dataset.pfo))}
