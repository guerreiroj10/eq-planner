const KEY='eq-planner-v1';
const DIAS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const li=q=>'https://www.linkedin.com/search/results/companies/?keywords='+encodeURIComponent(q);
const EMP=[['Petrobras','Petróleo e gás',1],['Braskem','Petroquímica',1],['Vale','Mineração e metais',1],['Suzano','Celulose e papel',1],['Unilever','Bens de consumo',0],['Ambev','Bebidas',0],['BASF','Química',0],['Dow','Química',0],['Oxiteno','Química especial',0],['Reckitt','Higiene e saúde',0]].map(e=>({n:e[0],s:e[1],d:!!e[2]}));
function seed(){return{tab:'home',
courses:[],
tasks:[],notes:[],vagas:[],emp:EMP}}
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!S||!S.courses)S=seed();
/* remove as disciplinas de exemplo antigas (não existem na grade 2010) se o aluno não as usou */
S.courses=S.courses.filter(c=>!((c.id==1&&c.n=='Fenômenos de Transporte I'||c.id==2&&c.n=='Termodinâmica Química I')&&c.c=='EQE'&&!c.av.length&&!c.falt&&!c.dadas&&!c.r&&!c.p));
S.atv=S.atv||[];S.hist=S.hist||{};S.arch=S.arch||[];
/* limpa disciplinas da grade deixadas por versões antigas da apresentação: sem semestre, sem dados e não marcadas como cursando */
function cleanStale(){if(S.me&&S.me.sem&&S.pst)S.courses=S.courses.filter(c=>!(c.c&&/^[A-Z]{3}\w+$/.test(c.c)&&!c.sem&&S.pst[c.c]!='doing'&&!c.av.length&&!c.falt&&!c.dadas&&!c.r&&!c.p&&!c.sl.length));S.elet=S.elet||{cond:0,livre:0};}cleanStale();
S.prof=S.prof||[];S.ov=S.ov||{};S.est=S.est||{};S.od=S.od||'';S.dest=S.dest||'';S.etp=S.etp||'obr';S.eCr=S.eCr||'';S.eH=S.eH||'20';S.sb=!!S.sb;S.pst=S.pst||{};S.plz=S.plz||1;S.plHide=!!S.plHide;S.gc=S.gc||{};S.popOff=!!S.popOff;S.me=S.me||null;S.pf=S.pf||'';S.sel=S.sel||'';S.nick=S.nick||'';S.sort=S.sort||'top';S.open=S.open||0;S.chain=!!S.chain;S.cl=!!S.cl;S.posts=S.posts||[{id:1,t:'Bem-vindos ao fórum da EQ (versão alfa)',x:'Espaço para dúvidas, dicas de estágio e materiais. Nesta versão as postagens ficam salvas só no seu aparelho.',tag:'Geral',u:'claudinei',ts:Date.now(),v:1,my:0,cm:[]}];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(typeof cloudQueue=='function')cloudQueue()};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Date.now()+Math.floor(Math.random()*999);
const $=s=>document.querySelector(s);
const cname=id=>((typeof nAll=='function'?nAll():S.courses).find(c=>c.id==id)||{}).n||'Geral';
const today=()=>new Date().toISOString().slice(0,10);
const left=d=>Math.round((new Date(d+'T00:00')-new Date(today()+'T00:00'))/864e5);
const fmt=n=>n.toFixed(1).replace('.',',');

function ask(title,fields,ok,del){
 const f=$('#frm');
 f.innerHTML='<h3>'+esc(title)+'</h3>'+fields.map(x=>'<label>'+esc(x.l)+'</label>'+(x.t=='area'?'<textarea name="'+x.k+'" rows="5">'+esc(x.v)+'</textarea>':x.t=='sel'?'<select name="'+x.k+'">'+x.o.map(o=>'<option value="'+esc(o[0])+'"'+(o[0]==x.v?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>':'<input name="'+x.k+'" type="'+(x.t||'text')+'" value="'+esc(x.v)+'"'+(x.t=='number'?' step="any"':'')+'>')).join('')+
 '<div class="sub"><button class="b g" value="ok">Salvar</button><button class="b o" value="no">Cancelar</button>'+(del?'<button class="b o bad" value="del">Excluir</button>':'')+'</div>';
 const d=$('#dlg');d.returnValue='';
 d.onclose=()=>{if(d.returnValue=='ok'){const o={};new FormData(f).forEach((v,k)=>o[k]=v);ok(o);save();render()}else if(d.returnValue=='del'){del();save();render()}};
 d.showModal();
}
const CS=()=>[['','Geral']].concat((typeof hCS=='function'?hCS():S.courses).map(c=>[c.id,c.n]));
function parseSlots(t){const r=[];(t||'').replace(/(Dom|Seg|Ter|Qua|Qui|Sex|Sáb|Sab)\w*\s*(\d{1,2}:\d{2})\s*[-–a]+\s*(\d{1,2}:\d{2})/gi,(m,d,s,e)=>{const i=DIAS.findIndex(x=>x.toLowerCase()==d.slice(0,3).toLowerCase().replace('sab','sáb'));if(i>=0)r.push({d:i,s:s.padStart(5,'0'),e:e.padStart(5,'0')})});return r}
const slotTxt=c=>c.sl.map(s=>DIAS[s.d]+' '+s.s+'-'+s.e).join(', ');
function media(c){const g=c.av.filter(a=>a.g!==''&&a.g!=null);const w=g.reduce((a,b)=>a+ +b.w,0),s=g.reduce((a,b)=>a+b.g*b.w,0);return{w,s,m:w?s/w:null,need:w<100?(500-s)/(100-w):null}}
function pres(c){const lim=Math.floor(c.prev*.25);return{lim,rest:lim-c.falt}}

function editCourse(c){const n=!c;c=c||{id:uid(),n:'',c:'',p:'',r:'',sl:[],prev:60,dadas:0,falt:0,av:[]};
 ask(n?'Nova disciplina':'Editar disciplina',[{k:'n',l:'Nome',v:c.n},{k:'c',l:'Código',v:c.c},{k:'p',l:'Professor(a)',v:c.p},{k:'r',l:'Sala / bloco',v:c.r},{k:'sl',l:'Horários (ex.: Seg 08:00-10:00, Qua 08:00-10:00)',v:slotTxt(c)},{k:'prev',l:'Aulas previstas no semestre',t:'number',v:c.prev}],
 o=>{Object.assign(c,{n:o.n||'Sem nome',c:o.c,p:o.p,r:o.r,sl:parseSlots(o.sl),prev:+o.prev||60});if(n)S.courses.push(c)},
 n?null:()=>{S.courses=S.courses.filter(x=>x!=c)})}
function editAv(c,a){const n=!a;a=a||{id:uid(),n:'',w:20,g:''};
 ask(n?'Nova avaliação':'Editar avaliação',[{k:'n',l:'Nome (ex.: P1, Relatório)',v:a.n},{k:'w',l:'Peso (%)',t:'number',v:a.w},{k:'g',l:'Nota (deixe vazio se ainda não saiu)',t:'number',v:a.g}],
 o=>{Object.assign(a,{n:o.n||'Avaliação',w:+o.w||0,g:o.g===''?'':+o.g});if(n)c.av.push(a)},n?null:()=>{c.av=c.av.filter(x=>x!=a)})}
function editTask(t){const n=!t;t=t||{id:uid(),t:'',c:'',due:today(),done:false};
 ask(n?'Novo trabalho':'Editar trabalho',[{k:'t',l:'Título',v:t.t},{k:'c',l:'Disciplina',t:'sel',o:CS(),v:t.c},{k:'due',l:'Entrega',t:'date',v:t.due}],
 o=>{Object.assign(t,{t:o.t||'Trabalho',c:o.c,due:o.due});if(n)S.tasks.push(t)},n?null:()=>{S.tasks=S.tasks.filter(x=>x!=t)})}
function editNote(t){const n=!t;t=t||{id:uid(),t:'',c:'',x:''};
 ask(n?'Nova anotação':'Editar anotação',[{k:'t',l:'Título',v:t.t},{k:'c',l:'Disciplina',t:'sel',o:CS(),v:t.c},{k:'x',l:'Texto',t:'area',v:t.x}],
 o=>{Object.assign(t,{t:o.t||'Sem título',c:o.c,x:o.x});if(n)S.notes.unshift(t)},n?null:()=>{S.notes=S.notes.filter(x=>x!=t)})}
function editVaga(v){const n=!v;v=v||{id:uid(),e:'',r:'',l:'',due:'',st:'Interessado'};
 ask(n?'Divulgar ou salvar vaga':'Editar vaga',[{k:'e',l:'Empresa',v:v.e},{k:'r',l:'Cargo / área',v:v.r},{k:'l',l:'Link da vaga (LinkedIn ou site)',v:v.l},{k:'due',l:'Prazo de inscrição',t:'date',v:v.due},{k:'st',l:'Situação',t:'sel',o:['Interessado','Candidatei','Em processo','Aprovado','Encerrada'].map(x=>[x,x]),v:v.st}],
 o=>{Object.assign(v,{e:o.e||'Empresa',r:o.r,l:o.l,due:o.due,st:o.st});if(n)S.vagas.unshift(v)},n?null:()=>{S.vagas=S.vagas.filter(x=>x!=v)})}
function editEmp(){ask('Adicionar empresa',[{k:'n',l:'Nome da empresa',v:''},{k:'s',l:'Setor',v:''}],o=>{if(o.n)S.emp.push({n:o.n,s:o.s,d:false})})}
const go=t=>{S.tab=t;save();document.body.classList.remove('sb-open');render();window.scrollTo(0,0)};
const q=(sel,f)=>document.querySelectorAll(sel).forEach(f);

function aulasHoje(){const d=new Date().getDay(),r=[];(typeof schItems=='function'?schItems():S.courses).forEach(c=>c.sl.filter(s=>s.d==d).forEach(s=>r.push({c,s})));return r.sort((a,b)=>a.s.s.localeCompare(b.s.s))}
function vAulas(){
 let h='<div class="row" style="flex-wrap:wrap;gap:10px"><h2>Mapa de aulas</h2><button class="b g" id="hor2">🗓 Montar horário na semana</button></div>'+gBtn();const t=new Date().getDay();const sh=S.courses.filter(c=>!c.sl.length);if(sh.length)h+='<div class="card"><b>'+sh.length+' disciplina(s) sem horário</b><div class="mut">Defina os horários para vê-las no mapa semanal e no Início.</div><div class="sub"><button class="b g" id="hor">Definir horários</button></div></div>';
 [1,2,3,4,5,6].forEach(d=>{const it=[];S.courses.forEach(c=>c.sl.filter(s=>s.d==d).forEach(s=>it.push({c,s})));it.sort((a,b)=>a.s.s.localeCompare(b.s.s));
 h+='<div class="card"><h3'+(d==t?' class="warn"':'')+'>'+DIAS[d]+(d==t?' (hoje)':'')+'</h3>'+(it.length?it.map(x=>'<div class="day'+(d==t?' today':'')+'" style="margin-top:8px"><b>'+x.s.s+'–'+x.s.e+'</b> '+esc(x.c.n)+'<div class="mut">'+esc([x.c.c,x.c.r,x.c.p].filter(Boolean).join(' · '))+'</div></div>').join(''):'<div class="mut">Livre</div>')+'</div>'});
 h+='<h3>Disciplinas</h3>'+S.courses.map(c=>'<div class="card row"><span>'+esc(c.n)+'<div class="mut">'+esc(slotTxt(c)||'sem horário')+'</div></span><button class="b o" data-ec="'+c.id+'">Editar</button></div>').join('');
 return h+'<button class="b fab" id="add">+ Disciplina</button>'}
function vNotas(){
 return '<h2>Notas</h2><p class="mut">Média ponderada por peso. Aprovação direta com média 5,0 (confira o regulamento da sua unidade).</p>'+(S.courses.map(c=>{const m=media(c);
 return '<div class="card"><div class="row"><h3>'+esc(c.n)+'</h3><b class="'+(m.m===null?'':m.m>=5?'ok':'bad')+'">'+(m.m===null?'—':fmt(m.m))+'</b></div>'+
 c.av.map(a=>'<div class="row" style="margin-top:6px"><span>'+esc(a.n)+' <span class="tag">'+a.w+'%</span></span><button class="b o" data-ea="'+c.id+'/'+a.id+'">'+(a.g===''?'sem nota':fmt(a.g))+'</button></div>').join('')+
 (m.need!==null&&m.w>0?'<p class="mut">Para chegar a 5,0 você precisa de '+fmt(Math.max(0,m.need)/10)+' nos '+(100-m.w)+'% restantes.</p>':'')+
 '<div class="sub"><button class="b g" data-na="'+c.id+'">+ Avaliação</button></div></div>'}).join('')||'<div class="empty">Cadastre disciplinas na aba Aulas.</div>')}
function vPres(){
 return '<h2>Presença</h2><p class="mut">Limite de 25% de faltas sobre as aulas previstas.</p>'+S.courses.map(c=>{const p=pres(c),pc=Math.min(100,c.falt/Math.max(1,p.lim)*100);
 return '<div class="card"><div class="row"><h3>'+esc(c.n)+'</h3><span class="tag">'+c.dadas+' de '+c.prev+' aulas</span></div><div class="bar"><i style="width:'+pc+'%;background:'+(p.rest<=1?'var(--red)':p.rest<=2?'var(--amber)':'var(--teal)')+'"></i></div>'+
 '<div class="'+(p.rest<=1?'bad':'')+'">'+c.falt+' falta(s) · restam '+Math.max(0,p.rest)+' de '+p.lim+'</div>'+
 '<div class="sub"><button class="b g" data-p="'+c.id+'/p">Presente</button><button class="b" data-p="'+c.id+'/f">Faltei</button><button class="b o" data-p="'+c.id+'/u">Desfazer</button></div></div>'}).join('')}
function vAgenda(){
 const l=[...S.tasks].sort((a,b)=>a.done-b.done||a.due.localeCompare(b.due));
 return '<h2>Agenda de trabalhos</h2>'+gBtn()+(typeof mtAgendaHTML=='function'?mtAgendaHTML():'')+(l.map(t=>{const d=left(t.due);return '<div class="card row"><label style="display:flex;gap:10px;align-items:center;margin:0;color:var(--tx);font-size:15px"><input type="checkbox" style="width:20px" data-tk="'+t.id+'"'+(t.done?' checked':'')+'><span style="'+(t.done?'text-decoration:line-through;opacity:.6':'')+'">'+esc(t.t)+'<div class="mut">'+esc(cname(t.c))+' · '+t.due.split('-').reverse().join('/')+'</div></span></label><span><span class="'+(!t.done&&d<=2?'warn':'mut')+'">'+(t.done?'ok':d<0?'atrasado':d+' d')+'</span><button class="x" data-et="'+t.id+'">✎</button></span></div>'}).join('')||'<div class="empty">Nenhum trabalho. Toque em “+ Trabalho”.</div>')+'<button class="b fab" id="add">+ Trabalho</button>'}
function vNotes(){
 return '<h2>Anotações</h2><input id="qs" placeholder="Buscar nas anotações" value="'+esc(window._q||'')+'" style="margin-bottom:10px">'+(S.notes.filter(n=>(n.t+n.x).toLowerCase().includes((window._q||'').toLowerCase())).map(n=>'<div class="card"><div class="row"><h3>'+esc(n.t)+'</h3><button class="x" data-en="'+n.id+'">✎</button></div><div class="mut">'+esc(cname(n.c))+'</div><p style="white-space:pre-wrap;margin:6px 0 0">'+esc(n.x)+'</p></div>').join('')||'<div class="empty">Nenhuma anotação ainda.</div>')+'<button class="b fab" id="add">+ Anotação</button>'}
function vEmp(){
 const card=e=>'<div class="card"><h3>'+(e.d?'<span class="star">★</span> ':'')+esc(e.n)+'</h3><div class="mut">'+esc(e.s)+'</div><div class="sub"><a class="b" target="_blank" rel="noopener" href="'+li(e.n)+'">LinkedIn</a><button class="b o" data-star="'+esc(e.n)+'">'+(e.d?'Remover destaque':'Destacar')+'</button></div></div>';
 return '<h2>Ecossistema de empresas</h2><p class="mut">Lista de exemplo com empresas do setor, não representa parcerias formais. Edite e destaque as suas.</p><p><a href="#" data-go="est">Antes de se candidatar, leia o Guia de estágio da EQ.</a></p>'+
 '<h3>Em destaque</h3><div class="grid" style="margin-top:8px">'+(S.emp.filter(e=>e.d).map(card).join('')||'<div class="mut">Destaque empresas abaixo.</div>')+'</div>'+
 '<div class="row" style="margin:14px 0 8px"><h3>Vagas de estágio</h3><a class="b g" target="_blank" rel="noopener" href="https://www.linkedin.com/jobs/search/?keywords='+encodeURIComponent('estágio engenharia química')+'&location=Rio%20de%20Janeiro">Buscar no LinkedIn</a></div>'+
 (S.vagas.map(v=>'<div class="card"><div class="row"><h3>'+esc(v.e)+'</h3><span class="tag">'+esc(v.st)+'</span></div><div class="mut">'+esc(v.r)+(v.due?' · até '+v.due.split('-').reverse().join('/'):'')+'</div><div class="sub">'+(v.l&&/^https?:\/\//.test(v.l)?'<a class="b" target="_blank" rel="noopener" href="'+esc(v.l)+'">Abrir vaga</a>':'')+'<button class="b o" data-ev="'+v.id+'">Editar</button></div></div>').join('')||'<div class="empty">Nenhuma vaga salva. Use “+ Vaga” para divulgar ou acompanhar uma.</div>')+
 '<div class="row" style="margin:14px 0 8px"><h3>Todas as empresas</h3><button class="b o" id="ae">+ Empresa</button></div><div class="grid">'+S.emp.filter(e=>!e.d).map(card).join('')+'</div><button class="b fab" id="add">+ Vaga</button>'}
function render(){
 renderNav();document.body.dataset.tab=S.tab;$('#app').className='v-'+S.tab;
 $('#app').innerHTML=V[S.tab]();
 q('[data-t]',b=>b.onclick=()=>go(b.dataset.t));bindX();afterRender();
 const A=$('#add');if(A)A.onclick=()=>({aulas:()=>editCourse(),agenda:()=>editTask(),notes:()=>editNote(),emp:()=>editVaga(),prof:()=>editProf(),forum:()=>editPost()})[S.tab]();
 q('[data-ec]',b=>b.onclick=()=>editCourse(S.courses.find(c=>c.id==b.dataset.ec)));
 q('[data-na]',b=>b.onclick=()=>editAv(S.courses.find(c=>c.id==b.dataset.na)));
 q('[data-ea]',b=>b.onclick=()=>{const[i,j]=b.dataset.ea.split('/'),c=S.courses.find(c=>c.id==i);editAv(c,c.av.find(a=>a.id==j))});
 q('[data-p]',b=>b.onclick=()=>{const[i,k]=b.dataset.p.split('/'),c=S.courses.find(c=>c.id==i);
  if(k=='p')c.dadas++;else if(k=='f'){c.dadas++;c.falt++}else if(c.dadas>0){c.dadas--;if(c.falt>0&&c.falt>c.dadas)c.falt--}save();render()});
 q('[data-tk]',b=>b.onchange=()=>{const t=S.tasks.find(t=>t.id==b.dataset.tk);t.done=b.checked;save();render()});
 q('[data-et]',b=>b.onclick=()=>editTask(S.tasks.find(t=>t.id==b.dataset.et)));
 q('[data-en]',b=>b.onclick=()=>editNote(S.notes.find(t=>t.id==b.dataset.en)));
 q('[data-ev]',b=>b.onclick=()=>editVaga(S.vagas.find(t=>t.id==b.dataset.ev)));
 q('[data-star]',b=>b.onclick=()=>{const e=S.emp.find(e=>e.n==b.dataset.star);e.d=!e.d;save();render()});
 const ae=$('#ae');if(ae)ae.onclick=editEmp;
 const qs=$('#qs');if(qs)qs.oninput=()=>{window._q=qs.value;const p=qs.selectionStart;render();const n=$('#qs');n.focus();n.setSelectionRange(p,p)};
}

const SEMS=['2026.1','2026.2','2027.1','2027.2'],OBJ=['Indústria','Meio termo','Academia'];
const AREAS={'Operações Unitárias':['EQE357','EQE368','EQE476','EQE473','EQE482'],'Cinética':['EQE364','IQF241','EQE400','IQF351'],'Óleo e Gás':['EQE357','EQE359','EQE473','EQE482','EQE592'],'Energia':['EQE359','EQE368','IQF351','EQE489'],'Ambiental':['EQB485','EQB353','EQB367','EQE592'],'Tratamento de Efluentes':['EQB485','EQB353','EQE476','EQI471']};
const PL=`MAC118|Cálculo Diferencial e Integral I|1|6||
EQE112|Introdução a Cálculo de Processos|1|3||
EQW112|Introdução a Processos Químicos e Bioquímicos|1|3||
IQG115|Química Geral EQ|1|4||
EEG111|Fundamentos de Desenho Técnico|1|3||
CDR001|Escolha Restrita I|1|2||
MAC128|Cálculo Diferencial e Integral II|2|4|MAC118|
FIT112|Física I-A|2|4||MAC118
FIS111|Física Experimental I|2|1||FIT112
IQA121|Química Analítica|2|4|IQG115|
IQA122|Química Analítica Exp. I|2|2||IQA121
IQO130|Química Orgânica Exp. I EQ|2|2||IQO128
IQO128|Química Orgânica I EQ|2|4|IQG115|
MAC238|Cálculo Diferencial e Integral III|3|4|MAC128|
FIM230|Física III-A|3|4|FIT112,MAC128|
FIN231|Física Experimental III|3|1|FIS111|FIM230
IQF241|Termodinâmica Clássica|3|4|MAC128,IQG115|
IQG231|Química Experimental EQ|3|2|IQA122|
IQA243|Química Analítica Exp. II|3|1|IQA122|
IQO235|Química Orgânica II EQ|3|4|IQO128|
MAC248|Cálculo Diferencial e Integral IV|4|4|MAC238|
MAE245|Álgebra Linear II EQ|4|4|MAC128|
IQF353|Equilíbrio de Fases Multicomponentes|4|2|IQF241|
IQF351|Fenômenos de Superfície e Eletroquímica|4|4|IQF241|
IQB248|Bioquímica EQ|4|5|IQO128|
IQO246|Química Orgânica Exp. II EQ|4|2|IQO130|IQO235
EQE357|Mecânica dos Fluidos|5|4|MAC238,FIT112|
EQE358|Métodos Numéricos Aplicados a Proc. Químicos|5|3|MAC128|MAE245
MAD469|Estatística|5|4|MAC128|
EQE359|Termodinâmica|5|4|IQF241,IQF353|
IQF367|Físico-Química Exp.|5|1|IQG231,IQF241|
IQF361|Introdução à Química Quântica|5|4|MAC238,FIM230|
EQB353|Microbiologia Industrial|5|3|IQB248|
EQE368|Transferência de Calor|6|4|EQE357,EQE358|
EQE364|Cinética Química e Reatores|6|5|EQE359,MAC248|
EQE360|Ciências Sociais Int. Economia|6|3||
IQG244|Química Inorgânica|6|4|IQF361,IQG231|
IQA364|Análise Instrumental|6|2|IQA243,IQF361|
EQB367|Fundamentos de Engenharia Bioquímica II|6|4|EQB353|
EQI365|Ciência dos Materiais|6|4|IQO235,IQF351|
EQE473|Operações Unitárias I|7|4|EQE357,EQE359|
EQE476|Transferência de Massa|7|3|EQE357,EQE359|EQE368
EQE400|Modelagem Dinâmica de Processos|7|3|EQE364,EQE358|
EQE470|Administração e Organização Industrial|7|3|EQE360|
EQI472|Processos Inorgânicos Exp.|7|2|IQG244|EQI471
EQI471|Processos Inorgânicos I|7|4|IQG244|
EQO475|Processos Orgânicos|7|4|EQI365|
EQE482|Operações Unitárias II|8|5|EQE368,EQE473|EQE476
EQE489|Engenharia de Processos|8|4|EQE400|
EQE487|Controle e Instrumentação de Processos|8|4|EQE400|
EQE486|Planejamento e Avaliação de Projetos|8|3|EQE470|
EQB485|Engenharia do Meio Ambiente|8|4|EQB367|
PROJ|Projeto Final ou Monografia (Escolha Restrita III)|9|2|EQE482|
EQE598|Laboratório de Engenharia Química|9|2|EQE482|
EQE592|Segurança e Prevenção de Perdas|9|3|EQE489|
ER2|Escolha Restrita II|9|3||
EQO595|Tecnologia Orgânica Exp.|9|2|EQO475|
EQWU91|Estágio Supervisionado Obrigatório|10|2|EQE598|`.split('\n').map(l=>{const a=l.split('|');return{c:a[0],n:a[1],p:+a[2],cr:+a[3],pre:a[4]?a[4].split(','):[],co:a[5]?a[5].split(','):[]}});
const PM={};PL.forEach(x=>PM[x.c]=x);
function rel(c){const full=S.chain,up=new Set,dn=new Set;
 const U=k=>PM[k].pre.forEach(p=>{if(!up.has(p)){up.add(p);if(full)U(p)}});U(c);
 const D=k=>PL.forEach(x=>{if(x.pre.includes(k)&&!dn.has(x.c)){dn.add(x.c);if(full)D(x.c)}});D(c);
 return{up,dn,co:new Set(PM[c].co.concat(PL.filter(x=>x.co.includes(c)).map(x=>x.c)))}}
const DEP=['Diretoria','DPI','DPO','DEB','DEQ','Intercâmbio','Seção de ensino'];
const DN={DPI:'Processos Inorgânicos',DPO:'Processos Orgânicos',DEB:'Engenharia Bioquímica',DEQ:'Engenharia Química'};
const DOC=`Aryane Azevedo Marciniak|DPO|aryane-azevedo-marciniak
Adelaide Maria S. Antunes|DPO|adelaide-maria-s-antunes
Adriana dos Anjos Silva|DPO|adriana-dos-anjos-silva
Ailton Cesar Lemes|DEB|ailton-cesar-lemes
Alexandre de Castro Leiras Gomes|DPO|alexandre-de-castro-leiras-gomes
Amaro Gomes Barreto Jr.|DEQ|amaro-gomes-barreto-jr
Ana Lúcia do Amaral Vendramini|DEB|ana-lucia-do-amaral-vendramini
Ana Maria Rocco|DPI|ana-maria-rocco
Ana Mehl|DEQ|ana-mehl
Andréa Medeiros Salgado|DEB|andrea-medeiros-salgado
Andréa Parente|DEQ|andrea-parente
Andrea Valdman|DEQ|andrea-valdman
Armando Lucas Cherem da Cunha|DPI|armando-lucas-cherem-da-cunha
Bernardo Dias Ribeiro|DEB|bernardo-dias-ribeiro
Bettina Susanne Hoffmann|DPO|bettina-susanne-hoffmann
Bruno Didier Olivier Capron|DEQ|bruno-didier-olivier-capron
Caetano Moraes|DEQ|caetano-moraes
Camila Guindani|DPO|camila-guindani
Carla Luciane Manske Camargo|DEQ|carla-luciane-manske-camargo
Carla Reis de Araújo|DPO|carla-reis-de-araujo
Carlos Alberto das Chagas Jr.|DPI|carlos-alberto-das-chagas-jr
Carlos André Vaz Jr.|DEQ|carlos-andre-vaz-jr
Carlos Russo|DEQ|carlos-russo
Chaline Detoni|DPI|chaline-detoni
Clarice Campelo de Melo Ferraz|DEQ|clarice-campelo-de-melo-ferraz
Claudinei de Souza Guimarães|DEB|claudinei-de-souza-guimaraes
Daniel Tinôco Campos Neto|DEB|daniel-tinoco
Daniel Weingart Barreto|DPO|daniel-weingart-barreto
Donato Alexandre Gomes Aranda|DEQ|donato-alexandre-gomes-aranda
Eduardo Falabella de Sousa-Aguiar|DPO|eduardo-falabella-de-sousa-aguiar
Eduardo Mach Queiroz|DEQ|eduardo-mach-queiroz
Élcio Ribeiro Borges|DEB|elcio-ribeiro-borges
Eliana Flávia Camporese Sérvulo|DEB|eliana-flavia-camporese-servulo
Eliana Mossé Alhadeff|DEB|eliana-mosse-alhadeff
Érika Christina Ashton Nunes Chrisman|DPO|erika-christina-ashton-nunes-chrisman
Estevão Freire|DPO|estevao-freire
Eveline Lopes Almeida|DEB|eveline-lopes-almeida
Everton Gripa|DPI|everton-gripa
Fabiana Valéria da Fonseca|DPI|fabiana-valeria-da-fonseca
Fábio de Almeida Oroski|DEQ|fabio-de-almeida-oroski
Felipe Sombra dos Santos|DEB|felipe-sombra-dos-santos
Flávia Chaves Alves|DEQ|flavia-chaves-alves
Frederico Wanderley Tavares|DEQ|frederico-wanderley-tavares
Gabriel Batalha Leoni|DPI|gabriel-batalha-leoni
Gisele de Freitas Westphalen|DEQ|gisele-de-freitas-westphalen
Heloísa Lajas Sanches Fernandes|DEQ|heloisa-lajas-sanches-fernandes
Hubmaier Lucas Bernardes de Andrade|DPI|hubmaier-lucas-bernardes-de-andrade
Ingrid Azevedo de Oliveira Young|DEQ|ingrid-azevedo-de-oliveira-young
Isabelli Dias Bassin|DEB|isabelli-dias-bassin
Ivaldo Itabaiana Jr.|DEB|ivaldo-itabaiana-jr
Jose Angel Ramon Hernandez|DEB|jose-angel-ramon-hernandez
José Luiz de Medeiros|DEQ|jose-luiz-de-medeiros
Juacyara Carbonelli Campos|DPI|juacyara-carbonelli-campos
Karen Signori Pereira|DEB|karen-signori-pereira
Karina Moita de Almeida|DEQ|karina-moita-de-almeida
Kese Pontes Freitas Alberton|DEQ|kese-pontes-freitas-alberton
Krishnaswamy Rajagopal|DEQ|krishnaswamy-rajagopal
Ladimir José de Carvalho|DPI|ladimir-jose-de-carvalho
Lauro Luís Martins Medeiros de Melo|DEB|lauro-luis-martins-medeiros-de-melo
Leila Yone Reznik|DPI|leila-yone-reznik
Leonardo Travalloni|DEQ|leonardo-travalloni
Lídia Yokoyama|DPI|lidia-yokoyama
Luana Barros Furtado|DPO|luana-barros-furtado
Luís Eduardo Duque Dutra|DEQ|luis-eduardo-duque-dutra
Luiz Antonio d'Avila|DPO|luiz-antonio-davila
Luiz Fernando Lopes Rodrigues Silva|DEQ|luiz-fernando-lopes-rodrigues-silva
Marcelo Mendes Viana|DPI|marcelo-mendes-viana
Márcio Nele de Souza|DEQ|marcio-nele-de-souza
Maria Alice Zarur Coelho|DEB|maria-alice-zarur-coelho
Maria Antonieta P. Gimenes Couto|DEB|maria-antonieta-p-gimenes-couto
Maria José de Oliveira Cavalcanti Guimarães|DPO|maria-jose-de-oliveira-cavalcanti-guimaraes-2
Mariana de Mattos Vieira Mello Souza|DPI|mariana-de-mattos-vieira-mello-souza
Maurício Bezerra de Souza Jr.|DEQ|mauricio-bezerra-de-souza-jr
Michelle Gonçalves Mothé|DPO|michelle-goncalves-mothe
Mônica Antunes Pereira da Silva|DEQ|monica-antunes-pereira-da-silva
Nei Pereira Jr.|DEB|nei-pereira-jr
Papa Matar Ndiaye|DEQ|papa-matar-ndiaye
Pedro Henrique Davi Constantino|DEQ|pedro-henrique-davi-constantino
Priscilla Filomena Fonseca Amaral Secca|DEB|priscilla-filomena-fonseca-amaral-secca
Raquel Massad Cavalcante|DEQ|raquel-massad-cavalcante
Raquel Vieira Santana da Silva|DPO|raquel-vieira-santana-da-silva
Ricardo de Andrade Medronho|DEQ|ricardo-de-andrade-medronho
Ricardo Pires Peçanha|DEQ|ricardo-pires-pecanha
Ricardo Schmitz Ongaratto|DEB|ricardo-schmitz-ongaratto
Robinson Luciano Manfro|DPI|robinson-luciano-manfro
Rodrigo Pires do Nascimento|DEB|rodrigo-pires-do-nascimento
Rossana Odette Mattos Folly|DEQ|rossana-odette-mattos-folly
Roymel Rodríguez Carpio|DEQ|roymel-rodriguez-carpio
Selma Gomes Ferreira Leite|DEB|selma-gomes-ferreira-leite
Silvia Maria Zanini Sebrão|DEQ|silvia-maria-zanini-sebrao
Simone Louise Delarue C. Brasil|DPI|simone-louise-delarue-c-brasil
Suely Pereira Freitas|DEQ|suely-pereira-freitas
Suzana Borschiver|DPO|suzana-borschiver
Tânia Suaiden Klein|DEQ|tania-suaiden-klein
Tatiana Félix Ferreira|DPO|tatiana-felix-ferreira
Valéria Castro de Almeida|DPI|valeria-castro-de-almeida
Verônica Maria de A. Calado|DEQ|veronica-maria-de-a-calado
Yordanka Reyes Cruz|DPO|yordanka-reyes-cruz`.split('\n').map(l=>{const a=l.split('|');return{id:a[2],n:a[0],d:a[1],s:a[2],e:a[2]=='ivaldo-itabaiana-jr'?'ivaldo@eq.ufrj.br':'',r:''}});
const allProf=()=>DOC.map(d=>Object.assign({},d,S.ov[d.id]||{})).concat(S.prof);
function vProf(){const f=S.pf,k=(window._pq||'').toLowerCase();const l=allProf().filter(p=>(!f||p.d==f)&&(p.n+p.e).toLowerCase().includes(k)).sort((a,b)=>a.n.localeCompare(b.n));
 return '<h2>Professores e contatos</h2><p class="mut">Docentes listados em eq.ufrj.br/docentes (nov/2026). A página não divulga e-mails nem salas: toque em ✎ para completar. O ícone de e-mail aparece quando há endereço.</p><div class="sub" style="margin:0 0 8px">'+['',...DEP].map(d=>'<button class="b '+(f==d?'g':'o')+'" data-pf="'+d+'">'+(d||'Todos')+'</button>').join('')+'</div><input id="pq" placeholder="Buscar por nome ou e-mail" value="'+esc(window._pq||'')+'" style="margin-bottom:10px">'+
 (l.map(p=>'<div class="card row"><span><h3>'+esc(p.n)+'</h3><div class="mut">'+esc(p.d)+(p.r?' · sala '+esc(p.r):'')+'</div></span><span>'+(p.s?'<a class="b" style="margin-right:6px" target="_blank" rel="noopener" href="https://eq.ufrj.br/equipes/'+p.s+'/" aria-label="Perfil de '+esc(p.n)+'">Perfil</a>':'')+(/^[^\s@]+@[^\s@]+$/.test(p.e)?'<a class="b" href="mailto:'+esc(p.e)+'" aria-label="Copiar o e-mail de '+esc(p.n)+'" title="Copiar e-mail">✉</a>':'')+'<button class="x" data-epf="'+p.id+'" aria-label="Editar">✎</button></span></div>').join('')||'<div class="empty">Nenhum contato'+(f?' em '+esc(f):'')+' ainda. Use “+ Professor” ou “Importar lista”.</div>')+
 '<div class="sub"><button class="b o" id="imp">Importar lista</button></div><button class="b fab" id="add">+ Professor</button>'}
function editProf(p){const n=!p;
 if(p&&p.s){ask('Contato de '+p.n,[{k:'e',l:'E-mail',t:'email',v:p.e},{k:'r',l:'Sala',v:p.r}],o=>{S.ov[p.id]={e:o.e,r:o.r}});return}
 p=p||{id:uid(),n:'',d:S.pf&&DEP.includes(S.pf)?S.pf:'DEQ',e:'',r:''};
 ask(n?'Novo contato':'Editar contato',[{k:'n',l:'Nome',v:p.n},{k:'d',l:'Departamento ou setor',t:'sel',o:DEP.map(d=>[d,d]),v:p.d},{k:'e',l:'E-mail',t:'email',v:p.e},{k:'r',l:'Sala',v:p.r}],o=>{Object.assign(p,{n:o.n||'Sem nome',d:o.d,e:o.e,r:o.r});if(n)S.prof.push(p)},n?null:()=>{S.prof=S.prof.filter(x=>x!=p)})}
function impProf(){ask('Importar lista',[{k:'x',l:'Uma linha por pessoa: Nome;Depto;E-mail;Sala',t:'area',v:''}],o=>{o.x.split('\n').forEach((l,i)=>{const a=l.split(';').map(s=>s.trim());if(a[0])S.prof.push({id:uid()+i,n:a[0],d:DEP.includes(a[1])?a[1]:'DEQ',e:a[2]||'',r:a[3]||''})})})}
const EQC={tel:'(21) 3938-7040',mail:['contato@eq.ufrj.br','secaodeensino@eq.ufrj.br'],end:'Av. Athos da Silveira Ramos, 149 · Cidade Universitária · Rio de Janeiro, RJ · CEP 21941-909',
 dir:[['Diretor','Papa Matar Ndiaye'],['Vice-Diretor','Ladimir José de Carvalho'],['Diretoria Adjunta de Gestão e Governança','Adailton José Cunha'],['Diretoria Adjunta de Avaliação Institucional e Projetos Especiais','Rossana Odette Mattos Folly'],['Diretoria Adjunta de Pesquisa e Inovação Tecnológica','Maria Alice Zarur Coelho'],['Diretoria Adjunta de Qualidade','Érika Christina Ashton Nunes Chrisman']],
 grad:[['Engenharia Química · Integral',['Andrea Valdman','Flávia Chaves Alves'],'coordenacao.eqi@eq.ufrj.br'],['Engenharia Química · Noturno',['Raquel Massad Cavalcante','Ingrid Azevedo de Oliveira Young'],'coordenacao.eqn@eq.ufrj.br'],['Química Industrial · Integral',['Yordanka Reyes Cruz'],'coordenacao.qii@eq.ufrj.br'],['Química Industrial · Noturno',['Yordanka Reyes Cruz'],'coordenacao.qin@eq.ufrj.br'],['Engenharia de Alimentos',['Ricardo Schmitz Ongaratto'],'coordenacao.ea@eq.ufrj.br'],['Engenharia de Bioprocessos',['Jose Angel Ramon Hernandez'],'coordenacao.eb@eq.ufrj.br']],
 pos:[['Engenharia de Processos Químicos e Bioquímicos (EPQB)',['Mariana de Mattos Vieira Mello Souza','Ivaldo Itabaiana Jr.'],''],['Engenharia Ambiental (PEA)',['Ana Lúcia Nazareth da Silva (IMA/UFRJ)'],'']],
 vin:[['Estágio',['Bianca de Souza Manhães Valverde'],'','Lab. DPI I-124','est'],['Intercâmbio e Relações Internacionais',['Ivaldo Itabaiana Jr.'],'ivaldo@eq.ufrj.br','(21) 3938-7613','inter'],['Monitoria',['Felipe Sombra dos Santos','Daniel Tinôco Campos Neto'],'','',''],['Trabalho de Conclusão de Curso',['Heloísa Lajas Sanches Fernandes','Bernardo Dias Ribeiro'],'','',''],['Segurança e Biossegurança',['Carlos André Vaz Jr.'],'','',''],['Extensão e Atividades Complementares',['Carla Luciane Manske Camargo','Kese Pontes Freitas Alberton'],'','',''],['Comunicação',['Aryane Azevedo Marciniak'],'','','']]};
const mt=e=>'<a href="mailto:'+esc(e)+'" title="Copiar e-mail">'+esc(e)+' <span class="cpy-i" aria-hidden="true">📋</span></a>';
/* e-mails: em vez de depender de um programa de e-mail instalado, o clique copia o endereço e oferece abrir no Gmail */
const cpyBtn=e=>'<button type="button" class="b o sm cpy" data-copy="'+esc(e)+'" aria-label="Copiar '+esc(e)+'">📋 '+esc(e)+'</button>';
function copyTxt(t){const fb=()=>{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()};
 try{if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t).catch(fb);}catch(e){}fb();return Promise.resolve()}
function flash(html){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.innerHTML=html;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),4500)}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-copy],a[href^="mailto:"]');if(!b)return;ev.preventDefault();
 const e=b.dataset.copy||decodeURIComponent(b.getAttribute('href').slice(7).split('?')[0]);copyTxt(e);
 if(b.classList.contains('cpy')){const o=b.innerHTML;b.innerHTML='✓ Copiado';b.classList.add('ok');setTimeout(()=>{b.innerHTML=o;b.classList.remove('ok')},1600)}
 flash('E-mail copiado: <b>'+esc(e)+'</b> <a href="https://mail.google.com/mail/?view=cm&to='+encodeURIComponent(e)+'" target="_blank" rel="noopener">Abrir no Gmail</a>')});
const coCard=x=>'<div class="card"><h3>'+esc(x[0])+'</h3><div>'+x[1].map(esc).join(' · ')+'</div><div class="mut">'+[x[2]?mt(x[2]):'',x[3]?(/^\(/.test(x[3])?'<a href="tel:'+x[3].replace(/[^\d+]/g,'')+'">'+esc(x[3])+'</a>':esc(x[3])):''].filter(Boolean).join(' · ')+'</div>'+(x[4]?'<div class="sub"><button class="b o" data-go="'+x[4]+'">'+(x[4]=='est'?'Abrir o Guia de estágio':'Abrir Intercâmbio')+'</button></div>':'')+'</div>';
function vOrg(){const b=d=>'<button class="org" data-org="'+d+'"><b>'+d+'</b><small>'+DN[d]+'</small><small>'+allProf().filter(p=>p.d==d).length+' docente(s)</small></button>',o=(k,t,a)=>'<button class="org'+(S.od==k?' sel':'')+'" data-od="'+k+'"><b>'+t+'</b><small>'+a+'</small></button>';
 let p='';
 if(S.od=='dir')p='<h3>Direção</h3>'+EQC.dir.map(x=>'<div class="card"><div class="mut">'+esc(x[0])+'</div><b>'+esc(x[1])+'</b></div>').join('');
 if(S.od=='coord')p='<h3>Graduação</h3>'+EQC.grad.map(coCard).join('')+'<h3>Pós-graduação</h3>'+EQC.pos.map(coCard).join('')+'<h3>Vinculadas à direção</h3>'+EQC.vin.map(coCard).join('');
 if(S.od=='sec')p='<h3>Seção de ensino</h3><div class="card"><div>'+mt('secaodeensino@eq.ufrj.br')+'</div><div class="mut">Telefone geral da EQ: <a href="tel:+552139387040">'+EQC.tel+'</a></div></div>';
 return '<h2>Estrutura da Escola de Química</h2><p class="mut">Toque num bloco para ver detalhes ou contatos. O organograma oficial é uma imagem: <a target="_blank" rel="noopener" href="https://eq.ufrj.br/organograma/">eq.ufrj.br/organograma</a>.</p>'+
 '<div class="orgw"><div class="sub" style="justify-content:center;margin:0 0 8px"><span class="tag">Congregação</span><span class="tag">Conselho departamental</span></div>'+o('dir','Direção','Diretor: '+EQC.dir[0][1])+'<div class="ln"></div><div class="orgr">'+['DEB','DEQ','DPI','DPO'].map(b).join('')+o('coord','Coordenações','Graduação, pós e outras')+o('sec','Seção de ensino','secaodeensino@eq.ufrj.br')+'</div></div><div style="margin-top:14px">'+p+'</div>'+
 '<div class="card"><h3>Contatos gerais</h3><div>'+EQC.mail.map(mt).join(' · ')+'</div><div class="mut"><a href="tel:+552139387040">'+EQC.tel+'</a> · '+esc(EQC.end)+'</div></div><p class="mut">Fonte: eq.ufrj.br (diretorias, coordenações e departamentos). Toque nos departamentos (DEB, DEQ, DPI, DPO) para ver os docentes.</p>'}
const TAGS=['Geral','Dúvida','Estágio','Provas','Materiais','Eventos'];
const ago=t=>{const m=Math.max(1,Math.round((Date.now()-t)/6e4));return m<60?m+' min':m<1440?Math.round(m/60)+' h':Math.round(m/1440)+' d'};
const sc=p=>p.v+p.my;
function cmts(p){return '<div style="margin-top:8px;border-top:1px solid var(--line);padding-top:8px">'+p.cm.map(c=>'<p style="margin:4px 0"><span class="mut">u/'+esc(c.u)+':</span> '+esc(c.x)+'</p>').join('')+'<div class="row"><input id="ci" placeholder="Escreva um comentário"><button class="b g" data-ac="'+p.id+'">Enviar</button></div></div>'}
function vForum(){const l=[...S.posts].sort((a,b)=>S.sort=='new'?b.ts-a.ts:sc(b)-sc(a));
 return '<h2>Fórum</h2><div class="sub" style="margin:0 0 10px"><button class="b '+(S.sort=='top'?'g':'o')+'" data-so="top">Em alta</button><button class="b '+(S.sort=='new'?'g':'o')+'" data-so="new">Recentes</button></div>'+
 l.map(p=>'<div class="card post"><div class="vt"><button class="x'+(p.my==1?' ok':'')+'" data-v="'+p.id+'/1" aria-label="Curtir">▲</button><b>'+sc(p)+'</b><button class="x'+(p.my==-1?' bad':'')+'" data-v="'+p.id+'/-1" aria-label="Não curtir">▼</button></div><div style="flex:1;min-width:0"><span class="tag">'+esc(p.tag)+'</span> <span class="mut">u/'+esc(p.u)+' · há '+ago(p.ts)+'</span><h3 style="margin:4px 0">'+esc(p.t)+'</h3><div style="white-space:pre-wrap">'+esc(p.x)+'</div><div class="sub"><button class="b o" data-cm="'+p.id+'">'+p.cm.length+' comentário(s)</button>'+(p.u==S.nick?'<button class="b o bad" data-dp="'+p.id+'">Excluir</button>':'')+'</div>'+(S.open==p.id?cmts(p):'')+'</div></div>').join('')+'<button class="b fab" id="add">+ Post</button>'}
function editPost(){ask('Novo post',[{k:'u',l:'Apelido público',v:S.nick},{k:'tag',l:'Categoria',t:'sel',o:TAGS.map(t=>[t,t]),v:'Geral'},{k:'t',l:'Título',v:''},{k:'x',l:'Texto',t:'area',v:''}],o=>{S.nick=(o.u||'aluno').slice(0,20);if(o.t)S.posts.unshift({id:uid(),t:o.t,x:o.x,tag:o.tag,u:S.nick,ts:Date.now(),v:0,my:1,cm:[]})})}
const MASK='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAfAP8HAAAAAAAAAAAAAAAAAAAAAADo//z//wcAAAAAAAACAAAAAAAAAAAAhvvw//8PAPABAAAAwAMAAAAAAAAAwADkw////wEABAAAAABgAAAAAAAAAADAUT8A/v8PAAAAAAwA/j8AuAEAAAAAcBHtDcD/fwAAAAAwAPz/fwMAABCAAQD5w/wD8P8FAAAcAIL7//9//xOAAP/ff0668QD/HwAA+A8At///////v3/w/////x8++B8AAOD/1//7////////jP////+/+AE/gAcAn9f//////////w/w/////wEs4AEAAHz+////////////gL////8HeAAcAADg5///////////9ADgAf7/f4AnAAAAAH78////////H0QAAAiA//8f8AcAAIBB4////////38ADwAQAOD//5//AQAAHAT/////////A3AAAAAA/v//+T8AAGDz//////////8DAQAAAMD/////AwAAsP//////////LwAAAAAA6P///2IAAAD+//////////8CAAAAAAD///8/CAAA4P//////////JwAAAAAA8P///wYAAAD+/unz/////z8AAAAAAAD///8HAAAA/pgPPP//////MQAAAAAA8P//PwAAAMBD9v7n/////wcBAAAAAAD///8AAAAAPkD7f/7///8hEAAAAAAA4P//DwAAAIDhAv/n////f8YAAAAAAAD8//8AAAAA+AdE//////8jDwAAAAAAgP//AwAAAMD/APD/////PxgAAAAAAADw/x8AAAAA/n/v//////8HAAAAAAAAAPwDAgAAAOD////7////fwAAAAAAAACgHyAAAACA//9/f/7///8DAAAAAAAAAPQBAAAAAPj//+cv+P//PwAAAAAAAAAAHjAAAADA/////g/+//8EAAAAAAAAAOBhCAAAAP7//99/4D//AAAAAAAAAAAAPAMEAADA////+Qf84BcAAAAAAAAAAAA/AAAAAPz//58fgAf+QAAAAAAAAAAAAA8AAADg////ewA4gA8EAAAAAAAAAADAAAAAAPz//38BgAP4QQAAAAAAAAAAAAgPAADA////zwAwgAwQAAAAAAAAAAAA9Q8AAPj///8HAAVIAAAAAAAAAAAAAID/AQAA////fwBAAAAQAAAAAAAAAAAA+P8AAGDh//8DAAA0GAAAAAAAAAAAAID/HwAAAPj/HwAAgMIBAAAAAAAAAAAA/P8BAACA//8AAAAYXgAAAAAAAAAAAMD/fwAAAPz/BwAAAOOBAQAAAAAAAAAA/P8/AACA/z8AAABgbtQBAAAAAAAAAOD//w8AAPD/AwAAAAQIeAAAAAAAAAAA/P//AQAA/z8AAACAA4APAQAAAAAAAID//w8AAPD/AwAAAAARsEAAAAAAAAAA+P9/AAAA/j8AAAAAAAAAAAAAAAAAAAD//wcAAPD/QwAAAACAIwAAAAAAAAAA8P9/AAAA/z8EAAAAAD8GIAAAAAAAAAD8/wMAAPD/cQAAAAD4ZwAAAAAAAAAAgP8/AAAA/w8HAAAAgP8HAAAAAAAAAAD4/wMAAOD/MAAAAAD//wEBAAAAAAAAgP8PAAAA/g8DAAAA+P8fAAAAAAAAAAD4PwAAAOB/EAAAAID//wMAAAAAAAAAgP8DAAAA/AMAAAAA+P9/AAAAAAAAAAD8HwAAAMA/AAAAAID//wcAAAAAAAAAwP8BAAAA+AEAAAAA8P9/AAAAAAAAAAD8DwAAAIAPAAAAAAAP/gMAAAAAAAAAwB8AAAAAAAAAAAAAEIAfAAEAAAAAAAD+AwAAAAAAAAAAAAAA8AEgAAAAAAAA4AcAAAAAAAAAAAAAAAAAAAYAAAAAAABeAAAAAAAAAAAAAAAAwAAwAAAAAAAAwAMAAAAAAAAAAAAAAAAIgAEAAAAAAAAeAAAAAAAAAAAAAAAAAAAMAAAAAAAA4AEAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAABAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAB4AEDwn/8HAAAAAAAAAAAwAAAAAACA/P/h/////w8AAAAAAAAAwAcAAAD4////z///////PwAAAAAAHALwAACA//////////////8HAADw/y///wMAAP7/////////////HwAA+P///38AAID///////////////8AAPL/////BwAO////////////////DwAA8P////8HEPD//////////////z8AAOD/////////////////////////H/AfwP//////////////////////////////////////////////////////////////////////////////////////';
const D2R=Math.PI/180,RM=()=>window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOME={n:'Rio de Janeiro',lat:-22.9,lon:-43.2};
const GS={lon:-.5,lat:.42,tgt:null,hold:0,drag:false,hit:[]};
let _land=null,_arcs=null;
function landPts(){if(_land)return _land;const bin=atob(MASK),a=[];for(let j=0;j<90;j++)for(let i=0;i<180;i++){const k=j*180+i;if((bin.charCodeAt(k>>3)>>(k&7))&1){const la=(89-2*j)*D2R;a.push([(-180+2*i+1)*D2R,Math.sin(la),Math.cos(la)])}}return _land=a}
function arcs(){if(_arcs)return _arcs;const v=(la,lo)=>{la*=D2R;lo*=D2R;return[Math.cos(la)*Math.cos(lo),Math.cos(la)*Math.sin(lo),Math.sin(la)]},a=v(HOME.lat,HOME.lon);
 return _arcs=DEST.map(d=>{const b=v(d.lat,d.lon),om=Math.acos(Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])),p=[];for(let i=0;i<=56;i++){const t=i/56,s1=Math.sin((1-t)*om)/Math.sin(om),s2=Math.sin(t*om)/Math.sin(om);p.push([Math.atan2(s1*a[1]+s2*b[1],s1*a[0]+s2*b[0]),Math.asin(Math.max(-1,Math.min(1,s1*a[2]+s2*b[2]))),1+.2*Math.sin(Math.PI*t)])}return p})}
function globe(cv){
 const ctx=cv.getContext&&cv.getContext('2d');if(!ctx)return;const reduce=RM(),land=landPts(),AR=arcs();let last=0,run=false;
 function draw(t){
  const dpr=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth||320,h=cv.clientHeight||300;
  if(cv.width!=Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const cx=w/2,cy=h/2,r=Math.min(w,h)*.4,sl=Math.sin(GS.lat),cl=Math.cos(GS.lat);
  const pr=(lo,sp,cp,k)=>{const dl=lo-GS.lon,cd=Math.cos(dl);return[cp*Math.sin(dl)*k,(cl*sp-sl*cp*cd)*k,(sl*sp+cl*cp*cd)*k]};
  let g=ctx.createRadialGradient(cx,cy,r*.95,cx,cy,r*1.3);g.addColorStop(0,'rgba(130,160,255,.4)');g.addColorStop(1,'rgba(130,160,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r*1.3,0,7);ctx.fill();
  g=ctx.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,'#3550f0');g.addColorStop(1,'#050c6b');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.09)';ctx.lineWidth=1;
  for(let lo=-180;lo<180;lo+=30){ctx.beginPath();let pen=false;for(let la=-90;la<=90;la+=5){const q=pr(lo*D2R,Math.sin(la*D2R),Math.cos(la*D2R),1);if(q[2]>0){const X=cx+q[0]*r,Y=cy-q[1]*r;if(pen)ctx.lineTo(X,Y);else ctx.moveTo(X,Y);pen=true}else pen=false}ctx.stroke()}
  for(let la=-60;la<=60;la+=30){ctx.beginPath();let pen=false;for(let lo=-180;lo<=180;lo+=5){const q=pr(lo*D2R,Math.sin(la*D2R),Math.cos(la*D2R),1);if(q[2]>0){const X=cx+q[0]*r,Y=cy-q[1]*r;if(pen)ctx.lineTo(X,Y);else ctx.moveTo(X,Y);pen=true}else pen=false}ctx.stroke()}
  ctx.fillStyle='rgba(214,228,255,.92)';
  for(let i=0;i<land.length;i++){const L=land[i],q=pr(L[0],L[1],L[2],1);if(q[2]>0){const z=1+1.5*Math.sqrt(q[2]);ctx.fillRect(cx+q[0]*r-z/2,cy-q[1]*r-z/2,z,z)}}
  AR.forEach((pts,i)=>{const sel=S.dest==DEST[i].id;ctx.beginPath();let pen=false;
   pts.forEach(p=>{const q=pr(p[0],Math.sin(p[1]),Math.cos(p[1]),p[2]);if(q[2]>0){const X=cx+q[0]*r,Y=cy-q[1]*r;if(pen)ctx.lineTo(X,Y);else ctx.moveTo(X,Y);pen=true}else pen=false});
   ctx.strokeStyle=sel?'rgba(255,200,60,.98)':'rgba(255,200,60,.55)';ctx.lineWidth=sel?2.2:1.4;ctx.stroke();
   if(!reduce){const p=pts[Math.floor((((t/2600)+i*.33)%1)*(pts.length-1))],q=pr(p[0],Math.sin(p[1]),Math.cos(p[1]),p[2]);if(q[2]>0){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx+q[0]*r,cy-q[1]*r,2.6,0,7);ctx.fill()}}});
  const mk=(lo,la,col,label,i,big,id)=>{const q=pr(lo*D2R,Math.sin(la*D2R),Math.cos(la*D2R),1);if(q[2]<=0)return;const X=cx+q[0]*r,Y=cy-q[1]*r;if(id)GS.hit.push({id,X,Y});
   if(!reduce){const f=((t/1400)+i*.37)%1;ctx.strokeStyle='rgba(255,200,60,'+(.7*(1-f))+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(X,Y,4+14*f,0,7);ctx.stroke()}
   ctx.fillStyle=col;ctx.beginPath();ctx.arc(X,Y,big?6:4.5,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();
   if(q[2]>.25&&(big||!GS.lab.some(p=>Math.hypot(p[0]-X,p[1]-Y)<46))){GS.lab.push([X,Y]);ctx.font='600 12px Poppins,system-ui,sans-serif';ctx.fillStyle='#fff';ctx.textAlign=q[0]>0?'left':'right';ctx.fillText(label,X+(q[0]>0?10:-10),Y+4)}};
  GS.hit=[];GS.lab=[];mk(HOME.lon,HOME.lat,'#fff',HOME.n,0,false);[...DEST].sort((a,b)=>(b.id==S.dest)-(a.id==S.dest)).forEach((d,i)=>mk(d.lon,d.lat,S.dest==d.id?'#fff3b0':'#ffb703',d.n,i+1,S.dest==d.id,d.id));
 }
 function frame(t){if(!cv.isConnected){run=false;return}const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(GS.tgt){const d=(((GS.tgt.lon-GS.lon+3*Math.PI)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)-Math.PI,k=Math.min(1,dt*4);GS.lon+=d*k;GS.lat+=(GS.tgt.lat-GS.lat)*k;if(Math.abs(d)<.004&&Math.abs(GS.tgt.lat-GS.lat)<.004){GS.tgt=null;GS.hold=t+5000}}
  else if(!GS.drag&&!reduce&&t>GS.hold)GS.lon-=.2*dt;
  draw(t);if(!reduce||GS.tgt||GS.drag)requestAnimationFrame(frame);else run=false}
 const kick=()=>{if(!run){run=true;requestAnimationFrame(frame)}};
 let lx=0,ly=0;
 cv.onpointerdown=e=>{GS.drag=true;GS.tgt=null;lx=e.clientX;ly=e.clientY;GS.dx=e.clientX;GS.dy=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}kick()};
 cv.onpointermove=e=>{if(!GS.drag)return;const r=Math.min(cv.clientWidth,cv.clientHeight)*.4;GS.lon-=(e.clientX-lx)/r;GS.lat=Math.max(-1.2,Math.min(1.2,GS.lat+(e.clientY-ly)/r*.6));lx=e.clientX;ly=e.clientY;if(reduce)draw(0)};
 cv.onpointerup=cv.onpointercancel=e=>{GS.drag=false;GS.hold=performance.now()+2500;if(e&&e.type=='pointerup'&&Math.hypot(e.clientX-GS.dx,e.clientY-GS.dy)<6){const rc=cv.getBoundingClientRect(),x=e.clientX-rc.left,y=e.clientY-rc.top;let best=null,bd=22;(GS.hit||[]).forEach(h=>{const d=Math.hypot(h.X-x,h.Y-y);if(d<bd){bd=d;best=h}});if(best)selDest(best.id)}};
 if(reduce)draw(0);kick()}
const LK=(u,t)=>'<a target="_blank" rel="noopener" href="'+u+'">'+t+'</a>';
const EST=[
 {k:'a',t:'Confira se você já pode estagiar',d:'Use a calculadora acima. Estágio não obrigatório: 1º período concluído. Obrigatório: 50% dos créditos aprovados.'},
 {k:'b',t:'Encontre a vaga',d:'Procure na aba Empresas e no LinkedIn. O estágio também pode ser em laboratório ou grupo de pesquisa da UFRJ, ligado a projeto de um professor (art. 2, §6 e art. 10).',go:'emp',gt:'Abrir Empresas'},
 {k:'c',t:'Defina o supervisor na empresa',d:'Precisa ser profissional de nível superior em área afim, comprovado por registro em conselho profissional ou diploma (art. 7).'},
 {k:'d',t:'Escreva o plano de trabalho',d:'Use o modelo disponível no site da EQ. O plano é aprovado pela CES (Comissão de Estágio Supervisionado) e pelo responsável na empresa (art. 6).'},
 {k:'e',t:'Envie os documentos à CES',d:'Formulário de pedido de supervisão, plano de trabalho, termo de compromisso (e aditivos) autorizado pela coordenação de estágio, boletim e CRID, comprovante de credencial do supervisor e ficha de cadastro do aluno (art. 8).'},
 {k:'f',t:'Acompanhe a resposta da CES',d:'Se faltar documento, você tem 7 dias corridos para reenviar após o aviso por e-mail institucional. Recusas são avisadas em até 3 dias úteis após a reunião da CES, e cabe recurso à própria CES. A CES aprova o processo e indica o professor supervisor (art. 8).'},
 {k:'g',t:'Faça o estágio',d:'Respeite 20 a 30 horas por semana e o limite de 50 horas somando as aulas (art. 3).'},
 {k:'h',t:'Entregue os documentos finais',d:'Avaliação do aluno, avaliação do supervisor, declaração de carga horária e relatório final de 3 a 6 páginas no modelo oficial, todos assinados, mais entrevista com o professor supervisor. Prazo: até 3 períodos depois da aprovação do processo (art. 9 e 11).'}];
function ecUpd(){const a=$('#ec-r1'),b=$('#ec-r2');if(!a)return;const tot=PL.reduce((x,y)=>x+y.cr,0),cr=+S.eCr||credDone(),p=cr/tot*100,ah=weeklyH(),eh=+S.eH||0;
 a.innerHTML=cr?'≈ <b>'+Math.round(p)+'%</b> dos '+tot+' créditos do plano. '+(p>=50?'<span class="ok">Você atinge os 50% exigidos para o estágio obrigatório.</span>':'<span class="warn">Ainda abaixo dos 50% do obrigatório; o não obrigatório já é possível com o 1º período concluído.</span>'):'Informe seus créditos aprovados ou marque disciplinas como concluídas no Plano de estudos.';
 b.innerHTML='Suas aulas somam <b>'+fmt(ah)+' h/semana</b> '+(ah?'(do seu mapa de aulas)':'(cadastre os horários na aba Aulas)')+'. '+(eh<20||eh>30?'<span class="bad">O estágio deve ter entre 20 e 30 h/semana.</span> ':'<span class="ok">Carga de estágio dentro de 20 a 30 h.</span> ')+(ah+eh>50?'<span class="bad">Total de '+fmt(ah+eh)+' h passa do limite de 50 h/semana.</span>':'<span class="ok">Total de '+fmt(ah+eh)+' h, dentro do limite de 50 h.</span>')}
function vEst(){const obr=S.etp=='obr',done=EST.filter(x=>S.est[x.k]).length,F=(t,d)=>'<div class="card"><h3>'+t+'</h3><p style="margin:4px 0 0">'+d+'</p></div>';
 return '<h2>Guia de estágio</h2><p class="mut">Baseado na Resolução da Congregação da EQ nº 03/2025, válida para Engenharia Química, Engenharia de Alimentos, Engenharia de Bioprocessos e Química Industrial. Confira o texto oficial antes de assinar qualquer documento.</p>'+
 '<div class="sub" style="margin:0 0 10px"><button class="b '+(obr?'g':'o')+'" data-etp="obr">Obrigatório</button><button class="b '+(!obr?'g':'o')+'" data-etp="nao">Não obrigatório</button></div>'+
 (obr?F('Quem pode','Ter pelo menos 50% dos créditos do curso aprovados (art. 4). No seu plano de estudos, aparece como '+((PL.find(x=>/^EQWU/.test(x.c))||{c:'EQWU91'}).c)+', no '+((PL.find(x=>/^EQWU/.test(x.c))||{p:10}).p)+'º período.')+F('Contrato','O primeiro contrato e os aditivos duram até 6 meses cada (art. 2, §1).')
  :F('Quem pode','Ter concluído pelo menos o 1º período (art. 2). Não consta no histórico escolar (art. 14).')+F('Renovação','Renovar exige aprovação em pelo menos 70% dos créditos do período cursado. Abaixo disso, a CES avalia caso a caso (art. 2, §2 e §4).')+F('Estágio opcional','Consta no histórico e vale até 2 créditos de eletiva (90 h por crédito). Exige o obrigatório concluído e área e supervisor diferentes (art. 15).'))+
 F('Carga horária','De 20 a 30 horas por semana. Estágio mais aulas não pode passar de 50 horas por semana durante todo o contrato; caso contrário, o processo é invalidado (art. 3).')+
 '<div class="card"><h3>Confira sua situação</h3><label for="ec-cr">Créditos já aprovados (veja no SIGA)</label><input id="ec-cr" type="number" min="0" value="'+esc(S.eCr)+'"><p id="ec-r1" class="mut"></p><label for="ec-h">Horas semanais de estágio pretendidas</label><input id="ec-h" type="number" min="0" value="'+esc(S.eH)+'"><p id="ec-r2"></p><p class="mut">Estimativa com base nos créditos do plano de estudos desta aba. Vale o CRID oficial.</p></div>'+
 '<div class="row" style="margin:14px 0 6px"><h2 style="margin:0">Passo a passo</h2><span class="tag">'+done+' de '+EST.length+'</span></div><div class="bar"><i style="width:'+(done/EST.length*100)+'%"></i></div>'+
 EST.map(x=>'<div class="card"><label class="ck"><input type="checkbox" data-ek="'+x.k+'"'+(S.est[x.k]?' checked':'')+'><span><b>'+esc(x.t)+'</b><div class="mut" style="color:var(--tx)">'+esc(x.d)+'</div>'+(x.go?'<div class="sub"><button class="b o" data-go="'+x.go+'">'+x.gt+'</button></div>':'')+'</span></label></div>').join('')+
 '<h2>Casos especiais</h2>'+F('Quem está se formando','Protocole o processo até a penúltima reunião da CES do seu último semestre e finalize até a última reunião do calendário (art. 13).')+F('Estágio no exterior','Leve carta-convite, acordo de estágio, CRID, boletim, histórico da instituição estrangeira e os documentos finais. A equivalência deve ser pedida em até 6 meses após o retorno ao Brasil (art. 12).')+
 '<div class="card"><h3>Quem procurar</h3><p>Coordenação de Estágio: Bianca de Souza Manhães Valverde, Lab. DPI I-124. Seção de ensino: '+mt('secaodeensino@eq.ufrj.br')+'. O modelo do plano de trabalho e os formulários ficam no site da EQ.</p><p>'+LK('https://eq.ufrj.br/wp-content/uploads/documentos/resolucao-da-congregacao/resolucao-da-congregacao-2025-03.pdf','Ler a Resolução nº 03/2025 (PDF)')+' · '+LK('https://eq.ufrj.br/coordenacoes/','Coordenações da EQ')+'</p></div>'+
 '<div class="card"><h3>Dicas para conseguir a vaga</h3><p class="mut" style="margin:0 0 6px">Dicas gerais, que não vêm da Resolução.</p><ul style="margin:0;padding-left:18px"><li>Currículo de uma página, com disciplinas e projetos relevantes.</li><li>Perfil do LinkedIn completo e foto profissional.</li><li>Candidate-se a várias vagas e acompanhe as respostas na aba Empresas.</li></ul><div class="sub"><a class="b" target="_blank" rel="noopener" href="https://www.linkedin.com/jobs/search/?keywords='+encodeURIComponent('estágio engenharia química')+'&location=Rio%20de%20Janeiro">Vagas no LinkedIn</a></div></div>'}
const toM=t=>{const a=t.split(':');return +a[0]*60+ +a[1]};
const weeklyH=()=>S.courses.reduce((a,c)=>a+c.sl.reduce((b,x)=>b+Math.max(0,toM(x.e)-toM(x.s))/60,0),0);
function bindX(){
 q('[data-pl]',b=>b.onclick=()=>{S.sel=S.sel==b.dataset.pl?'':b.dataset.pl;save();render()});
 const ch=$('#chain');if(ch)ch.onclick=()=>{S.chain=!S.chain;save();render()};
 q('[data-org]',b=>b.onclick=()=>{S.pf=b.dataset.org;go('prof')});q('[data-od]',b=>b.onclick=()=>{S.od=S.od==b.dataset.od?'':b.dataset.od;save();render()});
 q('[data-pf]',b=>b.onclick=()=>{S.pf=b.dataset.pf;save();render()});
 q('[data-epf]',b=>b.onclick=()=>editProf(allProf().find(p=>p.id==b.dataset.epf)));
 const im=$('#imp');if(im)im.onclick=impProf;
 const pq=$('#pq');if(pq)pq.oninput=()=>{window._pq=pq.value;const p=pq.selectionStart;render();const n=$('#pq');n.focus();n.setSelectionRange(p,p)};
 q('[data-so]',b=>b.onclick=()=>{S.sort=b.dataset.so;save();render()});
 q('[data-v]',b=>b.onclick=()=>{const[i,d]=b.dataset.v.split('/'),p=S.posts.find(p=>p.id==i);p.my=p.my==+d?0:+d;save();render()});
 q('[data-cm]',b=>b.onclick=()=>{S.open=S.open==b.dataset.cm?0:+b.dataset.cm;save();render()});
 q('[data-ac]',b=>b.onclick=()=>{const x=$('#ci').value.trim();if(!x)return;const p=S.posts.find(p=>p.id==b.dataset.ac),add=()=>p.cm.push({u:S.nick,x});if(S.nick){add();save();render()}else ask('Escolha um apelido',[{k:'u',l:'Apelido público',v:''}],o=>{S.nick=(o.u||'aluno').slice(0,20);add()})});
 q('[data-dp]',b=>b.onclick=()=>{S.posts=S.posts.filter(p=>p.id!=b.dataset.dp);save();render()});
 q('[data-go]',b=>b.onclick=e=>{e.preventDefault();go(b.dataset.go)});
 const hb=$('#hor');if(hb)hb.onclick=()=>horarios(S.courses.filter(c=>!c.sl.length));
 q('[data-dst]',b=>b.onclick=()=>selDest(b.dataset.dst));
 const gc=$('#globe');if(gc)globe(gc);
 q('[data-etp]',b=>b.onclick=()=>{S.etp=b.dataset.etp;save();render()});
 q('[data-ek]',b=>b.onchange=()=>{S.est[b.dataset.ek]=b.checked;save();render()});
 const ec=$('#ec-cr');if(ec){const eh=$('#ec-h');ec.oninput=()=>{S.eCr=ec.value;save();ecUpd()};eh.oninput=()=>{S.eH=eh.value;save();ecUpd()};ecUpd()}
}
const PROJ={tit:'Feito por estudantes, para estudantes',txt:'O EQ Planner é um projeto educacional público de um grupo de alunos da Escola de Química. A ideia é facilitar a rotina de quem estuda aqui: aulas, notas, presença, plano de estudos, contatos de docentes e vagas de estágio em um só lugar.',pts:['Gratuito e aberto a toda a comunidade da EQ','Seus dados ficam só no seu aparelho','Sugestões e correções são bem-vindas'],nota:'Iniciativa de estudantes, sem vínculo oficial com a UFRJ.',link:'https://github.com/guerreiroj10/eq-planner/issues',btn:'Sugerir melhoria'};
function popup(force){const d=$('#pop');if(!d||!d.showModal||d.open)return;
 /* não abre por cima do tour nem de outra janela; o botão Sobre o projeto (force) sempre abre */
 if(!force&&(S.popOff||(document.getElementById('tour')&&!document.getElementById('tour').hidden)||document.querySelector('dialog[open]')))return;
 d.innerHTML='<form method="dialog"><div class="ph"><img src="'+$('.logo').src+'" alt=""><h3>'+esc(PROJ.tit)+'</h3></div><div class="pb"><p style="margin:0 0 8px">'+esc(PROJ.txt)+'</p><ul style="margin:0 0 8px;padding-left:18px">'+PROJ.pts.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p class="mut" style="margin:0 0 12px">'+esc(PROJ.nota)+'</p><div class="sub">'+(PROJ.link?'<a class="b" target="_blank" rel="noopener" href="'+esc(PROJ.link)+'">'+esc(PROJ.btn)+'</a>':'')+'<button class="b g" value="ok">Começar a usar</button><button class="b o" value="tour">Ver o tour</button><button class="b o" value="jor">Minha jornada</button><button class="b o" value="never">Não mostrar de novo</button></div></div></form>';
 d.returnValue='';d.onclose=()=>{if(d.returnValue=='never'){S.popOff=true;save()}if(d.returnValue=='tour'&&typeof startTour=='function')setTimeout(startTour,100);if(d.returnValue=='jor'&&typeof jorDlg=='function'){const J=jorS();J.closed=false;J.on=true;J.started=J.started||Date.now();save();setTimeout(()=>jorDlg(false),100)}};d.showModal()}
