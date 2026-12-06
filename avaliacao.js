/* Avaliação de docentes por tags.
   Cada avaliação é anônima: só o autor lê a sua. Todos veem números agregados, e só quando o docente tem 3 ou mais avaliações.
   As tags descrevem práticas da disciplina (o que acontece na aula), não a pessoa. */
const RVT=[
 ['Didática',[['did_clara','Explica bem','p'],['did_org','Aula organizada','p'],['did_ex','Traz exemplos práticos','p'],['did_duv','Tira dúvidas com paciência','p'],['did_rap','Ritmo rápido','n'],['did_teo','Aula muito teórica','n'],['did_lei','Lê os slides','a']]],
 ['Avaliação',[['av_coe','Prova coerente com a aula','p'],['av_cri','Critérios claros','p'],['av_dev','Devolve a prova corrigida','p'],['av_seg','Dá segunda chamada','p'],['av_tra','Nota com trabalhos e listas','n'],['av_dif','Prova difícil','n'],['av_rig','Correção rigorosa','n']]],
 ['Presença',[['pr_cob','Cobra presença','n'],['pr_cha','Faz chamada toda aula','n'],['pr_opt','Presença optativa','n']]],
 ['Carga e exercícios',[['ca_lis','Lista com gabarito','p'],['ca_lev','Carga tranquila','p'],['ca_mui','Muitos exercícios','n'],['ca_pou','Poucos exercícios','n'],['ca_alt','Exige muito estudo extra','a']]],
 ['Material',[['ma_cla','Usa Google Classroom','n'],['ma_sli','Disponibiliza slides','p'],['ma_bib','Indica bons livros','p'],['ma_apo','Material próprio ou apostila','p'],['ma_grv','Grava as aulas','p']]],
 ['Comunicação',[['co_mail','Responde e-mail','p'],['co_wpp','Usa grupo de WhatsApp','n'],['co_ate','Atende fora da aula','p'],['co_ace','Acessível e respeitoso','p'],['co_dif','Difícil de contatar','a']]],
 ['Pontualidade',[['po_pon','Pontual','p'],['po_cum','Cumpre o programa','p'],['po_atr','Costuma atrasar ou faltar','a']]]];
const RVL={},RVTONE={};RVT.forEach(g=>g[1].forEach(t=>{RVL[t[0]]=t[1];RVTONE[t[0]]=t[2]}));
const RV={res:null,mine:[],det:{},at:0,loading:false,ft:''};
const rvLogged=()=>typeof CL!='undefined'&&CL.sb&&CL.user;
async function rvLoad(force){if(RV.loading||typeof CL=='undefined'||!CL.sb)return;if(!force&&RV.res&&Date.now()-RV.at<120000)return;RV.loading=true;
 try{const r=await CL.sb.rpc('prof_resumo');if(!r.error)RV.res=r.data||{};
  if(rvLogged()){const m=await CL.sb.from('prof_reviews').select('*');if(!m.error)RV.mine=m.data||[]}else RV.mine=[];RV.at=Date.now()}catch(e){}
 RV.loading=false;if(S.tab=='prof')render()}
async function rvDetail(slug,disc){const k=slug+'|'+(disc||'');try{const r=await CL.sb.rpc('prof_detalhe',{p:slug,disc:disc||''});RV.det[k]=r.data||{n:0}}catch(e){RV.det[k]={n:0,err:1}}return RV.det[k]}
const rvTag=(t,n)=>'<span class="rvt rv-'+RVTONE[t]+'">'+esc(RVL[t]||t)+(n!=null?' <b>'+n+'</b>':'')+'</span>';
function rvTop(o,k){return Object.entries(o.tags||{}).sort((a,b)=>b[1]-a[1]).slice(0,k)}
/* linha resumida no cartão do docente */
function rvBtn(p){if(!p.s)return '';const mine=RV.mine.some(r=>r.prof==p.s);return '<button class="b '+(mine?'o':'g')+' sm" data-rvp="'+p.s+'">'+(mine?'✓ Sua avaliação':'Avaliar')+'</button>'}
function rvLine(p){if(!p.s)return '';const o=RV.res&&RV.res[p.s];
 let h;if(!RV.res)h='<span class="mut">Carregando avaliações…</span>';
 else if(!o)h='<span class="mut">Ainda sem avaliações</span>';
 else if(o.n<3)h='<span class="mut">'+o.n+' avaliaç'+(o.n==1?'ão':'ões')+' · os resultados aparecem a partir de 3</span>';
 else h='<span class="rv-cnt">'+(o.rec!=null?'<b>'+o.rec+'%</b> recomendam · ':'')+o.n+' avaliações</span><span class="rv-tops">'+rvTop(o,3).map(([t])=>rvTag(t)).join('')+'</span>';
 return '<div class="rv-line">'+h+'</div>'}
/* filtro por característica */
function rvFilter(l){if(!RV.ft||!RV.res)return l;return l.filter(p=>{const o=p.s&&RV.res[p.s];return o&&o.n>=3&&(o.tags||{})[RV.ft]>=Math.ceil(o.n/3)})}
function rvFilterBar(){return '<div class="rv-fb"><label>Mostrar quem <select id="rvft"><option value="">qualquer característica</option>'+RVT.map(g=>'<optgroup label="'+g[0]+'">'+g[1].map(t=>'<option value="'+t[0]+'"'+(RV.ft==t[0]?' selected':'')+'>'+esc(t[1].toLowerCase())+'</option>').join('')+'</optgroup>').join('')+'</select></label>'+
 (RV.ft?'<span class="mut">segundo pelo menos 1 em cada 3 avaliações</span>':'<span class="mut">Avaliações anônimas, por tags. Os resultados aparecem quando o docente tem 3 ou mais.</span>')+'</div>'}
/* bloco no perfil do docente */
function rvProfile(p){if(!p.s)return '<h4>Avaliação dos alunos</h4><p class="mut">Disponível para os docentes listados no site da EQ.</p>';
 return '<h4>Avaliação dos alunos</h4><div id="rvbox" data-slug="'+p.s+'"><p class="mut">Carregando…</p></div>'}
async function rvFillProfile(slug,disc){const box=$('#rvbox');if(!box)return;if(typeof CL=='undefined'||!CL.sb){box.innerHTML='<p class="mut">Sem conexão com o servidor agora.</p>';return}
 const o=await rvDetail(slug,disc),b=$('#rvbox');if(!b||b.dataset.slug!=slug)return;const mine=RV.mine.filter(r=>r.prof==slug);
 let h='';
 if(o.n<3)h='<p class="mut">'+(o.n?o.n+' avaliaç'+(o.n==1?'ão':'ões')+'. Os resultados aparecem a partir de 3, para proteger quem avaliou.':'Ninguém avaliou ainda.')+'</p>';
 else{const ds=Object.keys(o.disciplinas||{});
  h=(ds.length?'<div class="rv-ds"><button class="chip2'+(!disc?' on':'')+'" data-rvd="">Todas</button>'+ds.map(d=>'<button class="chip2'+(disc==d?' on':'')+'" data-rvd="'+d+'">'+esc(d)+(PM[d]?' · '+esc(PM[d].n):'')+'</button>').join('')+'</div>':'')+
   '<div class="rv-head"><div><b class="rv-big">'+(o.rec!=null?o.rec+'%':'—')+'</b><span class="mut">recomendam'+(o.nrec?' ('+o.nrec+' responderam)':'')+'</span></div><div><b class="rv-big">'+o.n+'</b><span class="mut">avaliações'+(disc?' em '+esc(disc):'')+'</span></div></div>'+
   RVT.map(g=>{const its=g[1].map(t=>[t,(o.tags||{})[t[0]]||0]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);if(!its.length)return '';
    return '<div class="rv-cat"><small>'+g[0]+'</small>'+its.map(([t,c])=>'<div class="rv-bar"><span class="rvt rv-'+t[2]+'">'+esc(t[1])+'</span><i style="--w:'+Math.round(c/o.n*100)+'%"></i><b>'+c+'</b></div>').join('')+'</div>'}).join('')}
 b.innerHTML=h+'<div class="sub" style="margin-top:10px"><button class="b g" data-rvp="'+slug+'">'+(mine.length?'Editar minha avaliação':'Avaliar este docente')+'</button></div><p class="mut rv-code">Avalie a prática na disciplina, não a pessoa. As tags são fixas para manter o espaço respeitoso.</p>';
 b.querySelectorAll('[data-rvd]').forEach(x=>x.onclick=()=>rvFillProfile(slug,x.dataset.rvd));b.querySelectorAll('[data-rvp]').forEach(x=>x.onclick=()=>rvDlg(slug))}
/* diálogo de avaliar */
function rvDlg(slug,discSel){if(!rvLogged()){flash('Entre na sua conta para avaliar. A avaliação é anônima para os outros alunos.');if(typeof openAcct=='function')openAcct();return}
 const p=allProf().find(x=>x.s==slug)||{n:slug};if($('#pfd').open)$('#pfd').close();const dd=crDlg();
 const mineAll=RV.mine.filter(r=>r.prof==slug);let cur=discSel!=null?mineAll.find(r=>r.disciplina==discSel):mineAll[0];
 const F={disc:cur?cur.disciplina:'',sem:cur?cur.semestre:'',tags:cur?[...cur.tags]:[],rec:cur?cur.recomenda:null};
 const disc=PL.filter(x=>!ERG[x.c]).sort((a,b)=>a.p-b.p||a.n.localeCompare(b.n)),sems=typeof semRange=='function'?semRange():[];
 const paint=()=>{const ex=RV.mine.find(r=>r.prof==slug&&r.disciplina==F.disc);
  dd.innerHTML='<form method="dialog" class="wz wz-big"><div class="row"><b>Avaliar '+esc(p.n)+'</b><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
   (mineAll.length>1?'<p class="mut">Você já avaliou em: '+mineAll.map(r=>'<button type="button" class="lnk" data-rvm="'+esc(r.disciplina)+'">'+(r.disciplina||'sem disciplina')+'</button>').join(', ')+'</p>':'')+
   '<div class="mt-grid"><label>Disciplina que cursou<select id="rvdc"><option value="">Prefiro não informar</option>'+disc.map(x=>'<option value="'+x.c+'"'+(F.disc==x.c?' selected':'')+'>'+x.c+' · '+esc(x.n)+'</option>').join('')+'</select></label>'+
   '<label>Semestre<select id="rvsm"><option value="">não informar</option>'+sems.map(s=>'<option'+(F.sem==s?' selected':'')+'>'+s+'</option>').join('')+'</select></label>'+
   '<fieldset class="rv-rec"><legend>Recomendaria?</legend>'+[[true,'Sim'],[false,'Não'],[null,'Prefiro não dizer']].map(([v,l])=>'<button type="button" class="chip2'+(F.rec===v?' on':'')+'" data-rvr="'+v+'">'+l+'</button>').join('')+'</fieldset></div>'+
   '<p class="mut">Escolha de 1 a 10 tags que descrevem a disciplina com '+esc(p.n.split(' ')[0])+'. <b>'+F.tags.length+'/10</b></p>'+
   RVT.map(g=>'<div class="rv-grp"><small>'+g[0]+'</small><div>'+g[1].map(t=>'<button type="button" class="chip2 rvc rv-'+t[2]+(F.tags.includes(t[0])?' on':'')+'" aria-pressed="'+F.tags.includes(t[0])+'" data-rvg="'+t[0]+'">'+esc(t[1])+'</button>').join('')+'</div></div>').join('')+
   '<p class="mut">Ninguém vê quem avaliou: os outros alunos só veem os totais, e só a partir de 3 avaliações. Você pode editar ou apagar a sua quando quiser.</p>'+
   '<p class="err" id="rverr" hidden></p><div class="sub"><button type="button" class="b g" id="rvok">'+(ex?'Salvar alterações':'Enviar avaliação')+'</button>'+(ex?'<button type="button" class="b o" id="rvdel">Apagar minha avaliação</button>':'')+'<button class="b o" value="x">Cancelar</button></div></form>';
  dd.querySelector('#rvdc').onchange=e=>{F.disc=e.target.value;const m=RV.mine.find(r=>r.prof==slug&&r.disciplina==F.disc);if(m){F.sem=m.semestre;F.tags=[...m.tags];F.rec=m.recomenda}paint()};
  dd.querySelector('#rvsm').onchange=e=>{F.sem=e.target.value};
  dd.querySelectorAll('[data-rvm]').forEach(b=>b.onclick=()=>{const m=RV.mine.find(r=>r.prof==slug&&r.disciplina==b.dataset.rvm);Object.assign(F,{disc:m.disciplina,sem:m.semestre,tags:[...m.tags],rec:m.recomenda});paint()});
  dd.querySelectorAll('[data-rvr]').forEach(b=>b.onclick=()=>{F.rec=b.dataset.rvr=='null'?null:b.dataset.rvr=='true';paint()});
  dd.querySelectorAll('[data-rvg]').forEach(b=>b.onclick=()=>{const t=b.dataset.rvg;if(F.tags.includes(t))F.tags=F.tags.filter(x=>x!=t);else if(F.tags.length<10)F.tags.push(t);else return flash('No máximo 10 tags.');
   if(t=='pr_opt')F.tags=F.tags.filter(x=>x!='pr_cob'&&x!='pr_cha');if(t=='pr_cob'||t=='pr_cha')F.tags=F.tags.filter(x=>x!='pr_opt');if(t=='ca_mui')F.tags=F.tags.filter(x=>x!='ca_pou');if(t=='ca_pou')F.tags=F.tags.filter(x=>x!='ca_mui');paint()});
  dd.querySelector('#rvok').onclick=async()=>{const e=dd.querySelector('#rverr');if(!F.tags.length){e.hidden=false;e.textContent='Escolha pelo menos uma tag.';return}
   const row={prof:slug,disciplina:F.disc,semestre:F.sem,tags:F.tags,recomenda:F.rec};
   try{const r=ex?await CL.sb.from('prof_reviews').update(row).eq('id',ex.id).select('*'):await CL.sb.from('prof_reviews').insert(row).select('*');if(r.error)throw r.error;
    dd.close();RV.det={};await rvLoad(true);flash('Avaliação '+(ex?'atualizada':'enviada')+'. Obrigado!')}catch(er){e.hidden=false;e.textContent=/limite_/.test(er.message)?er.hint||'Limite atingido.':'Não deu certo: '+er.message}};
  const del=dd.querySelector('#rvdel');if(del)del.onclick=async()=>{if(!confirm('Apagar sua avaliação deste docente'+(F.disc?' em '+F.disc:'')+'?'))return;const r=await CL.sb.from('prof_reviews').delete().eq('id',ex.id);if(r.error)return flash(esc(r.error.message));dd.close();RV.det={};await rvLoad(true);flash('Avaliação apagada.')}};
 paint();if(!dd.open)dd.showModal()}
function bindRv(){if(S.tab!='prof')return;rvLoad();q('[data-rvp]',b=>b.onclick=()=>rvDlg(b.dataset.rvp));const f=$('#rvft');if(f)f.onchange=()=>{RV.ft=f.value;render()}}
