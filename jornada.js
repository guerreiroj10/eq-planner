/* Jornada do novo usuário: depois das perguntas iniciais e do horário semanal, guia por Plano de estudos, conta,
   Oportunidades, Comunidade, Google Agenda e Claudinei. Cada passo se marca sozinho quando o aluno faz a ação;
   aparece como faixa no topo da aba do passo e como cartão "Sua jornada" no Início. Dá para pular passos ou encerrar. */
const JOR=[
 {id:'horario',tab:'aulas',ic:'🗓',t:'Montar o horário semanal',d:'Arraste as disciplinas para os dias e horários das aulas.',tip:'Toque numa disciplina para pôr sala, professor e avaliações. O horário fica em "Calendário semanal".',ok:()=>(typeof schItems=='function'?schItems():S.courses).some(c=>(c.sl||[]).length),act:()=>{go('aulas');if(typeof openSched=='function')setTimeout(openSched,200)}},
 {id:'plano',tab:'plano',ic:'🧭',t:'Conferir o Plano de estudos',d:'Veja o que já concluiu, o que falta e a previsão de formatura.',tip:'Marque as disciplinas que já fez (ou use "Importar Boletim e BOA") e toque numa disciplina para ver o que ela exige e libera. A previsão de formatura fica no painel à esquerda.',ok:()=>!!S.jor.seen.plano},
 {id:'conta',tab:null,ic:'☁️',t:'Criar sua conta',d:'Salva tudo na nuvem e libera vagas, fórum, mentoria e a IA.',tip:'',ok:()=>typeof CL!='undefined'&&!!CL.user,act:()=>typeof openAcct=='function'&&openAcct()},
 {id:'opor',tab:'opor',ic:'💼',t:'Ver o mural de oportunidades',d:'Vagas de IC, estágio e trainee compartilhadas por alunos da EQ.',tip:'Filtre por tipo e fale com quem indicou a vaga. Viu um processo seletivo aberto? Compartilhe também: é assim que o mural cresce.',ok:()=>!!S.jor.seen.opor},
 {id:'comu',tab:'forum',ic:'🤝',t:'Entrar na comunidade',d:'Tire dúvidas no fórum ou peça um mentor veterano.',tip:'Pergunte o que quiser sobre disciplinas, estágio e vida na EQ. Na aba Mentoria, calouros encontram um veterano para conversar.',ok:()=>!!(S.jor.seen.forum||S.jor.seen.mentoria)},
 {id:'gcal',tab:'agenda',ic:'📅',t:'Levar as aulas para o celular',d:'Envie o horário para o Google Agenda, com lembretes.',tip:'Use "Conectar ao Google Agenda" e siga os passos: as aulas viram eventos semanais com lembrete 15 minutos antes.',ok:()=>!!(S.gcLast||S.jor.gc),act:()=>{go('agenda');if(typeof openGcal=='function')setTimeout(openGcal,200)}},
 {id:'bot',tab:'bot',ic:'💬',t:'Perguntar ao Claudinei',d:'A IA conhece as regras da EQ e o seu plano.',tip:'Experimente perguntar: "Devo fazer estágio nesse período?" ou "Quantos créditos faltam para eu me formar?"',ok:()=>!!S.jor.bot||(typeof BOT!='undefined'&&(BOT.msgs||[]).some(m=>m.r=='u'))}];
const jorS=()=>S.jor||(S.jor={on:false,seen:{},skip:{}});
const jorDone=s=>{const J=jorS();return !!J.skip[s.id]||(()=>{try{return s.ok()}catch(e){return false}})()};
const jorNext=(ex)=>JOR.find(s=>s.id!=ex&&!jorDone(s));
function jorGo(s){if(!s)return;if(s.act)s.act();else go(s.tab)}
function jorStart(){const J=jorS();J.on=true;J.started=J.started||Date.now();J.closed=false;save();jorDlg(true)}
function jorDlg(first){const d=$('#jod')||(()=>{const x=document.createElement('dialog');x.id='jod';x.setAttribute('aria-labelledby','jot');document.body.appendChild(x);return x})(),n=jorNext(),k=JOR.filter(jorDone).length;
 d.innerHTML='<form method="dialog" class="jo"><div class="row"><span class="cav">'+claudAvatar()+'</span><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
  '<h3 id="jot">'+(first?'Seu semestre está montado! 🎉':'Sua jornada no EQ Planner')+'</h3><p class="mut">'+(first?'Agora vamos aproveitar o resto: são '+JOR.length+' passos rápidos, e você pode fazer na ordem que quiser.':k+' de '+JOR.length+' passos concluídos.')+'</p>'+
  '<div class="jo-bar"><i style="width:'+Math.round(k/JOR.length*100)+'%"></i></div><ol class="jo-l">'+JOR.map(s=>{const ok=jorDone(s);return '<li class="'+(ok?'ok':s==n?'nx':'')+'"><button type="button" data-jog="'+s.id+'"><span class="jo-i">'+(ok?'✓':s.ic)+'</span><span><b>'+s.t+'</b><small>'+s.d+'</small></span>'+(s==n?'<em>próximo</em>':'')+'</button></li>'}).join('')+'</ol>'+
  '<div class="sub">'+(n?'<button type="button" class="b g" data-jog="'+n.id+'">Começar: '+n.t+' →</button>':'<button class="b g" value="x">Concluir</button>')+'<button class="b o" value="x">Depois</button></div></form>';
 d.querySelectorAll('[data-jog]').forEach(b=>b.onclick=()=>{const s=JOR.find(x=>x.id==b.dataset.jog);d.close();jorGo(s)});
 if(!d.open)d.showModal()}
function jorBanner(){const J=jorS(),s=JOR.find(x=>x.tab==S.tab||(x.id=='comu'&&S.tab=='mentoria'));if(!s)return '';const n=jorNext(s.id),i=JOR.indexOf(s)+1;
 return '<div class="jo-ban" role="region" aria-label="Jornada"><span class="jo-st">Passo '+i+' de '+JOR.length+'</span><div class="jo-tx"><b>'+s.ic+' '+s.t+'</b><span>'+s.tip+'</span></div><div class="jo-ac">'+
  (n?'<button class="b g sm" data-jonx="'+n.id+'">Próximo: '+n.t+' →</button>'+(n.id=='conta'?'<button class="lk" data-josk="conta">agora não</button>':''):'<button class="b g sm" data-jofim>Concluir jornada 🎉</button>')+'<button class="lk" data-jover>ver todos</button><button class="lk" data-jox>encerrar</button></div></div>'}
function jorHomeCard(){const J=jorS(),k=JOR.filter(jorDone).length,n=jorNext();
 return '<div class="card jo-home"><div class="row"><h3>🚀 Sua jornada</h3><span class="mut">'+k+' de '+JOR.length+'</span></div><div class="jo-bar"><i style="width:'+Math.round(k/JOR.length*100)+'%"></i></div>'+
  '<div class="jo-chips">'+JOR.map(s=>'<button class="jo-c'+(jorDone(s)?' ok':s==n?' nx':'')+'" data-jog="'+s.id+'" title="'+esc(s.d)+'">'+(jorDone(s)?'✓':s.ic)+' '+s.t+'</button>').join('')+'</div>'+
  '<div class="sub">'+(n?'<button class="b g sm" data-jog="'+n.id+'">Próximo: '+n.t+' →</button>':'')+'<button class="lk" data-jox>ocultar</button></div></div>'}
/* chamada depois de cada render */
function jorAfter(){const J=jorS();let ch=false;
 if(J.on&&!J.seen[S.tab]){J.seen[S.tab]=true;ch=true}
 if(!J.bot&&typeof BOT!='undefined'&&(BOT.msgs||[]).some(m=>m.r=='u')){J.bot=1;ch=true}
 if(J.on&&JOR.every(jorDone)){J.on=false;J.fim=Date.now();ch=true;if(typeof flash=='function')flash('🎉 Jornada concluída! Você já conhece tudo o que o EQ Planner oferece.')}
 if(ch)save();
 const app=$('#app');if(!app)return;
 const showHome=S.tab=='home'&&!J.closed&&(J.on||(!J.started&&S.me&&S.me.sem&&S.me.obj&&!J.fim));
 if(J.on&&S.tab!='home'){const h=jorBanner();if(h){const w=document.createElement('div');w.innerHTML=h;app.prepend(w.firstChild)}}
 if(showHome){const di=app.querySelector('.dash-in .dash-head');if(di){const w=document.createElement('div');w.innerHTML=jorHomeCard();di.after(w.firstChild)}}
 app.querySelectorAll('[data-jog]').forEach(b=>b.onclick=()=>{if(!J.on){J.on=true;J.started=J.started||Date.now();save()}jorGo(JOR.find(x=>x.id==b.dataset.jog))});
 app.querySelectorAll('[data-jonx]').forEach(b=>b.onclick=()=>jorGo(JOR.find(x=>x.id==b.dataset.jonx)));
 app.querySelectorAll('[data-josk]').forEach(b=>b.onclick=()=>{J.skip[b.dataset.josk]=1;save();render()});
 app.querySelectorAll('[data-jover]').forEach(b=>b.onclick=()=>jorDlg(false));
 app.querySelectorAll('[data-jofim]').forEach(b=>b.onclick=()=>{J.on=false;J.fim=Date.now();save();render();if(typeof flash=='function')flash('🎉 Jornada concluída!')});
 app.querySelectorAll('[data-jox]').forEach(b=>b.onclick=()=>{J.on=false;J.closed=true;save();render();if(typeof flash=='function')flash('Jornada encerrada. Dá para retomar pelo cartão no Início ou em "Sobre o projeto".')})}
/* marca passos que acontecem fora das abas */
(function(){const g=window.openGcal;if(typeof g=='function')window.openGcal=function(){const J=jorS();if(!J.gc){J.gc=1;save()}return g.apply(this,arguments)}})();
