/* Mural de oportunidades da comunidade EQ (aba Carreira): IC, estágio, extensão, trainee, CLT e vagas para recém-formados.
   Tabela opportunities no Supabase. Só quem está logado lê e publica; o autor edita e apaga; a moderação oculta.
   Três denúncias de pessoas diferentes ocultam a vaga até a moderação revisar. */
const OPT_T={ic:['IC','#5b83ff'],estagio:['Estágio','#2a9d8f'],extensao:['Extensão','#c05299'],trainee:['Trainee','#f4a261'],clt:['CLT','#e76f51'],recem:['Recém-formados','#6a4c93'],outro:['Outro','#7d8597']};
const OPT_M={presencial:'Presencial',hibrido:'Híbrido',remoto:'Remoto'};
const OP={list:null,err:'',loading:false,t:'',qq:'',enc:false,open:{},at:0};
const opLogged=()=>typeof CL!='undefined'&&CL.sb&&CL.user;
const opCols='id,author,nome,curso,tipo,titulo,empresa,descricao,local,modalidade,link,contato,prazo,hidden,created_at,updated_at';
async function opLoad(force){if(!opLogged()||OP.loading)return;if(!force&&OP.list&&Date.now()-OP.at<60000)return;OP.loading=true;
 try{const r=await CL.sb.from('opportunities').select(opCols).order('created_at',{ascending:false}).limit(300);if(r.error)throw r.error;OP.list=r.data||[];OP.err='';OP.at=Date.now()}
 catch(e){OP.err=(e&&e.message)||'Não foi possível carregar o mural.'}
 OP.loading=false;if(S.tab=='opor')render()}
const opDias=d=>{if(!d)return null;const a=new Date(d+'T23:59:59'),n=new Date();return Math.ceil((a-n)/864e5)};
const opAgo=t=>{const m=Math.round((Date.now()-Date.parse(t))/6e4);return m<60?m+' min':m<1440?Math.round(m/60)+' h':Math.round(m/1440)+' d'};
function opCard(o){const T=OPT_T[o.tipo]||OPT_T.outro,dd=opDias(o.prazo),mine=CL.user&&o.author==CL.user.id,mod=typeof TUR!='undefined'&&TUR.mod,op=OP.open[o.id],
  long=(o.descricao||'').length>260,desc=op||!long?o.descricao:(o.descricao.slice(0,240)+'…');
 const pz=o.prazo?(dd<0?'<span class="op-pz end">Encerrada em '+prBr(o.prazo)+'</span>':dd==0?'<span class="op-pz hot">Encerra hoje</span>':dd<=7?'<span class="op-pz hot">Encerra em '+dd+' dia'+(dd>1?'s':'')+' ('+prBr(o.prazo)+')</span>':'<span class="op-pz">Inscrições até '+prBr(o.prazo)+'</span>'):'<span class="op-pz">Sem prazo informado</span>';
 return '<article class="card op-card'+(o.hidden?' hid':'')+(dd!=null&&dd<0?' old':'')+'" style="--c:'+T[1]+'"><div class="op-top"><span class="op-tp">'+T[0]+'</span>'+pz+'</div>'+
  '<h3>'+esc(o.titulo)+'</h3><div class="op-emp"><b>'+esc(o.empresa)+'</b>'+(o.local?' · '+esc(o.local):'')+(o.modalidade?' · '+OPT_M[o.modalidade]:'')+'</div>'+
  (desc?'<p class="op-d">'+esc(desc).replace(/\n/g,'<br>')+(long?' <button class="lk" data-opx="'+o.id+'">'+(op?'mostrar menos':'ler mais')+'</button>':'')+'</p>':'')+
  '<div class="op-ct"><span class="op-av" aria-hidden="true">'+esc((o.nome||'?')[0].toUpperCase())+'</span><div><small>Contato na comunidade</small><b>'+esc(o.nome)+'</b><span class="mut">'+(o.curso&&CURSOS[o.curso]?esc(cursoCurto(o.curso))+' · ':'')+'há '+opAgo(o.created_at)+'</span>'+
   (o.contato?'<span class="op-cv">'+esc(o.contato)+' <button class="lk" data-copy="'+esc(o.contato)+'">copiar</button></span>':'')+'</div></div>'+
  '<div class="op-ac">'+(o.link?'<a class="b g sm" href="'+esc(o.link)+'" target="_blank" rel="noopener noreferrer nofollow">Ver vaga ↗</a>':'')+
   (mine?'<button class="b o sm" data-ope="'+o.id+'">Editar</button><button class="b o sm" data-opd="'+o.id+'">Apagar</button>':'<button class="lk op-rp" data-opr="'+o.id+'">Denunciar</button>')+
   (mod?'<button class="b o sm" data-oph="'+o.id+'">'+(o.hidden?'Reexibir':'Ocultar')+'</button>':'')+(o.hidden?'<span class="tag warn-t2">oculta</span>':'')+'</div></article>'}
function vOpor(){const head='<h2>Mural de oportunidades</h2><p class="mut">Vagas e processos seletivos compartilhados pela comunidade da EQ: iniciação científica, estágio, extensão, trainee, CLT e vagas para quem está se formando. Cada post traz quem indicou, para você tirar dúvidas direto com essa pessoa.</p>';
 if(!opLogged())return head+'<section class="card mt-cta"><h3>Entre para ver e compartilhar vagas</h3><p>O mural fica visível só para quem tem conta no EQ Planner, para proteger o contato de quem publica.</p><button class="b g" id="oplogin">Entrar ou criar conta</button></section>';
 if(!OP.list){opLoad();return head+(OP.err?'<p class="bad">'+esc(OP.err)+' <button class="b o sm" id="opre">Tentar de novo</button></p>':'<p class="mut">Carregando o mural…</p>')}
 const qn=norm(OP.qq||''),L=OP.list.filter(o=>(!OP.t||o.tipo==OP.t)&&(!qn||norm(o.titulo+' '+o.empresa+' '+o.descricao+' '+(o.local||'')).includes(qn))),
  ab=L.filter(o=>!(opDias(o.prazo)<0)),en=L.filter(o=>opDias(o.prazo)<0),cnt=k=>OP.list.filter(o=>o.tipo==k&&!(opDias(o.prazo)<0)).length,urg=ab.filter(o=>{const d=opDias(o.prazo);return d!=null&&d<=7}).length;
 return head+'<div class="op-bar"><button class="b g" id="opnew">＋ Compartilhar oportunidade</button><input id="opq" type="search" placeholder="Buscar por empresa, área, cidade…" value="'+esc(OP.qq)+'" aria-label="Buscar oportunidades"><button class="b o sm" id="opre" title="Atualizar">↻</button></div>'+
  '<div class="op-f" role="group" aria-label="Filtrar por tipo"><button class="chip2'+(!OP.t?' on':'')+'" data-opt="">Todas <small>'+OP.list.filter(o=>!(opDias(o.prazo)<0)).length+'</small></button>'+Object.entries(OPT_T).map(([k,v])=>'<button class="chip2'+(OP.t==k?' on':'')+'" data-opt="'+k+'" style="--c:'+v[1]+'">'+v[0]+' <small>'+cnt(k)+'</small></button>').join('')+'</div>'+
  (urg?'<p class="op-urg">⏰ '+urg+' vaga'+(urg>1?'s encerram':' encerra')+' nos próximos 7 dias.</p>':'')+
  (ab.length?'<div class="op-grid">'+ab.map(opCard).join('')+'</div>':'<div class="empty">'+(OP.list.length?'Nenhuma vaga aberta com esse filtro.':'O mural ainda está vazio. Viu um processo seletivo aberto? Compartilhe com a EQ!')+'</div>')+
  (en.length?'<details class="op-old"'+(OP.enc?' open':'')+'><summary>Encerradas ('+en.length+')</summary><div class="op-grid">'+en.map(opCard).join('')+'</div></details>':'')}
function opForm(o){const n=!o;o=o||{nome:(S.mtNome||((CL.user&&CL.user.user_metadata&&CL.user.user_metadata.full_name)||'')),tipo:'estagio',titulo:'',empresa:'',descricao:'',local:'',modalidade:'',link:'',contato:'',prazo:''};
 ask(n?'Compartilhar oportunidade':'Editar oportunidade',[
  {k:'tipo',l:'Tipo',t:'sel',v:o.tipo,o:Object.entries(OPT_T).map(([k,v])=>[k,v[0]])},
  {k:'titulo',l:'Título da vaga (ex.: Estágio em engenharia de processos)',v:o.titulo},
  {k:'empresa',l:'Empresa, laboratório ou projeto',v:o.empresa},
  {k:'local',l:'Cidade ou campus (opcional)',v:o.local||''},
  {k:'modalidade',l:'Modalidade',t:'sel',v:o.modalidade||'',o:[['','Não informada'],['presencial','Presencial'],['hibrido','Híbrido'],['remoto','Remoto']]},
  {k:'prazo',l:'Inscrições até (opcional)',t:'date',v:o.prazo||''},
  {k:'link',l:'Link da vaga ou do edital (https://…)',v:o.link||''},
  {k:'descricao',l:'Descrição: requisitos, bolsa, carga horária, como se candidatar',t:'area',v:o.descricao||''},
  {k:'nome',l:'Seu nome (contato para dúvidas)',v:o.nome||''},
  {k:'contato',l:'Contato para dúvidas (opcional, ex.: e-mail ou @ do Instagram). Fica visível para quem tem conta.',v:o.contato||''}],
  async v=>{const row={tipo:v.tipo,titulo:v.titulo.trim(),empresa:v.empresa.trim(),local:v.local.trim()||null,modalidade:v.modalidade||null,prazo:v.prazo||null,link:v.link.trim()||null,descricao:v.descricao.trim().slice(0,2000),nome:v.nome.trim(),contato:v.contato.trim()||null,curso:cursoK()};
   if(row.link&&!/^https?:\/\//i.test(row.link))row.link='https://'+row.link;
   const er=row.titulo.length<4?'Escreva um título com pelo menos 4 letras.':row.empresa.length<2?'Informe a empresa, o laboratório ou o projeto.':row.nome.length<2?'Informe seu nome para contato.':'';
   if(er){alert(er);return opForm(Object.assign({},o,v))}
   S.mtNome=row.nome;const r=n?await CL.sb.from('opportunities').insert(row):await CL.sb.from('opportunities').update(row).eq('id',o.id);
   if(r.error){alert(/limite_diario/.test(r.error.message)?'Você já publicou 10 oportunidades hoje. Tente amanhã.':'Não foi possível salvar: '+r.error.message);return}
   if(typeof flash=='function')flash(n?'Oportunidade publicada no mural. Obrigado por compartilhar!':'Oportunidade atualizada.');opLoad(true)})}
function bindOpor(){if(S.tab!='opor')return;const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
 on('#oplogin',()=>typeof openAcct=='function'&&openAcct());on('#opre',()=>{OP.err='';OP.list=OP.list||null;opLoad(true)});on('#opnew',()=>opForm());
 const qi=$('#opq');if(qi)qi.oninput=()=>{OP.qq=qi.value;clearTimeout(OP._t);OP._t=setTimeout(()=>{const p=qi.selectionStart;render();const n=$('#opq');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}},250)};
 q('[data-opt]',b=>b.onclick=()=>{OP.t=b.dataset.opt;render()});
 q('[data-opx]',b=>b.onclick=()=>{OP.open[b.dataset.opx]=!OP.open[b.dataset.opx];render()});
 q('[data-ope]',b=>b.onclick=()=>opForm(OP.list.find(o=>o.id==b.dataset.ope)));
 q('[data-opd]',b=>b.onclick=async()=>{if(!confirm('Apagar esta oportunidade do mural?'))return;const r=await CL.sb.from('opportunities').delete().eq('id',+b.dataset.opd);if(r.error)alert('Não foi possível apagar: '+r.error.message);else{OP.list=OP.list.filter(o=>o.id!=b.dataset.opd);render()}});
 q('[data-oph]',b=>b.onclick=async()=>{const o=OP.list.find(x=>x.id==b.dataset.oph);const r=await CL.sb.from('opportunities').update({hidden:!o.hidden}).eq('id',o.id);if(r.error)alert(r.error.message);else opLoad(true)});
 q('[data-opr]',b=>b.onclick=()=>ask('Denunciar oportunidade',[{k:'r',l:'Motivo (ex.: golpe, vaga falsa, conteúdo ofensivo)',t:'area',v:''}],async v=>{const r=await CL.sb.from('opportunity_reports').insert({opp_id:+b.dataset.opr,reason:(v.r||'').slice(0,300)});
  if(r.error&&!/duplicate/.test(r.error.message))alert('Não foi possível enviar: '+r.error.message);else if(typeof flash=='function')flash('Denúncia enviada. Com 3 denúncias a vaga sai do ar até a moderação revisar.')}));
 const od=document.querySelector('.op-old');if(od)od.ontoggle=()=>{OP.enc=od.open}}
