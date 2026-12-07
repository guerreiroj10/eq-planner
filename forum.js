/* Fórum online (Supabase): leitura aberta; publicar, comentar, votar e denunciar exigem login. */
const FR={posts:[],votes:{},cm:{},open:null,loading:false,err:'',mod:false,reports:[],ch:null,tries:0,tag:'Todas',sort:'top',view:'lista',t:null};
const FTAGS=['Geral','Dúvida','Estágio','Intercâmbio','Provas','Materiais','Eventos'];
const _vForumLocal=vForum;
const fOn=()=>!!(typeof CL!='undefined'&&CL.sb);
const fAgo=t=>ago(Date.parse(t));
const fErr=e=>{const m=(e&&(e.message||e.hint))||String(e);if(/limite_posts/.test(m))return 'Você atingiu o limite de 5 posts por hora. Tente mais tarde.';if(/limite_comentarios/.test(m))return 'Você atingiu o limite de 30 comentários por hora.';if(/check constraint|violates/.test(m))return 'Confira o tamanho dos campos: título entre 3 e 140 caracteres, apelido entre 2 e 24.';if(/JWT|not authenticated|permission/i.test(m))return 'Entre na sua conta para fazer isso.';return 'Não foi possível concluir: '+m};
async function fLoad(){if(!fOn())return;FR.loading=true;FR.err='';
 try{let q=CL.sb.from('forum_posts').select('id,author,nick,curso,tag,title,body,score,comments,hidden,created_at').limit(60);
  q=FR.sort=='new'?q.order('created_at',{ascending:false}):q.order('score',{ascending:false}).order('created_at',{ascending:false});
  if(FR.tag!='Todas')q=q.eq('tag',FR.tag);
  const{data,error}=await q;if(error)throw error;FR.posts=data||[];
  FR.votes={};if(CL.user&&FR.posts.length){const r=await CL.sb.from('forum_votes').select('post_id,v').in('post_id',FR.posts.map(p=>p.id));(r.data||[]).forEach(x=>FR.votes[x.post_id]=x.v)}
  if(CL.user){const r=await CL.sb.rpc('forum_is_mod');FR.mod=!!r.data}else FR.mod=false;
  if(FR.mod){const r=await CL.sb.from('forum_reports').select('id,post_id,comment_id,reason,created_at').order('created_at',{ascending:false}).limit(50);FR.reports=r.data||[]}
  if(FR.open)await fLoadCm(FR.open,true)}
 catch(e){FR.err=fErr(e)}FR.loading=false;fPaint()}
async function fLoadCm(id,silent){const{data,error}=await CL.sb.from('forum_comments').select('id,post_id,author,nick,curso,body,hidden,created_at').eq('post_id',id).order('created_at',{ascending:true});if(!error)FR.cm[id]=data||[];if(!silent)fPaint()}
function fLive(){if(FR.ch||!fOn()||!CL.sb.channel)return;const re=()=>{clearTimeout(FR.t);FR.t=setTimeout(()=>{if(S.tab=='forum')fLoad()},600)};
 FR.ch=CL.sb.channel('forum').on('postgres_changes',{event:'*',schema:'public',table:'forum_posts'},re).on('postgres_changes',{event:'*',schema:'public',table:'forum_comments'},re).subscribe()}
const fMine=p=>CL.user&&p.author==CL.user.id;
function fPost(p){const v=FR.votes[p.id]||0,open=FR.open==p.id,cms=FR.cm[p.id]||[];
 return '<article class="card post fp'+(p.hidden?' f-hid':'')+'"><div class="vt"><button class="x'+(v==1?' ok':'')+'" data-fv="'+p.id+'/1" aria-label="Curtir" aria-pressed="'+(v==1)+'">▲</button><b>'+p.score+'</b><button class="x'+(v==-1?' bad':'')+'" data-fv="'+p.id+'/-1" aria-label="Não curtir" aria-pressed="'+(v==-1)+'">▼</button></div>'+
 '<div style="flex:1;min-width:0"><span class="tag">'+esc(p.tag)+'</span> <span class="mut">u/'+esc(p.nick)+(p.curso&&CURSOS[p.curso]?' · '+esc(cursoCurto(p.curso)):'')+' · há '+fAgo(p.created_at)+'</span>'+(p.hidden?' <span class="tag warn-t2">oculto pela moderação</span>':'')+
 '<h3 style="margin:4px 0">'+esc(p.title)+'</h3><div class="f-body">'+esc(p.body)+'</div>'+
 '<div class="sub"><button class="b o sm" data-fc="'+p.id+'">💬 '+p.comments+' comentário(s)</button>'+(CL.user&&!fMine(p)?'<button class="b o sm" data-frp="p'+p.id+'" title="Denunciar">⚑ Denunciar</button>':'')+(fMine(p)||FR.mod?'<button class="b o sm bad" data-fdp="'+p.id+'">Excluir</button>':'')+(FR.mod?'<button class="b o sm" data-fhp="'+p.id+'/'+(p.hidden?0:1)+'">'+(p.hidden?'Reexibir':'Ocultar')+'</button>':'')+'</div>'+
 (open?'<div class="f-cms">'+(cms.map(c=>'<div class="f-cm'+(c.hidden?' f-hid':'')+'"><span class="mut">u/'+esc(c.nick)+(c.curso&&CURSOS[c.curso]?' · '+esc(cursoCurto(c.curso)):'')+' · há '+fAgo(c.created_at)+(c.hidden?' · oculto':'')+'</span><p>'+esc(c.body)+'</p><div class="f-ca">'+(CL.user&&!fMine(c)?'<button class="lnk" data-frp="c'+c.id+'">Denunciar</button>':'')+(fMine(c)||FR.mod?'<button class="lnk" data-fdc="'+c.id+'/'+p.id+'">Excluir</button>':'')+(FR.mod?'<button class="lnk" data-fhc="'+c.id+'/'+p.id+'/'+(c.hidden?0:1)+'">'+(c.hidden?'Reexibir':'Ocultar')+'</button>':'')+'</div></div>').join('')||'<p class="mut">Nenhum comentário ainda.</p>')+
  (CL.user?'<form class="f-cf" data-fcf="'+p.id+'"><input placeholder="Escreva um comentário" maxlength="2000" required aria-label="Comentário"><button class="b g sm">Enviar</button></form>':'<p class="mut"><button class="lnk" data-flogin>Entre</button> para comentar.</p>')+'</div>':'')+'</div></article>'}
function fRepView(){if(!FR.reports.length)return '<div class="empty">Nenhuma denúncia pendente.</div>';
 return FR.reports.map(r=>{const p=FR.posts.find(x=>x.id==r.post_id);return '<div class="card"><span class="mut">'+(r.post_id?'Post':'Comentário')+' #'+(r.post_id||r.comment_id)+' · há '+fAgo(r.created_at)+'</span><p>'+esc(r.reason||'(sem motivo)')+'</p>'+(p?'<b>'+esc(p.title)+'</b>':'')+'<div class="sub">'+(r.post_id?'<button class="b o sm" data-fhp="'+r.post_id+'/1">Ocultar post</button>':'')+'<button class="b o sm" data-frr="'+r.id+'">Descartar denúncia</button></div></div>'}).join('')}
vForum=function(){if(!fOn())return _vForumLocal();
 if(!FR.posts.length&&!FR.loading&&!FR.err&&!FR.loaded){FR.loaded=1;setTimeout(fLoad,0)}fLive();
 const head='<div class="f-top"><div><h2>Fórum</h2><p class="mut">Dúvidas, dicas e materiais entre alunos da EQ. Leitura aberta; para publicar, entre na sua conta.</p></div>'+(CL.user?'<button class="b g" id="fnew">+ Nova discussão</button>':'<button class="b g" data-flogin>Entrar para publicar</button>')+'</div>'+
  '<div class="sub" style="margin:0 0 8px"><button class="b '+(FR.sort=='top'?'g':'o')+' sm" data-fso="top">Em alta</button><button class="b '+(FR.sort=='new'?'g':'o')+' sm" data-fso="new">Recentes</button>'+(FR.mod?'<button class="b '+(FR.view=='rep'?'g':'o')+' sm" data-fview="'+(FR.view=='rep'?'lista':'rep')+'">⚑ Denúncias ('+FR.reports.length+')</button>':'')+'</div>'+
  '<div class="chips f-tags">'+['Todas',...FTAGS].map(t=>'<button class="chip'+(FR.tag==t?' on':'')+'" data-ftag="'+t+'">'+t+'</button>').join('')+'</div>';
 let body;if(FR.err)body='<div class="card bad">'+esc(FR.err)+' <button class="b o sm" data-fre>Tentar de novo</button></div>';
 else if(FR.loading&&!FR.posts.length)body='<div class="empty">Carregando discussões…</div>';
 else if(FR.view=='rep'&&FR.mod)body=fRepView();
 else body=FR.posts.map(fPost).join('')||'<div class="empty">Nenhuma discussão nesta categoria. Que tal começar uma?</div>';
 return head+'<div id="fbox">'+body+'</div><p class="mut" style="margin-top:14px">Seja respeitoso. Não publique dados pessoais de colegas, provas ou gabaritos. Conteúdo fora das regras pode ser ocultado. Contato: <a href="mailto:eqplanner.contato@gmail.com">eqplanner.contato@gmail.com</a></p>'};
function fPaint(){if(S.tab=='forum')render()}
function fNew(){if(!CL.user)return openAcct();
 const go2=()=>ask('Nova discussão',[{k:'u',l:'Apelido público (aparece como u/apelido)',v:S.nick||''},{k:'tag',l:'Categoria',t:'sel',o:FTAGS.map(t=>[t,t]),v:FR.tag!='Todas'?FR.tag:'Geral'},{k:'t',l:'Título',v:''},{k:'x',l:'Texto',t:'area',v:''}],async o=>{
  const nick=(o.u||'').trim().slice(0,24);if(nick.length<2){alertF('Escolha um apelido com pelo menos 2 caracteres.');return}S.nick=nick;
  const{error}=await CL.sb.from('forum_posts').insert({nick,curso:cursoK(),tag:o.tag,title:(o.t||'').trim(),body:(o.x||'').trim()});if(error)alertF(fErr(error));else{FR.sort='new';fLoad()}});
 if(!S.frules){ask('Regras do Fórum',[{k:'ok',l:'Respeito sempre. Nada de dados pessoais de colegas, provas ou gabaritos, propaganda ou ofensas. O que você publica fica visível para todos. A moderação pode ocultar conteúdo fora das regras. Escreva "concordo" para continuar.',v:''}],o=>{if(/concordo/i.test(o.ok||'')){S.frules=1;save();setTimeout(go2,200)}});return}go2()}
function alertF(m){FR.err='';const b=$('#fbox');if(b){const d=document.createElement('div');d.className='card bad';d.textContent=m;b.prepend(d);setTimeout(()=>d.remove(),6000)}}
function bindForum(){if(S.tab!='forum'||!fOn())return;
 q('[data-flogin]',b=>b.onclick=e=>{e.preventDefault();openAcct()});const n=$('#fnew');if(n)n.onclick=fNew;
 q('[data-fre]',b=>b.onclick=fLoad);q('[data-fso]',b=>b.onclick=()=>{FR.sort=b.dataset.fso;fLoad()});q('[data-ftag]',b=>b.onclick=()=>{FR.tag=b.dataset.ftag;fLoad()});
 q('[data-fview]',b=>b.onclick=()=>{FR.view=b.dataset.fview;fPaint()});
 q('[data-fv]',b=>b.onclick=async()=>{if(!CL.user)return openAcct();const[id,v]=b.dataset.fv.split('/').map(Number),cur=FR.votes[id]||0;
  const r=cur==v?await CL.sb.from('forum_votes').delete().eq('post_id',id).eq('user_id',CL.user.id):await CL.sb.from('forum_votes').upsert({post_id:id,user_id:CL.user.id,v});if(r.error)alertF(fErr(r.error));else fLoad()});
 q('[data-fc]',b=>b.onclick=async()=>{const id=+b.dataset.fc;FR.open=FR.open==id?null:id;if(FR.open)await fLoadCm(id,true);fPaint()});
 q('[data-fcf]',f=>f.onsubmit=async e=>{e.preventDefault();const id=+f.dataset.fcf,i=f.querySelector('input'),t=i.value.trim();if(!t)return;
  if(!S.nick){ask('Seu apelido público',[{k:'u',l:'Apelido (aparece como u/apelido)',v:''}],o=>{const n2=(o.u||'').trim().slice(0,24);if(n2.length>=2){S.nick=n2;save();f.requestSubmit()}});return}
  f.querySelector('button').disabled=true;const{error}=await CL.sb.from('forum_comments').insert({post_id:id,nick:S.nick,curso:cursoK(),body:t});if(error){alertF(fErr(error));f.querySelector('button').disabled=false}else{await fLoadCm(id,true);fLoad()}});
 q('[data-fdp]',b=>b.onclick=async()=>{if(b.dataset.arm!='1'){b.dataset.arm='1';b.textContent='Confirmar exclusão';return}const{error}=await CL.sb.from('forum_posts').delete().eq('id',+b.dataset.fdp);if(error)alertF(fErr(error));else fLoad()});
 q('[data-fdc]',b=>b.onclick=async()=>{const[c,p]=b.dataset.fdc.split('/').map(Number);const{error}=await CL.sb.from('forum_comments').delete().eq('id',c);if(error)alertF(fErr(error));else{await fLoadCm(p,true);fLoad()}});
 q('[data-fhp]',b=>b.onclick=async()=>{const[id,h]=b.dataset.fhp.split('/').map(Number);const{error}=await CL.sb.from('forum_posts').update({hidden:!!h}).eq('id',id);if(error)alertF(fErr(error));else{if(h)await CL.sb.from('forum_reports').delete().eq('post_id',id);fLoad()}});
 q('[data-fhc]',b=>b.onclick=async()=>{const[c,p,h]=b.dataset.fhc.split('/').map(Number);const{error}=await CL.sb.from('forum_comments').update({hidden:!!h}).eq('id',c);if(error)alertF(fErr(error));else{if(h)await CL.sb.from('forum_reports').delete().eq('comment_id',c);await fLoadCm(p,true);fLoad()}});
 q('[data-frr]',b=>b.onclick=async()=>{await CL.sb.from('forum_reports').delete().eq('id',+b.dataset.frr);fLoad()});
 q('[data-frp]',b=>b.onclick=()=>{const k=b.dataset.frp,isP=k[0]=='p',id=+k.slice(1);ask('Denunciar '+(isP?'post':'comentário'),[{k:'r',l:'Motivo (opcional)',t:'area',v:''}],async o=>{const row=isP?{post_id:id,reason:(o.r||'').slice(0,300)}:{comment_id:id,reason:(o.r||'').slice(0,300)};const{error}=await CL.sb.from('forum_reports').insert(row);if(!error&&FR.mod)await fLoad();alertF(error?(/duplicate|unique/.test(error.message)?'Você já denunciou este conteúdo.':fErr(error)):'Denúncia enviada. Obrigado por ajudar a moderação.')})})}
