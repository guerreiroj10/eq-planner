/* Mentoria EQ: calouros (1º a 4º período) recebem mentor do 5º em diante; veteranos no período n recebem mentor do n+1 em diante.
   Pareamento automático no Supabase (mentoria_parear). Contato e notas só para o par; o mural de pedidos é aberto a quem está logado. */
const MT={d:null,loading:false,err:'',tried:false,open:{},form:null,rq:{},tab:'trilha'};
const MT_COLS='user_id,nome,periodo,curso,papel,quer_mentor,mentorar,vagas,areas,bio,ativo';
const MT_AREAS=[...new Set(Object.keys(typeof AREAS=='object'?AREAS:{}).concat(['Estágio','Iniciação científica','Intercâmbio','Mercado financeiro','Empreendedorismo','Mestrado e doutorado','Rotina de estudos']))];
const MT_TEMAS=['Disciplinas','Estágio','IC e pesquisa','Intercâmbio','Carreira','Vida no Fundão','Outro'];
const ROT=[
 {de:1,ate:2,t:'Primeiro ano',d:'Adaptação, base de Cálculo e Física e rotina de estudos.',q:['Como você organizava a semana no 1º período?','Quais disciplinas do básico pedem mais atenção e por quê?','Vale a pena procurar monitoria? Onde?','Como funcionam bandejão, ônibus internos e o CT no dia a dia?','O que você faria diferente no seu primeiro ano?']},
 {de:3,ate:4,t:'Ciclo básico pesado',d:'Fenômenos, Termodinâmica e as primeiras escolhas fora da sala.',q:['Como estudar para Fenômenos de Transporte e Termodinâmica?','Quando começar a procurar IC? Como chegar num professor?','Quais iniciativas (Legado, LIEQ, Fluxo…) valem para o meu perfil?','Como evitar acumular disciplinas e reprovações?','Já é hora de pensar em intercâmbio?']},
 {de:5,ate:6,t:'Ciclo profissional',d:'Optativas, IC ou estágio, intercâmbio e áreas da indústria.',q:['Quais optativas combinam com a área que eu gosto?','IC ou estágio agora: como decidir?','Como foi o seu processo de intercâmbio (ou por que não foi)?','Quais áreas da Engenharia Química estão contratando?','Como montar a grade sem choque e sem sobrecarga?']},
 {de:7,ate:8,t:'Estágio e mercado',d:'Currículo, processos seletivos e o estágio obrigatório.',q:['Pode revisar meu currículo e meu LinkedIn?','Como se preparar para dinâmicas e entrevistas de estágio?','Que empresas e programas valem a pena acompanhar?','Como conciliar estágio com as disciplinas que faltam?','O que você aprendeu no seu estágio que a faculdade não ensina?']},
 {de:9,ate:14,t:'Reta final',d:'Projeto final ou monografia, primeiro emprego e pós-graduação.',q:['Projeto Final ou Monografia: como escolher o tema e o orientador?','Trainee, emprego direto ou mestrado: como decidir?','Como negociar a primeira proposta?','Quais disciplinas deixar para o final e quais não?','Que contatos da EQ vale manter depois de formado?']}];
const rotOf=p=>ROT.find(r=>p>=r.de&&p<=r.ate)||ROT[0];
const mtLogged=()=>typeof CL!='undefined'&&CL.sb&&CL.user;
const mtUid=()=>mtLogged()?CL.user.id:'';
const fdt=s=>{const d=new Date(s);return d.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'short'})+' · '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})};
const selo=s=>{if(!s)return null;const c=s.conversas||0,m=+s.media||0;return c>=10&&m>=4.5?['Ouro','#e9b949']:c>=5&&m>=4?['Prata','#b8c4d6']:c>=1?['Bronze','#c98a55']:['Novo mentor','#3cc2ab']};

/* ---------- acesso ao Supabase (trocável nos testes) ---------- */
const MTAPI={
 async load(){const sb=CL.sb,uid=mtUid(),out={};
  const[st,pr,pairs,rq]=await Promise.all([sb.rpc('mentoria_stats'),sb.from('mentor_profiles').select(MT_COLS).eq('user_id',uid).maybeSingle(),
   sb.from('mentor_pairs').select('*').order('created_at',{ascending:false}),sb.from('mentor_requests').select('*').order('created_at',{ascending:false}).limit(60)]);
  for(const r of[pr,pairs,rq])if(r.error)throw r.error;
  out.stats=st.data||{};out.me=pr.data;out.pairs=pairs.data||[];out.req=rq.data||[];
  const ids=[...new Set(out.pairs.map(x=>x.mentor==uid?x.mentee:x.mentor))],pids=out.pairs.filter(x=>x.status!='recusado').map(x=>x.id);
  const[pp,mm,nn,fb]=await Promise.all([ids.length?sb.from('mentor_profiles').select(MT_COLS).in('user_id',ids):{data:[]},
   pids.length?sb.from('mentor_meetings').select('*').in('pair_id',pids).order('quando'):{data:[]},
   pids.length?sb.from('mentor_notes').select('*').in('pair_id',pids).order('created_at',{ascending:false}):{data:[]},
   sb.from('mentor_feedback').select('meeting_id,nota')]);
  out.people={};(pp.data||[]).forEach(p=>out.people[p.user_id]=p);out.meet=mm.data||[];out.notes=nn.data||[];out.fb=fb.data||[];
  out.contato={};out.selo={};const act=out.pairs.filter(x=>x.status=='ativo'||x.status=='proposto');
  await Promise.all(act.map(async x=>{const o=x.mentor==uid?x.mentee:x.mentor;if(x.status=='ativo'){const c=await sb.rpc('mentoria_contato',{u:o});out.contato[o]=c.data||''}
   if(x.mentee==uid){const s=await sb.rpc('mentoria_selo',{u:o});out.selo[o]=s.data}}));
  if(out.me){const c=await sb.rpc('mentoria_contato',{u:uid});out.myContato=c.data||'';const rc=await sb.from('mentor_replies').select('id',{count:'exact',head:true}).eq('author',uid);out.myReplies=rc.count||0;if(out.me.mentorar){const s=await sb.rpc('mentoria_selo',{u:uid});out.selo[uid]=s.data}}
  return out},
 async saveProfile(p){const c=p.contato||'';delete p.contato;const r=await CL.sb.from('mentor_profiles').upsert(Object.assign({user_id:mtUid()},p)).select(MT_COLS).single();if(r.error)throw r.error;
  const k=await CL.sb.from('mentor_contacts').upsert({user_id:mtUid(),contato:c});if(k.error)throw k.error;return r.data},
 async leave(){const r=await CL.sb.from('mentor_profiles').update({ativo:false}).eq('user_id',mtUid()).select('user_id');if(r.error)throw r.error},
 async rpc(fn,args){const r=await CL.sb.rpc(fn,args||{});if(r.error)throw r.error;return r.data},
 async ins(t,row){const r=await CL.sb.from(t).insert(row).select('*').single();if(r.error)throw r.error;return r.data},
 async upd(t,id,patch,key){const r=await CL.sb.from(t).update(patch).eq(key||'id',id).select('*');if(r.error)throw r.error;return r.data},
 async del(t,id){const r=await CL.sb.from(t).delete().eq('id',id);if(r.error)throw r.error},
 async replies(id){const r=await CL.sb.from('mentor_replies').select('*').eq('request_id',id).order('created_at');if(r.error)throw r.error;return r.data||[]}};
const mtErr=e=>{const m=(e&&(e.hint||e.message))||String(e);return /limite_/.test(m)?(e.hint||'Limite atingido, tente mais tarde.'):/row-level|permission/i.test(m)?'Sem permissão para isso.':m};
async function mtLoad(force){if(MT.loading)return;if(!mtLogged()){MT.d=null;try{if(typeof CL!='undefined'&&CL.sb){const s=await CL.sb.rpc('mentoria_stats');MT.stats=s.data||null;if(S.tab=='mentoria')render()}}catch(e){}return}
 if(MT.d&&!force)return;MT.loading=true;
 try{let d=await MTAPI.load();const uid=mtUid();
  if(d.me&&d.me.ativo&&d.me.quer_mentor&&!MT.tried&&!d.pairs.some(x=>x.mentee==uid&&(x.status=='proposto'||x.status=='ativo'))){MT.tried=true;const id=await MTAPI.rpc('mentoria_parear');if(id)d=await MTAPI.load()}
  d.myReplies=d.myReplies||0;MT.d=d;MT.err='';mtSyncEv()}catch(e){MT.err=mtErr(e)}MT.loading=false;if(S.tab=='mentoria'||(S.tab=='home'||S.tab=='agenda')&&MT.evChanged){MT.evChanged=false;render()}}

/* ---------- faixa do topo: rede de conexões ---------- */
function mtHero(){const st=(MT.d&&MT.d.stats)||MT.stats||{};
 const N=[[8,30],[20,70],[31,22],[44,58],[56,18],[66,74],[77,36],[90,64],[14,48],[50,86],[84,14],[96,32]],E=[[0,2],[0,8],[8,1],[2,3],[3,1],[2,4],[4,6],[3,5],[5,9],[6,7],[4,10],[6,11],[7,11],[3,6],[9,1]];
 const svg='<svg class="mt-net" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+E.map(([a,b],i)=>'<line x1="'+N[a][0]+'" y1="'+N[a][1]+'" x2="'+N[b][0]+'" y2="'+N[b][1]+'" style="animation-delay:'+(i*.35)+'s"/>').join('')+'</svg>'+
  N.map(([x,y],i)=>'<i class="mt-nd'+(i%4==0?' big':i%3==0?' tl':'')+'" style="left:'+x+'%;top:'+y+'%;animation-delay:'+(i*.4)+'s"></i>').join('');
 const chip=(n,l)=>'<span class="mt-st"><b>'+(n==null?'–':n)+'</b>'+l+'</span>';
 return '<section class="mt-hero">'+svg+'<div class="mt-hc"><span class="mt-kick">Comunidade EQ</span><h2>Mentoria EQ</h2><p>Quem já passou pelo caminho ajuda quem está chegando. Calouros ganham um veterano de referência; veteranos trocam com quem está um passo à frente.</p>'+
  '<div class="mt-sts">'+chip(st.mentores,'mentores')+chip(st.pares,'pares ativos')+chip(st.conversas_mes,'conversas no mês')+(st.esperando?chip(st.esperando,'esperando mentor'):'')+'</div></div></section>'}

/* ---------- inscrição ---------- */
function mtFormHTML(){const me=(MT.d&&MT.d.me)||{},f=MT.form||(MT.form={papel:me.papel||((+S.me?.per||1)<=4?'calouro':'veterano'),nome:me.nome||'',periodo:me.periodo||(+(S.me&&S.me.per)||''),areas:me.areas||((S.me&&S.me.areas)||[]).filter(a=>MT_AREAS.includes(a)),bio:me.bio||'',contato:(MT.d&&MT.d.myContato)||'',mentorar:me.papel?me.mentorar:true,quer:me.papel?me.quer_mentor:false,vagas:me.vagas||1});
 const cal=f.papel=='calouro',opts=cal?[1,2,3,4]:[5,6,7,8,9,10,11,12,13,14];
 return '<section class="card mt-ins"><h3>'+(me.papel?'Editar minha inscrição':'Participar da mentoria')+'</h3>'+
  '<div class="mt-bin" role="radiogroup" aria-label="Como você quer participar">'+
   '<button type="button" role="radio" aria-checked="'+cal+'" class="mt-opt'+(cal?' on':'')+'" data-mtp="calouro"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5z M6 10.5V15c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/></svg><b>Calouro</b><span>Do 1º ao 4º período. Recebo um mentor do 5º período em diante.</span></button>'+
   '<button type="button" role="radio" aria-checked="'+!cal+'" class="mt-opt'+(!cal?' on':'')+'" data-mtp="veterano"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg><b>Veterano</b><span>Do 5º período em diante. Posso ser mentor e também ter um mentor de período mais avançado.</span></button></div>'+
  '<div class="mt-grid"><label>Nome que o seu par vai ver<input id="mtn" maxlength="60" value="'+esc(f.nome)+'" placeholder="Ex.: Ana Souza"></label>'+
   '<label>Período atual<select id="mtper"><option value="">escolha</option>'+opts.map(p=>'<option value="'+p+'"'+(+f.periodo==p?' selected':'')+'>'+p+'º período</option>').join('')+'</select></label>'+'<p class="mut" style="grid-column:1/-1;margin:0">Curso no seu perfil: <b>'+esc(cursoNome())+'</b>. Para trocar, use o seletor de curso no Plano de estudos.</p>'+
   '<label>Contato para o par (opcional)<input id="mtc" maxlength="80" value="'+esc(f.contato)+'" placeholder="WhatsApp, Instagram ou e-mail"><small class="mut">Só aparece depois que o par for aceito.</small></label></div>'+
  (!cal?'<div class="mt-vet"><label class="ck"><input type="checkbox" id="mtm"'+(f.mentorar?' checked':'')+'> Quero ser mentor</label>'+
   (f.mentorar?'<label class="mt-vg">Quantos mentorados ao mesmo tempo<select id="mtv">'+[1,2,3].map(v=>'<option'+(+f.vagas==v?' selected':'')+'>'+v+'</option>').join('')+'</select></label>':'')+
   '<label class="ck"><input type="checkbox" id="mtq"'+(f.quer?' checked':'')+'> Também quero um mentor'+(f.periodo?' (do '+(+f.periodo+1)+'º período em diante)':'')+'</label></div>':'')+
  '<fieldset class="mt-ar"><legend>Áreas de interesse (até 8): ajudam a escolher o par</legend>'+MT_AREAS.map(a=>'<button type="button" class="chip2'+(f.areas.includes(a)?' on':'')+'" aria-pressed="'+f.areas.includes(a)+'" data-mta="'+esc(a)+'">'+esc(a)+'</button>').join('')+'</fieldset>'+
  '<label>Sobre você (opcional)<textarea id="mtb" maxlength="280" rows="2" placeholder="O que você gosta, o que já fez, o que procura">'+esc(f.bio)+'</textarea></label>'+
  '<p class="err" id="mterr" hidden></p><div class="sub"><button class="b g" id="mtsave">'+(me.papel?'Salvar':'Quero participar')+'</button>'+(me.papel?'<button class="b o" id="mtcancel">Cancelar</button>':'')+'</div>'+
  '<p class="mut" style="margin:8px 0 0">O pareamento é automático: o site procura quem está no período certo, tem áreas em comum e vaga livre. O mentor recebe a proposta e aceita ou recusa.</p></section>'}

/* ---------- meu par ---------- */
function mtPeople(){const d=MT.d,uid=mtUid(),pr=d.pairs.filter(x=>x.status=='proposto'||x.status=='ativo');
 return{asMentee:pr.find(x=>x.mentee==uid),asMentor:pr.filter(x=>x.mentor==uid)}}
function mtCard(x,role){const d=MT.d,uid=mtUid(),o=x.mentor==uid?x.mentee:x.mentor,p=d.people[o]||{nome:'Aluno',periodo:'?',areas:[]},sl=role=='mentor'?selo(d.selo[o]):null,prop=x.status=='proposto';
 const comuns=(p.areas||[]).filter(a=>(d.me.areas||[]).includes(a));
 return '<article class="mt-pc'+(prop?' prop':'')+'"><div class="mt-pch"><span class="mt-av" aria-hidden="true">'+esc((p.nome||'?')[0].toUpperCase())+'</span><div><small>'+(role=='mentor'?'Seu mentor':'Seu mentorado')+(prop?' · proposta':'')+'</small><b>'+esc(p.nome)+'</b><span class="mut">'+p.periodo+'º período'+(p.curso&&CURSOS[p.curso]?' · '+esc(cursoCurto(p.curso)):'')+(sl?' · <i class="mt-selo" style="--c:'+sl[1]+'">'+sl[0]+'</i>':'')+'</span></div></div>'+
  (p.bio?'<p class="mt-bio">'+esc(p.bio)+'</p>':'')+(comuns.length?'<div class="mt-tags">'+comuns.map(a=>'<span>'+esc(a)+'</span>').join('')+'</div>':'')+
  (prop&&role=='mentee'?'<div class="sub"><button class="b g sm" data-mtr="'+x.id+'" data-ok="1">Aceitar</button><button class="b o sm" data-mtr="'+x.id+'" data-ok="0">Recusar</button></div><p class="mut">Ao aceitar, vocês veem o contato um do outro e podem marcar conversas.</p>':
   prop?'<p class="mut">Aguardando o mentor aceitar. Você recebe o contato assim que ele aceitar.</p><div class="sub"><button class="b o sm" data-mtend="'+x.id+'">Cancelar pedido</button></div>':
   '<p class="mt-ct">'+(d.contato[o]?'Contato: <b>'+esc(d.contato[o])+'</b>':'<span class="mut">Sem contato cadastrado: combinem pelas conversas abaixo.</span>')+'</p>'+
   '<div class="sub"><button class="b g sm" data-mtmk="'+x.id+'">Marcar conversa</button><button class="b o sm" data-mtnt="'+x.id+'">Escrever nota</button><button class="b o sm" data-mtend="'+x.id+'">Encerrar mentoria</button></div>')+'</article>'}
function mtPar(){const d=MT.d,me=d.me,{asMentee,asMentor}=mtPeople(),sl=me.mentorar?selo(d.selo[mtUid()]):null;let h='';
 if(me.quer_mentor)h+=asMentee?mtCard(asMentee,'mentor'):'<article class="mt-pc empty"><b>Procurando um mentor para você</b><p class="mut">Ainda não há mentor livre '+(me.periodo<=4?'do 5º período em diante':'do '+(me.periodo+1)+'º período em diante')+'. Tentamos de novo sempre que você abrir esta aba; avise colegas veteranos para se inscreverem.</p><button class="b o sm" id="mtretry">Procurar agora</button></article>';
 if(me.mentorar)h+=asMentor.length?asMentor.map(x=>mtCard(x,'mentee')).join(''):'<article class="mt-pc empty"><b>Ainda sem mentorados</b><p class="mut">Você tem '+me.vagas+' vaga'+(me.vagas>1?'s':'')+'. Quando um aluno do período certo procurar mentor, a proposta aparece aqui.</p></article>';
 return '<div class="mt-sh"><h3>Meus pares</h3>'+(sl?'<span class="mt-selo big" style="--c:'+sl[1]+'" title="'+(d.selo[mtUid()].conversas||0)+' conversas realizadas'+(d.selo[mtUid()].media?', média '+d.selo[mtUid()].media:'')+'">Selo de mentor: '+sl[0]+'</span>':'')+'<button class="b o sm" id="mtedit">Editar inscrição</button></div><div class="mt-pcs">'+h+'</div>'}

/* ---------- conversas ---------- */
function gcal(m,par){const a=new Date(m.quando),b=new Date(a.getTime()+(m.duracao||60)*6e4),f=x=>x.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Mentoria EQ · '+par)+'&dates='+f(a)+'/'+f(b)+'&details='+encodeURIComponent((m.tema?'Tema: '+m.tema+'\n':'')+(m.link?'Link: '+m.link+'\n':'')+'Marcado pelo EQ Planner')+'&location='+encodeURIComponent(m.local||m.link||'')}
function mtOther(pid){const x=MT.d.pairs.find(p=>p.id==pid);if(!x)return 'par';const o=x.mentor==mtUid()?x.mentee:x.mentor;return (MT.d.people[o]||{}).nome||'par'}
function mtConversas(){const d=MT.d,now=Date.now(),fut=d.meet.filter(m=>m.status=='marcada'&&new Date(m.quando).getTime()>now-36e5*3),pas=d.meet.filter(m=>m.status=='realizada').slice(-5).reverse(),rated=new Set(d.fb.map(f=>f.meeting_id));
 const pend=d.meet.filter(m=>m.status=='marcada'&&new Date(m.quando).getTime()<=now-36e5*3);
 const row=m=>'<li class="mt-mt"><div class="mt-dt"><b>'+new Date(m.quando).getDate()+'</b><small>'+new Date(m.quando).toLocaleDateString('pt-BR',{month:'short'}).replace('.','')+'</small></div><div class="mt-mi"><b>'+esc(m.tema||'Conversa de mentoria')+'</b><span class="mut">com '+esc(mtOther(m.pair_id))+' · '+fdt(m.quando)+(m.local?' · '+esc(m.local):'')+'</span>'+(m.link?'<a href="'+esc(m.link)+'" target="_blank" rel="noopener">Entrar na chamada</a>':'')+'</div>'+
  '<div class="mt-ma">'+(m.status=='marcada'?'<a class="b o sm" href="'+gcal(m,mtOther(m.pair_id))+'" target="_blank" rel="noopener">+ Google Agenda</a><button class="b o sm" data-mtdone="'+m.id+'">Aconteceu</button><button class="b o sm" data-mtcan="'+m.id+'" aria-label="Cancelar conversa">Cancelar</button>':
   rated.has(m.id)?'<span class="mut">✓ avaliada</span>':'<button class="b g sm" data-mtfb="'+m.id+'">Avaliar</button>')+'</div></li>';
 return '<section class="card"><div class="mt-sh"><h3>Próximas conversas</h3></div>'+(fut.length?'<ul class="mt-ml">'+fut.map(row).join('')+'</ul>':'<p class="mut">Nenhuma conversa marcada. Use "Marcar conversa" no card do seu par.</p>')+
  (pend.length?'<h4>Já passaram: aconteceram?</h4><ul class="mt-ml">'+pend.map(row).join('')+'</ul>':'')+(pas.length?'<h4>Últimas realizadas</h4><ul class="mt-ml">'+pas.map(row).join('')+'</ul>':'')+'</section>'}

/* ---------- notas ---------- */
function mtNotas(){const d=MT.d,q=norm(MT.nq||''),fp=MT.nf||'',ps=[...new Set(d.notes.map(n=>n.pair_id))],L=d.notes.filter(n=>(!fp||n.pair_id==fp)&&(!q||norm(n.titulo+' '+n.corpo).includes(q)));
 return '<section class="card"><div class="mt-sh"><h3>Notas das reuniões</h3><span class="mut">Só você e o seu par leem.</span></div>'+
  (d.notes.length?'<div class="mt-nf"><input id="mtnq" placeholder="Buscar nas notas" value="'+esc(MT.nq||'')+'" aria-label="Buscar nas notas">'+(ps.length>1?'<select id="mtnf" aria-label="Filtrar por par"><option value="">Todos os pares</option>'+ps.map(p=>'<option value="'+p+'"'+(fp==p?' selected':'')+'>'+esc(mtOther(p))+'</option>').join('')+'</select>':'')+'</div>':'')+
  (L.length?'<div class="mt-nl">'+L.map(n=>{const m=n.meeting_id&&d.meet.find(x=>x.id==n.meeting_id),op=MT.open['n'+n.id];return '<article class="mt-nt"><button class="mt-nth" data-mtno="'+n.id+'" aria-expanded="'+!!op+'"><b>'+esc(n.titulo)+'</b><span class="mut">'+(n.author==mtUid()?'você':esc(mtOther(n.pair_id)))+' · '+new Date(n.created_at).toLocaleDateString('pt-BR')+(m?' · conversa de '+new Date(m.quando).toLocaleDateString('pt-BR'):'')+'</span></button>'+
   (op?'<div class="mt-ntb">'+esc(n.corpo).replace(/\n/g,'<br>')+(n.author==mtUid()?'<div class="sub"><button class="b o sm" data-mtnd="'+n.id+'">Apagar</button></div>':'')+'</div>':'')+'</article>'}).join('')+'</div>':'<p class="mut">'+(d.notes.length?'Nada encontrado.':'Depois de cada conversa, registre o que combinaram: dicas, links, próximos passos.')+'</p>')+'</section>'}

/* ---------- roteiro ---------- */
function mtRoteiro(){const d=MT.d,{asMentee,asMentor}=mtPeople(),uid=mtUid();let per=d.me.periodo;
 const ativos=asMentor.filter(x=>x.status=='ativo');if(ativos.length)per=(d.people[ativos[0].mentee]||{}).periodo||per;
 const r=rotOf(+per);
 return '<section class="card"><div class="mt-sh"><h3>Roteiro de conversa</h3><span class="mut">'+(ativos.length?'Para o seu mentorado no '+per+'º período':'Para quem está no '+per+'º período')+'</span></div>'+
  '<div class="mt-rt" role="tablist" aria-label="Etapas do curso">'+ROT.map(x=>'<button role="tab" aria-selected="'+(x===r)+'" class="chip2'+(x===r?' on':'')+'" data-mtrt="'+x.de+'">'+x.de+'º'+(x.ate<14?'–'+x.ate+'º':'+')+'</button>').join('')+'</div>'+
  (()=>{const x=MT.rt?ROT.find(z=>z.de==MT.rt):r;return '<h4>'+x.t+'</h4><p class="mut">'+x.d+'</p><ol class="mt-q">'+x.q.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ol>'})()+'</section>'}

/* ---------- mural ---------- */
function mtMural(){const d=MT.d,uid=mtUid(),L=d.req.filter(r=>!MT.rf||r.tema==MT.rf);
 return '<section class="card"><div class="mt-sh"><h3>Mural de pedidos</h3><span class="mut">Dúvida pontual? Qualquer veterano pode responder.</span><button class="b g sm" id="mtnew">Novo pedido</button></div>'+
  '<div class="mt-rt">'+['',...MT_TEMAS].map(t=>'<button class="chip2'+((MT.rf||'')==t?' on':'')+'" data-mtrf="'+esc(t)+'">'+(t||'Todos')+'</button>').join('')+'</div>'+
  (L.length?'<div class="mt-rl">'+L.map(r=>{const op=MT.open['r'+r.id],rp=MT.rq[r.id];return '<article class="mt-rq'+(r.resolvido?' ok':'')+(r.hidden?' hid':'')+'"><button class="mt-rqh" data-mtro="'+r.id+'" aria-expanded="'+!!op+'"><span class="tag">'+esc(r.tema)+'</span><b>'+esc(r.titulo)+'</b><span class="mut">'+esc(r.nome)+(r.periodo?' · '+r.periodo+'º':'')+' · '+r.respostas+' resposta'+(r.respostas==1?'':'s')+(r.resolvido?' · ✓ resolvido':'')+(r.hidden?' · oculto':'')+'</span></button>'+
   (op?'<div class="mt-rqb">'+(r.corpo?'<p>'+esc(r.corpo).replace(/\n/g,'<br>')+'</p>':'')+(rp?rp.map(a=>'<div class="mt-rp'+(a.hidden?' hid':'')+'"><b>'+esc(a.nome)+(a.periodo?' · '+a.periodo+'º':'')+'</b><p>'+esc(a.corpo).replace(/\n/g,'<br>')+'</p>'+((a.author==uid||TUR.mod)?'<button class="lnk" data-mtrpd="'+a.id+'" data-rq="'+r.id+'">'+(a.author==uid?'Apagar':'Ocultar')+'</button>':'')+'</div>').join(''):'<p class="mut">Carregando…</p>')+
    '<div class="mt-rpf"><textarea id="mtrp'+r.id+'" rows="2" maxlength="2000" placeholder="Escreva uma resposta" aria-label="Resposta"></textarea><button class="b g sm" data-mtrps="'+r.id+'">Responder</button></div>'+
    '<div class="sub">'+(r.author==uid?'<button class="b o sm" data-mtrok="'+r.id+'">'+(r.resolvido?'Reabrir':'Marcar como resolvido')+'</button><button class="b o sm" data-mtrdel="'+r.id+'">Apagar</button>':'')+(TUR.mod&&r.author!=uid?'<button class="b o sm bad" data-mtrhd="'+r.id+'">'+(r.hidden?'Mostrar':'Ocultar')+'</button>':'')+'</div></div>':'')+'</article>'}).join('')+'</div>':'<p class="mut">Nenhum pedido'+(MT.rf?' neste tema':'')+' ainda.</p>')+'</section>'}

/* ---------- tela ---------- */
function vMentoria(){setTimeout(()=>mtLoad(),0);let body;
 if(!mtLogged())body='<section class="card mt-cta"><h3>Entre para participar</h3><p>A mentoria liga você a um colega pela conta do EQ Planner: o par, as conversas e as notas ficam salvos nela.</p><button class="b g" id="mtlogin">Entrar ou criar conta</button></section>'+mtComo();
 else if(!MT.d)body=MT.err?'<section class="card"><p class="err">Não consegui carregar a mentoria: '+esc(MT.err)+'</p><button class="b o" id="mtreload">Tentar de novo</button></section>':'<section class="card"><p class="mut">Carregando…</p></section>';
 else if(!MT.d.me||!MT.d.me.ativo||MT.edit)body=mtFormHTML()+(MT.d.me?'':mtComo());
 else{const t=MT.tab;body=mtReminder()+'<div class="mt-tabs seg" role="tablist">'+[['trilha','Trilha'],['par','Meu par'],['conv','Conversas'],['notas','Notas'],['rot','Roteiro'],['mural','Mural']].map(([k,l])=>'<button role="tab" aria-selected="'+(t==k)+'" class="'+(t==k?'on':'')+'" data-mtt="'+k+'">'+l+'</button>').join('')+'</div>'+
  '<div class="mt-body t-'+t+'"><div class="mt-s s-trilha">'+mtTrilha()+'</div><div class="mt-s s-par">'+mtPar()+'</div><div class="mt-s s-conv">'+mtConversas()+'</div><div class="mt-two"><div class="mt-s s-notas">'+mtNotas()+'</div><div class="mt-s s-rot">'+mtRoteiro()+'</div></div><div class="mt-s s-mural">'+mtMural()+'</div></div>'+
  '<p class="mut mt-out"><button class="lnk" id="mtleave">Sair do programa de mentoria</button></p>'}
 return '<div class="mt">'+mtHero()+body+'</div>'}
function mtComo(){return '<section class="card mt-how"><h3>Como funciona</h3><ol><li><b>Inscreva-se</b> como calouro (1º ao 4º período) ou veterano (5º em diante).</li><li><b>O site forma o par</b>: calouro com mentor do 5º período em diante; veterano no período n com mentor do n+1 em diante, priorizando áreas em comum.</li><li><b>O mentor aceita</b> e vocês veem o contato um do outro.</li><li><b>Marquem conversas</b>, sigam o roteiro da etapa e registrem notas que só vocês dois leem.</li><li><b>Avalie</b> cada conversa: mentores bem avaliados ganham selo Bronze, Prata e Ouro.</li></ol></section>'}

/* ---------- ações ---------- */
async function mtAct(fn,okMsg){try{await fn();if(okMsg)flash(okMsg);await mtLoad(true)}catch(e){flash('Não deu certo: '+esc(mtErr(e)))}}
function mtMeetDlg(pid,m){const d=crDlg(),dt=m?new Date(m.quando):new Date(Date.now()+864e5*2),loc=new Date(dt.getTime()-dt.getTimezoneOffset()*6e4).toISOString().slice(0,16);
 const per=(()=>{const x=MT.d.pairs.find(p=>p.id==pid);return x?(MT.d.people[x.mentee]||MT.d.me).periodo:MT.d.me.periodo})(),r=rotOf(+per);
 d.innerHTML='<form method="dialog" class="wz"><div class="row"><b>Marcar conversa com '+esc(mtOther(pid))+'</b><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
  '<label>Quando<input type="datetime-local" id="mmq" value="'+loc+'" required></label><label>Duração<select id="mmd">'+[30,45,60,90].map(x=>'<option value="'+x+'"'+(x==60?' selected':'')+'>'+x+' min</option>').join('')+'</select></label>'+
  '<label>Tema<input id="mmt" maxlength="120" list="mmtl" placeholder="Ex.: Escolha de optativas"><datalist id="mmtl">'+r.q.map(q=>'<option value="'+esc(q)+'">').join('')+'</datalist></label>'+
  '<label>Local (opcional)<input id="mml" maxlength="120" placeholder="Ex.: Bandejão do CT, sala E-208"></label><label>Link da chamada (opcional)<input id="mmk" maxlength="300" placeholder="https://meet.google.com/…"></label>'+
  '<p class="err" id="mmerr" hidden></p><div class="sub"><button type="button" class="b g" id="mmok">Marcar</button><button class="b o" value="x">Cancelar</button></div></form>';
 if(!d.open)d.showModal();d.querySelector('#mmok').onclick=async()=>{const g=s=>d.querySelector(s).value.trim(),e=d.querySelector('#mmerr'),q=g('#mmq'),k=g('#mmk');
  if(!q){e.hidden=false;e.textContent='Escolha dia e hora.';return}if(k&&!/^https:\/\//i.test(k)){e.hidden=false;e.textContent='O link precisa começar com https://';return}
  d.close();await mtAct(()=>MTAPI.ins('mentor_meetings',{pair_id:pid,quando:new Date(q).toISOString(),duracao:+g('#mmd'),tema:g('#mmt'),local:g('#mml'),link:k}),'Conversa marcada. Use "+ Google Agenda" para receber lembrete.')}}
function mtNoteDlg(pid){const d=crDlg(),ms=MT.d.meet.filter(m=>m.pair_id==pid&&m.status!='cancelada');
 d.innerHTML='<form method="dialog" class="wz"><div class="row"><b>Nota da mentoria com '+esc(mtOther(pid))+'</b><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
  '<label>Título<input id="ntt" maxlength="120" placeholder="Ex.: Plano para o estágio"></label>'+(ms.length?'<label>Conversa (opcional)<select id="ntm"><option value="">nenhuma</option>'+ms.map(m=>'<option value="'+m.id+'">'+fdt(m.quando)+(m.tema?' · '+esc(m.tema):'')+'</option>').join('')+'</select></label>':'')+
  '<label>Resumo<textarea id="ntc" rows="7" maxlength="4000" placeholder="O que conversaram, dicas, links e próximos passos"></textarea></label><p class="mut">Só você e '+esc(mtOther(pid))+' podem ler.</p>'+
  '<p class="err" id="nterr" hidden></p><div class="sub"><button type="button" class="b g" id="ntok">Salvar nota</button><button class="b o" value="x">Cancelar</button></div></form>';
 if(!d.open)d.showModal();d.querySelector('#ntok').onclick=async()=>{const t=d.querySelector('#ntt').value.trim(),c=d.querySelector('#ntc').value.trim(),m=d.querySelector('#ntm'),e=d.querySelector('#nterr');
  if(t.length<2||!c){e.hidden=false;e.textContent='Escreva um título e o resumo.';return}d.close();await mtAct(()=>MTAPI.ins('mentor_notes',{pair_id:pid,titulo:t,corpo:c,meeting_id:m&&m.value?+m.value:null}),'Nota salva.')}}
function mtFbDlg(mid){const d=crDlg();let n=0;const paint=()=>{d.innerHTML='<form method="dialog" class="wz"><div class="row"><b>Como foi a conversa?</b><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
  '<div class="mt-stars" role="radiogroup" aria-label="Nota de 1 a 5">'+[1,2,3,4,5].map(i=>'<button type="button" role="radio" aria-checked="'+(n==i)+'" aria-label="'+i+' de 5" class="'+(i<=n?'on':'')+'" data-st="'+i+'">★</button>').join('')+'</div>'+
  '<label>Comentário (opcional, só você vê)<textarea id="fbc" rows="3" maxlength="500"></textarea></label><p class="mut">A nota dos mentorados entra na média do selo do mentor; o comentário não é mostrado a ninguém.</p>'+
  '<div class="sub"><button type="button" class="b g" id="fbok"'+(n?'':' disabled')+'>Enviar</button><button class="b o" value="x">Depois</button></div></form>';
  d.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{n=+b.dataset.st;const c=d.querySelector('#fbc').value;paint();d.querySelector('#fbc').value=c});
  d.querySelector('#fbok').onclick=async()=>{const c=d.querySelector('#fbc').value.trim();d.close();await mtAct(()=>MTAPI.ins('mentor_feedback',{meeting_id:mid,nota:n,comentario:c}),'Obrigado pela avaliação!')}};
 paint();if(!d.open)d.showModal()}
function mtReqDlg(){const d=crDlg(),me=MT.d.me;d.innerHTML='<form method="dialog" class="wz"><div class="row"><b>Novo pedido no mural</b><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
  '<label>Tema<select id="rqt">'+MT_TEMAS.map(t=>'<option>'+t+'</option>').join('')+'</select></label><label>Pergunta<input id="rqi" maxlength="140" placeholder="Ex.: Vale a pena fazer IC no 4º período?"></label>'+
  '<label>Detalhes (opcional)<textarea id="rqc" rows="4" maxlength="2000"></textarea></label><p class="mut">Aparece com o seu nome da mentoria ('+esc(me.nome)+') para todos os alunos logados.</p>'+
  '<p class="err" id="rqerr" hidden></p><div class="sub"><button type="button" class="b g" id="rqok">Publicar</button><button class="b o" value="x">Cancelar</button></div></form>';
 if(!d.open)d.showModal();d.querySelector('#rqok').onclick=async()=>{const t=d.querySelector('#rqi').value.trim(),e=d.querySelector('#rqerr');if(t.length<4){e.hidden=false;e.textContent='Escreva a pergunta.';return}
  d.close();MT.tab='mural';await mtAct(()=>MTAPI.ins('mentor_requests',{nome:me.nome,periodo:me.periodo,tema:d.querySelector('#rqt').value,titulo:t,corpo:d.querySelector('#rqc').value.trim()}),'Pedido publicado.')}}
async function mtLoadReplies(id){try{MT.rq[id]=await MTAPI.replies(id)}catch(e){MT.rq[id]=[]}if(S.tab=='mentoria')render()}

function bindMentoria(){if(S.tab!='mentoria')return;const g=s=>$(s),on=(s,f)=>{const e=g(s);if(e)e.onclick=f};
 on('#mtlogin',()=>typeof openAcct=='function'&&openAcct());on('#mtreload',()=>{MT.err='';mtLoad(true)});
 on('#mtedit',()=>{MT.edit=true;MT.form=null;render()});on('#mtcancel',()=>{MT.edit=false;MT.form=null;render()});
 on('#mtretry',()=>{MT.tried=false;mtLoad(true)});
 on('#mtleave',async()=>{if(!confirm('Sair do programa? Seus pares em andamento continuam visíveis, mas você deixa de receber novos pares. Para encerrar um par, use "Encerrar mentoria".'))return;await mtAct(()=>MTAPI.leave(),'Você saiu do programa de mentoria.')});
 q('[data-mtt]',b=>b.onclick=()=>{MT.tab=b.dataset.mtt;render()});
 // inscrição
 const F=MT.form;if(F&&g('#mtsave')){const keep=()=>{F.nome=g('#mtn').value;F.periodo=g('#mtper').value;F.contato=g('#mtc').value;F.bio=g('#mtb').value;if(g('#mtm'))F.mentorar=g('#mtm').checked;if(g('#mtq'))F.quer=g('#mtq').checked;if(g('#mtv'))F.vagas=+g('#mtv').value};
  q('[data-mtp]',b=>b.onclick=()=>{keep();F.papel=b.dataset.mtp;const p=+F.periodo;if(F.papel=='calouro'&&p>4||F.papel=='veterano'&&p&&p<5)F.periodo='';render()});
  q('[data-mta]',b=>b.onclick=()=>{keep();const a=b.dataset.mta;F.areas=F.areas.includes(a)?F.areas.filter(x=>x!=a):F.areas.length<8?F.areas.concat(a):F.areas;render()});
  ['#mtm','#mtper'].forEach(s=>{const e=g(s);if(e)e.onchange=()=>{keep();render()}});
  g('#mtsave').onclick=async()=>{keep();const e=g('#mterr'),err=t=>{e.hidden=false;e.textContent=t};
   if(F.nome.trim().length<2)return err('Escreva o nome que o seu par vai ver.');if(!F.periodo)return err('Escolha o seu período.');
   const vet=F.papel=='veterano';if(vet&&!F.mentorar&&!F.quer)return err('Marque se quer ser mentor, ter um mentor, ou os dois.');
   MT.tried=false;await mtAct(async()=>{await MTAPI.saveProfile({nome:F.nome.trim(),periodo:+F.periodo,curso:cursoK(),papel:F.papel,mentorar:vet&&F.mentorar,quer_mentor:!vet||F.quer,vagas:F.vagas||1,areas:F.areas,bio:F.bio.trim(),contato:F.contato.trim(),ativo:true});MT.edit=false;MT.form=null},'Inscrição salva. Procurando o seu par…')}}
 // par
 q('[data-mtr]',b=>b.onclick=()=>mtAct(()=>MTAPI.rpc('mentoria_responder',{p:+b.dataset.mtr,aceitar:b.dataset.ok=='1'}),b.dataset.ok=='1'?'Mentoria aceita! Marquem a primeira conversa.':'Proposta recusada.'));
 q('[data-mtend]',b=>b.onclick=()=>{if(confirm('Encerrar esta mentoria? As notas continuam guardadas para vocês dois.'))mtAct(()=>MTAPI.rpc('mentoria_encerrar',{p:+b.dataset.mtend}),'Mentoria encerrada.')});
 q('[data-mtmk]',b=>b.onclick=()=>mtMeetDlg(+b.dataset.mtmk));q('[data-mtnt]',b=>b.onclick=()=>mtNoteDlg(+b.dataset.mtnt));
 // conversas
 q('[data-mtdone]',b=>b.onclick=async()=>{await mtAct(()=>MTAPI.upd('mentor_meetings',+b.dataset.mtdone,{status:'realizada'}));mtFbDlg(+b.dataset.mtdone)});
 q('[data-mtcan]',b=>b.onclick=()=>{if(confirm('Cancelar esta conversa?'))mtAct(()=>MTAPI.upd('mentor_meetings',+b.dataset.mtcan,{status:'cancelada'}),'Conversa cancelada.')});
 q('[data-mtfb]',b=>b.onclick=()=>mtFbDlg(+b.dataset.mtfb));
 // notas
 const nq=g('#mtnq');if(nq)nq.oninput=()=>{MT.nq=nq.value;const p=nq.selectionStart;render();const n=g('#mtnq');n.focus();n.setSelectionRange(p,p)};
 const nf=g('#mtnf');if(nf)nf.onchange=()=>{MT.nf=nf.value;render()};
 q('[data-mtno]',b=>b.onclick=()=>{const k='n'+b.dataset.mtno;MT.open[k]=!MT.open[k];render()});
 q('[data-mtnd]',b=>b.onclick=()=>{if(confirm('Apagar esta nota?'))mtAct(()=>MTAPI.del('mentor_notes',+b.dataset.mtnd),'Nota apagada.')});
 q('[data-mtrt]',b=>b.onclick=()=>{MT.rt=+b.dataset.mtrt;render()});
 // mural
 on('#mtnew',mtReqDlg);q('[data-mtrf]',b=>b.onclick=()=>{MT.rf=b.dataset.mtrf;render()});
 q('[data-mtro]',b=>b.onclick=()=>{const id=+b.dataset.mtro,k='r'+id;MT.open[k]=!MT.open[k];if(MT.open[k]&&!MT.rq[id])mtLoadReplies(id);render()});
 q('[data-mtrps]',b=>b.onclick=async()=>{const id=+b.dataset.mtrps,t=g('#mtrp'+id).value.trim();if(t.length<2)return;
  try{await MTAPI.ins('mentor_replies',{request_id:id,nome:MT.d.me.nome,periodo:MT.d.me.periodo,corpo:t});delete MT.rq[id];const r=MT.d.req.find(x=>x.id==id);if(r)r.respostas++;await mtLoadReplies(id)}catch(e){flash('Não deu certo: '+esc(mtErr(e)))}});
 q('[data-mtrpd]',b=>b.onclick=async()=>{const id=+b.dataset.mtrpd,rq=+b.dataset.rq,mine=(MT.rq[rq]||[]).some(a=>a.id==id&&a.author==mtUid());
  try{if(mine)await MTAPI.del('mentor_replies',id);else await MTAPI.upd('mentor_replies',id,{hidden:true});await mtLoadReplies(rq)}catch(e){flash('Não deu certo: '+esc(mtErr(e)))}});
 q('[data-mtrok]',b=>b.onclick=()=>{const r=MT.d.req.find(x=>x.id==+b.dataset.mtrok);mtAct(()=>MTAPI.upd('mentor_requests',r.id,{resolvido:!r.resolvido}))});
 q('[data-mtrdel]',b=>b.onclick=()=>{if(confirm('Apagar este pedido e as respostas?'))mtAct(()=>MTAPI.del('mentor_requests',+b.dataset.mtrdel),'Pedido apagado.')});
 q('[data-mtrhd]',b=>b.onclick=()=>{const r=MT.d.req.find(x=>x.id==+b.dataset.mtrhd);mtAct(()=>MTAPI.upd('mentor_requests',r.id,{hidden:!r.hidden}))});
 if(mtLogged()&&!MT.modOk){MT.modOk=1;/* moderadores do Fórum também moderam o mural */CL.sb.rpc('forum_is_mod').then(r=>{if(r.data&&!TUR.mod){TUR.mod=true;render()}}).catch(()=>{})}}

/* ---------- lembrete da próxima conversa + agenda principal ---------- */
function mtUpcoming(){const now=Date.now();return(MT.d?MT.d.meet:[]).filter(m=>m.status=='marcada'&&new Date(m.quando).getTime()>now-36e5*2).sort((a,b)=>new Date(a.quando)-new Date(b.quando))}
function mtSyncEv(){const ev=mtUpcoming().map(m=>({id:m.id,quando:m.quando,dur:m.duracao||60,tema:m.tema||'',com:mtOther(m.pair_id),local:m.local||'',link:m.link||''})),j=JSON.stringify(ev);
 if(JSON.stringify(S.mtEv||[])!=j){S.mtEv=ev;MT.evChanged=true;save()}}
function mtWhen(q){const a=new Date(q),now=new Date(),d0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),d=Math.round((new Date(a.getFullYear(),a.getMonth(),a.getDate())-d0)/864e5),
 h=a.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),mins=Math.round((a-now)/6e4);
 return mins<0&&mins>-120?'Acontecendo agora':mins>=0&&mins<60?'Em '+mins+' min':d==0?'Hoje às '+h:d==1?'Amanhã às '+h:d<7?cap(a.toLocaleDateString('pt-BR',{weekday:'long'}))+' às '+h:a.toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})+' às '+h}
function mtReminder(){const up=mtUpcoming(),m=up[0];
 if(!m){const at=mtPeople().asMentor.concat(mtPeople().asMentee||[]).find(x=>x&&x.status=='ativo');
  return at?'<section class="mt-rem none" aria-label="Próxima conversa"><div class="mt-rem-i" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4"/></svg></div><div class="mt-rem-t"><small>Próxima conversa</small><b>Nenhuma conversa marcada</b><span>Combine a próxima com '+esc(mtOther(at.id))+'.</span></div><div class="mt-rem-a"><button class="b g sm" data-mtmk="'+at.id+'">Marcar conversa</button></div></section>':''}
 const par=mtOther(m.pair_id),soon=new Date(m.quando)-Date.now()<864e5;
 return '<section class="mt-rem'+(soon?' soon':'')+'" aria-label="Próxima conversa"><div class="mt-rem-d" aria-hidden="true"><b>'+new Date(m.quando).getDate()+'</b><small>'+new Date(m.quando).toLocaleDateString('pt-BR',{month:'short'}).replace('.','')+'</small></div>'+
  '<div class="mt-rem-t"><small>Próxima conversa · '+mtWhen(m.quando)+'</small><b>'+esc(m.tema||'Conversa de mentoria')+'</b><span>com '+esc(par)+(m.local?' · '+esc(m.local):'')+' · '+(m.duracao||60)+' min'+(up.length>1?' · e mais '+(up.length-1)+' marcada'+(up.length>2?'s':''):'')+'</span></div>'+
  '<div class="mt-rem-a">'+(m.link?'<a class="b g sm" href="'+esc(m.link)+'" target="_blank" rel="noopener">Entrar na chamada</a>':'')+'<a class="b o sm" href="'+gcal(m,par)+'" target="_blank" rel="noopener">+ Google Agenda</a><span class="mut mt-rem-n">Também está na sua Agenda do EQ Planner.</span></div></section>'}
function mtAgendaHTML(){const ev=(S.mtEv||[]).filter(m=>new Date(m.quando).getTime()>Date.now()-36e5*2);if(!ev.length)return '';
 return '<h3 style="margin:4px 0 8px">Conversas de mentoria</h3>'+ev.map(m=>'<div class="card row mt-ag"><span><b>'+esc(m.tema||'Conversa de mentoria')+'</b><div class="mut">com '+esc(m.com)+' · '+mtWhen(m.quando)+(m.local?' · '+esc(m.local):'')+'</div></span><span class="sub" style="margin:0">'+(m.link?'<a class="b o sm" href="'+esc(m.link)+'" target="_blank" rel="noopener">Entrar</a>':'')+'<button class="b o sm" data-go="mentoria">Abrir</button></span></div>').join('')+'<h3 style="margin:14px 0 8px">Trabalhos</h3>'}
function mtHomeRows(){const ev=(S.mtEv||[]).filter(m=>{const t=new Date(m.quando).getTime();return t>Date.now()-36e5*2&&t<Date.now()+7*864e5});
 return ev.slice(0,2).map(m=>'<div class="row mt-hrow" style="margin-top:8px"><span>Mentoria: '+esc(m.tema||'conversa')+'<div class="mut">com '+esc(m.com)+'</div></span><span class="warn">'+mtWhen(m.quando).replace(/ às .*/,'').replace('Acontecendo agora','agora')+'</span></div>').join('')}
/* carrega a mentoria em segundo plano depois do login, para a Agenda e o Início já mostrarem as conversas */
(function mtBg(n){setTimeout(()=>{if(mtLogged())mtLoad(true);else if(n<8)mtBg(n+1)},n?3000:2500)})(0);
setInterval(()=>{if(mtLogged()&&document.visibilityState=='visible')mtLoad(true)},10*60*1000);

/* ---------- trilha da mentoria: pontos, níveis e insígnias ---------- */
const MT_LVL=[[0,'Recém-chegado'],[60,'Participante'],[150,'Engajado'],[300,'Referência'],[500,'Lenda da EQ']];
const MT_ICO={pin:'M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z M12 10h.01',chat:'M4 5h16v11H9l-5 4z',star:'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z',
 fire:'M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 2 1.3 3 2.5 3 0-3-1-5.5 0-8z',note:'M6 3h9l4 4v14H6z M9 12h7 M9 16h5',mega:'M4 10v4h3l6 4V6L7 10z M17 9a4 4 0 0 1 0 6',
 check:'M4 12l5 5 11-11',hand:'M8 12V5.5a1.5 1.5 0 0 1 3 0V11 M11 10V4.5a1.5 1.5 0 0 1 3 0V11 M14 10.5V6a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.5-4.5a1.5 1.5 0 0 1 2.5-1.5L8 13',
 crown:'M3 8l4 4 5-7 5 7 4-4-2 11H5z',users:'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6 M16 5a3 3 0 0 1 0 6 M18 14c2 .6 3.5 2.6 3.5 5'};
function mtStats(){const d=MT.d,uid=mtUid(),pm={};d.pairs.forEach(x=>pm[x.id]=x);
 const real=d.meet.filter(m=>m.status=='realizada'),asMentor=real.filter(m=>pm[m.pair_id]&&pm[m.pair_id].mentor==uid).length,asMentee=real.filter(m=>pm[m.pair_id]&&pm[m.pair_id].mentee==uid).length;
 const mentorados=new Set(d.pairs.filter(x=>x.mentor==uid&&(x.status=='ativo'||x.status=='encerrado')).map(x=>x.mentee)).size,temMentor=d.pairs.some(x=>x.mentee==uid&&(x.status=='ativo'||x.status=='encerrado'));
 const notas=d.notes.filter(n=>n.author==uid).length,fb=d.fb.length,rep=d.myReplies||0;
 const meses=[...new Set(real.map(m=>m.quando.slice(0,7)))].sort();let seq=0,best=0,prev=null;meses.forEach(k=>{const[y,mo]=k.split('-').map(Number),id=y*12+mo;seq=prev!=null&&id==prev+1?seq+1:1;best=Math.max(best,seq);prev=id});
 const sl=d.selo[uid]||{},xp=10+real.length*20+mentorados*15+(temMentor?10:0)+notas*5+fb*5+rep*5;
 return{real:real.length,asMentor,asMentee,mentorados,temMentor,notas,fb,rep,seq:best,media:+sl.media||0,xp}}
function mtBadges(st){const me=MT.d.me,B=[
  ['ins','Inscrito','pin','Fez a inscrição na mentoria',1,1],
  ['c1','Primeira conversa','chat','Teve a primeira conversa realizada',st.real,1],
  ['seq','Constância','fire','Conversas em 3 meses seguidos',st.seq,3],
  ['not','Anotador','note','Escreveu 3 notas de reunião',st.notas,3],
  ['ava','Avaliador','check','Avaliou 3 conversas',st.fb,3],
  ['mur','Voz do mural','mega','Respondeu 3 pedidos no mural',st.rep,3]];
 if(me.quer_mentor)B.push(['md','Mentorado dedicado','star','5 conversas realizadas como mentorado',st.asMentee,5],['mx','Mentorado exemplar','crown','10 conversas realizadas como mentorado',st.asMentee,10]);
 if(me.mentorar)B.push(['m1','Primeiro mentorado','hand','Aceitou o primeiro mentorado',st.mentorados,1],
  ['mdd','Mentor dedicado','users','5 conversas realizadas ou 3 mentorados',Math.max(st.asMentor/5,st.mentorados/3)*5,5],
  ['mex','Mentor exemplar','crown','10 conversas com média 4,5 ou mais',st.media>=4.5?st.asMentor:Math.min(st.asMentor,9),10]);
 return B.map(([k,n,i,c,v,t])=>({k,n,i,c,v:Math.min(v,t),t,ok:v>=t}))}
function mtTrilha(){if(!MT.d||!MT.d.me)return '';const st=mtStats(),B=mtBadges(st),L=MT_LVL.filter(l=>st.xp>=l[0]).pop(),nx=MT_LVL.find(l=>l[0]>st.xp),got=B.filter(b=>b.ok),next=B.filter(b=>!b.ok).sort((a,b)=>b.v/b.t-a.v/a.t)[0];
 const first=!S.mtBadges,novos=got.filter(b=>!(S.mtBadges||[]).includes(b.k));if(novos.length){S.mtBadges=got.map(b=>b.k);save();if(!first)setTimeout(()=>flash('Nova insígnia conquistada: <b>'+esc(novos.map(b=>b.n).join(', '))+'</b>'),400)}
 const pct=nx?Math.round((st.xp-L[0])/(nx[0]-L[0])*100):100;
 return '<section class="card mt-tr"><div class="mt-sh"><h3>Trilha da mentoria</h3><span class="mut">'+got.length+' de '+B.length+' insígnias</span></div>'+
  '<div class="mt-lv"><div class="mt-lvb"><b>'+L[1]+'</b><span>'+st.xp+' pontos</span></div><div class="mt-xp" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-label="Progresso até o próximo nível"><i style="width:'+pct+'%"></i></div>'+
  '<span class="mut">'+(nx?'Faltam '+(nx[0]-st.xp)+' pontos para <b>'+nx[1]+'</b>':'Nível máximo!')+' · conversa realizada vale 20, mentorado aceito 15, nota, avaliação ou resposta no mural 5</span></div>'+
  '<div class="mt-bdg">'+B.map(b=>'<div class="mt-bd'+(b.ok?' ok':'')+'" title="'+esc(b.c)+'"><span class="mt-bdi" style="--p:'+Math.round(b.v/b.t*100)+'%"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+MT_ICO[b.i]+'"/></svg></span><b>'+esc(b.n)+'</b><small>'+(b.ok?'Conquistada':Math.floor(b.v)+' de '+b.t)+'</small></div>').join('')+'</div>'+
  (next?'<p class="mt-nx">Próxima insígnia: <b>'+esc(next.n)+'</b> · '+esc(next.c.toLowerCase())+'.</p>':'')+'</section>'}
