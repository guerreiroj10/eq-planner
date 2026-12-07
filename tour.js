/* Tour do "Vamos começar": apresenta os blocos do menu (Estudos, Carreira, Escola, Comunidade) e a função de cada aba.
   Dá para avançar passo a passo (botões ou setas do teclado) ou pular; no fim abre o assistente que monta o plano. */
const TOUR_DESC={home:'Resumo do dia: próximas aulas, entregas, alertas de faltas e notas.',
 aulas:'Suas disciplinas do semestre, com horários, salas e professores.',plano:'A grade do seu curso: o que já fez, o que falta e o que cada disciplina libera.',
 insc:'Monte combinações de turmas antes da inscrição no SIGA, sem choque de horário.',notas:'Provas e trabalhos por disciplina, média, exame final e evolução do CRA.',
 pres:'Faltas registradas em um toque, com alerta antes de chegar ao limite de 25%.',agenda:'Provas, entregas e conversas de mentoria; sincroniza com o Google Agenda.',notes:'Anotações rápidas por disciplina.',
 opor:'Vagas de IC, estágio, extensão, trainee e CLT compartilhadas pela comunidade.',emp:'Empresas que contratam estudantes da EQ e o que cada uma procura.',est:'Regras do estágio obrigatório, documentos e calculadora de carga horária.',inter:'Programas de intercâmbio e duplo diploma, com prazos e requisitos.',
 prof:'Contatos dos docentes e avaliação por tags feita pelos alunos.',org:'Departamentos, coordenações e secretarias: quem resolve o quê.',normas:'Regimento e resoluções explicados em linguagem simples.',
 bot:'Claudinei, a IA que conhece as regras da EQ e o seu plano.',mentoria:'Calouros com veteranos: conversas marcadas, roteiro e trilha de conquistas.',forum:'Perguntas e discussões entre estudantes da EQ.',inic:'Empresas juniores, equipes de competição e projetos da UFRJ.',bunker:'Materiais e dicas que circulam entre os alunos.'};
const TOUR_GRP={'':['Início','Tudo o que importa hoje em uma tela.','🏠'],Estudos:['Estudos','O dia a dia acadêmico: aulas, plano, notas e presença.','📚'],Carreira:['Carreira','Vagas, empresas, estágio e intercâmbio.','💼'],Escola:['Escola','Quem é quem na EQ e as regras que valem para você.','🏛'],Comunidade:['Comunidade','Gente da EQ ajudando gente da EQ.','🤝']};
const TOUR={i:0,steps:[],prev:null};
/* perfil respondido = passou pelo assistente (semestre e objetivo); outras telas criam S.me parcial */
const perfilOk=()=>!!(S.me&&S.me.sem&&S.me.obj);
function tourRects(g){const nav=$('#nav');if(!nav)return null;const els=[];let on=false;
 if(!g){const b=nav.querySelector('[data-t="home"]');return b?[b]:null}
 [...nav.children].forEach(e=>{if(e.classList.contains('sb-g'))on=e.textContent.trim()==g;if(on)els.push(e)});return els.length?els:null}
function tourUnion(els){const r=els.map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height);if(!r.length)return null;
 const x0=Math.min(...r.map(a=>a.left)),y0=Math.min(...r.map(a=>a.top)),x1=Math.max(...r.map(a=>a.right)),y1=Math.max(...r.map(a=>a.bottom));return{left:x0-4,top:y0-4,width:x1-x0+8,height:y1-y0+8}}
function startTour(){const mob=window.innerWidth<=860;TOUR.prev={col:document.body.classList.contains('sb-collapsed'),open:document.body.classList.contains('sb-open')};
 document.body.classList.remove('sb-collapsed');if(mob)document.body.classList.add('sb-open');
 TOUR.steps=['intro',...NAV.map(g=>g[0]),'fim'];TOUR.i=0;
 let o=$('#tour');if(!o){o=document.createElement('div');o.id='tour';document.body.appendChild(o)}
 o.innerHTML='<div class="tr-dim"></div><div class="tr-spot" hidden></div><div class="tr-card" role="dialog" aria-modal="true" aria-labelledby="trt" tabindex="-1"></div>';o.hidden=false;
 document.addEventListener('keydown',tourKey,true);window.addEventListener('resize',tourPaint);tourPaint()}
function endTour(next){const o=$('#tour');if(o){o.hidden=true;o.innerHTML=''}document.removeEventListener('keydown',tourKey,true);window.removeEventListener('resize',tourPaint);
 if(TOUR.prev){document.body.classList.toggle('sb-collapsed',TOUR.prev.col);document.body.classList.toggle('sb-open',TOUR.prev.open);if(typeof applySb=='function')applySb();if(typeof renderBnav=='function')renderBnav()}
 S.tourDone=true;save();if(next&&typeof openWizard=='function')setTimeout(openWizard,120)}
function tourKey(e){if(!$('#tour')||$('#tour').hidden)return;if(e.key=='Escape'){e.preventDefault();e.stopPropagation();endTour(!perfilOk())}else if(e.key=='ArrowRight'){e.preventDefault();tourGo(1)}else if(e.key=='ArrowLeft'){e.preventDefault();tourGo(-1)}}
function tourGo(d){TOUR.i=Math.max(0,Math.min(TOUR.steps.length-1,TOUR.i+d));tourPaint()}
function tourPaint(){const o=$('#tour');if(!o||o.hidden)return;const s=TOUR.steps[TOUR.i],n=TOUR.steps.length,card=o.querySelector('.tr-card'),spot=o.querySelector('.tr-spot'),dim=o.querySelector('.tr-dim'),mob=window.innerWidth<=860;
 const dots='<div class="tr-dots" aria-hidden="true">'+TOUR.steps.map((x,k)=>'<i class="'+(k==TOUR.i?'on':k<TOUR.i?'ok':'')+'"></i>').join('')+'</div>';
 const nav=(first,last)=>'<div class="tr-nav">'+(first?'':'<button class="b o sm" data-tr="-1">← Voltar</button>')+'<button class="lk tr-skip" data-tr="skip">Pular tutorial</button>'+(last?(perfilOk()?'<button class="b o" data-tr="close">Fechar</button>':'')+'<button class="b g" data-tr="go">'+(perfilOk()?'Revisar minhas respostas':'Montar meu plano')+'</button>':'<button class="b g" data-tr="1">'+(first?'Começar tour':'Próximo →')+'</button>')+'</div>';
 let html,rect=null;
 if(s=='intro'){html='<span class="tr-k">Guia rápido · 1 de '+n+'</span><h3 id="trt">Bem-vindo ao EQ Planner 👋</h3><p>Em menos de um minuto você conhece as '+TABS.length+' abas, organizadas em quatro blocos: <b>Estudos</b>, <b>Carreira</b>, <b>Escola</b> e <b>Comunidade</b>.</p><p class="mut">Use as setas do teclado ou os botões. Dá para pular quando quiser'+(perfilOk()?'.':': em seguida vêm as perguntas iniciais para montar seu plano.')+'</p>'+dots+nav(true,false)}
 else if(s=='fim'){html='<span class="tr-k">Guia rápido · '+n+' de '+n+'</span><h3 id="trt">Pronto! 🎉</h3><p>Agora vêm as perguntas iniciais do Claudinei: curso, semestre, objetivos, atividades e disciplinas. Com elas o EQ Planner monta seu plano. Leva uns 2 minutos.</p>'+(perfilOk()?'<p class="mut">Você já respondeu antes: dá para revisar as respostas ou fechar. O tour fica em "Sobre o projeto".</p>':'')+dots+nav(false,true)}
 else{const G=TOUR_GRP[s]||[s,'',''],items=(NAV.find(g=>g[0]==s)||['',[]])[1],els=tourRects(s);if(els){const sc=document.querySelector('.side nav, #nav');if(mob&&sc){let p=els[0].parentElement;while(p&&p!==document.body&&!(p.scrollHeight>p.clientHeight+4&&/(auto|scroll)/.test(getComputedStyle(p).overflowY)))p=p.parentElement;if(p&&p!==document.body)p.scrollTop+=els[0].getBoundingClientRect().top-p.getBoundingClientRect().top-8}else{els[els.length-1].scrollIntoView({block:'nearest'});els[0].scrollIntoView({block:'nearest'})}}rect=els&&tourUnion(els);
  html='<span class="tr-k">Bloco '+(TOUR.i)+' de '+(n-2)+'</span><h3 id="trt">'+G[2]+' '+esc(G[0])+'</h3><p class="mut">'+esc(G[1])+'</p><ul class="tr-list">'+items.map(t=>'<li data-trt="'+t[0]+'"><span class="tr-ico">'+ico(t[0])+'</span><span><b>'+esc(t[1])+'</b><small>'+esc(TOUR_DESC[t[0]]||'')+'</small></span></li>').join('')+'</ul>'+dots+nav(false,false)}
 card.innerHTML=html;
 if(rect){spot.hidden=false;dim.classList.add('cut');Object.assign(spot.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
  if(mob){card.className='tr-card bottom';const avail=window.innerHeight-(rect.top+rect.height)-24;card.style.maxHeight=Math.max(240,avail)+'px';
   if(avail<240&&rect.top>window.innerHeight/2){card.className='tr-card topc';card.style.maxHeight=Math.max(200,rect.top-24)+'px'}}else{card.className='tr-card trs';const ch=card.offsetHeight,top=Math.max(12,Math.min(window.innerHeight-ch-12,rect.top+rect.height/2-ch/2));card.style.left=(rect.left+rect.width+18)+'px';card.style.top=top+'px'}}
 else{spot.hidden=true;dim.classList.remove('cut');card.className='tr-card center';card.style.left='';card.style.top='';card.style.maxHeight=''}
 card.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{const v=b.dataset.tr;if(v=='skip')endTour(!perfilOk());else if(v=='go')endTour(true);else if(v=='close')endTour(false);else tourGo(+v)});
 card.querySelectorAll('[data-trt]').forEach(li=>{const b=$('#nav [data-t="'+li.dataset.trt+'"]');li.onmouseenter=()=>b&&b.classList.add('tr-hl');li.onmouseleave=()=>b&&b.classList.remove('tr-hl')});
 const f=card.querySelector('[data-tr="1"],[data-tr="go"]');if(f)f.focus({preventScroll:true})}
