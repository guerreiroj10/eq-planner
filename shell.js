/* Menu lateral recolhível */
const NAV=[
 ['',[['home','Início']]],
 ['Estudos',[['aulas','Aulas'],['plano','Plano de estudos'],['insc','Simular inscrição'],['notas','Notas'],['pres','Presença'],['agenda','Agenda'],['notes','Anotações']]],
 ['Carreira',[['opor','Oportunidades'],['emp','Empresas'],['est','Estágio'],['inter','Intercâmbio']]],
 ['Escola',[['prof','Professores'],['org','Estrutura'],['normas','Normas e regimento']]],
 ['Comunidade',[['bot','Claudinei'],['mentoria','Mentoria'],['forum','Fórum'],['inic','Iniciativas UFRJ'],['bunker','Seção Secreta']]]];
const TABS=NAV.flatMap(g=>g[1]);
const ICON={
 home:'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
 aulas:'M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4',
 plano:'M3 4h6v5H3z M15 4h6v5h-6z M9 16h6v5H9z M6 9v3h12V9 M12 12v4',
 insc:'M4 4h16v16H4z M4 9h16 M9 9v11 M12 13h5 M12 16h3 M6.5 12.5h.01 M6.5 16h.01',
 notas:'M2 9l10-5 10 5-10 5z M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5',
 pres:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M8 12l3 3 5-6',
 agenda:'M9 6h11 M9 12h11 M9 18h11 M3.5 6l1.5 1.5L7 5 M3.5 12l1.5 1.5L7 11 M3.5 18l1.5 1.5L7 17',
 notes:'M6 3h9l4 4v14H6z M14 3v5h5 M9 13h7 M9 17h7',
 opor:'M4 4h16v13H4z M8 8h8 M8 11h5 M9 17l-2 4 M15 17l2 4 M17 4l2-2',
 emp:'M4 21V5l8-2v18 M12 9h8v12 M7 8h2 M7 12h2 M7 16h2 M15 13h2 M15 17h2',
 est:'M3 8h18v12H3z M9 8V5h6v3 M3 13h18',
 inter:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
 prof:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6 M17 5a3 3 0 0 1 0 6 M18.5 14.5c2 .6 3 2.5 3 5.5',
 org:'M9 3h6v5H9z M3 16h6v5H3z M15 16h6v5h-6z M12 8v4 M6 16v-4h12v4',
 bot:'M5 9a7 7 0 0 1 14 0v5a3 3 0 0 1-3 3h-1l-3 4v-4H8a3 3 0 0 1-3-3z M9.5 10v1.5 M14.5 10v1.5',
 forum:'M4 4h16v12H9l-5 4z M8 9h8 M8 12h5',
 mentoria:'M6 7a2.5 2.5 0 1 0 0 .01 M18 5a2.5 2.5 0 1 0 0 .01 M12 17a2.5 2.5 0 1 0 0 .01 M8.2 8.2l2.6 6.4 M16.4 7.2l-3 7.6 M8.4 6.5l7.2-1',
 normas:'M12 3v18 M6 21h12 M4 7h16 M7 7l-3 7a3 3 0 0 0 6 0z M17 7l-3 7a3 3 0 0 0 6 0z',
 inic:'M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z',
 bunker:'M4 4h3v16H4z M9 4h3v16H9z M14.2 5.3l2.9-.8 4.1 15.5-2.9.8z M3 21h18'};
const ico=k=>k=='bot'?'<img class="nav-av" src="claudinei.webp" alt="" aria-hidden="true">':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+ICON[k]+'"/></svg>';
/* barra inferior no celular: as 4 telas do dia a dia + Mais (abre o menu completo) */
const BNAV=[['home','Início'],['aulas','Aulas'],['plano','Plano'],['bot','Claudinei']];
function renderBnav(){let b=$('#bnav');if(!b){b=document.createElement('nav');b.id='bnav';b.setAttribute('aria-label','Navegação principal');document.body.appendChild(b)}
 const inB=BNAV.some(t=>t[0]==S.tab),open=document.body.classList.contains('sb-open');
 b.innerHTML=BNAV.map(t=>'<button data-bn="'+t[0]+'"'+(S.tab==t[0]&&!open?' class="on" aria-current="page"':'')+'>'+ico(t[0])+'<span>'+t[1]+'</span></button>').join('')+'<button data-bn="mais" aria-expanded="'+open+'"'+((!inB||open)?' class="on"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>Mais</span></button>';
 b.querySelectorAll('[data-bn]').forEach(x=>x.onclick=()=>{const t=x.dataset.bn;if(t=='mais'){document.body.classList.toggle('sb-open');renderBnav();return}document.body.classList.remove('sb-open');go(t)})}
function renderNav(){
 renderBnav();
 $('#nav').innerHTML=NAV.map(g=>(g[0]?'<div class="sb-g"><span>'+g[0]+'</span></div>':'')+g[1].map(t=>'<button class="nav-i'+(S.tab==t[0]?' on':'')+'" data-t="'+t[0]+'" title="'+t[1]+'" aria-label="'+t[1]+'"'+(S.tab==t[0]?' aria-current="page"':'')+'>'+ico(t[0])+'<span class="lab">'+t[1]+'</span></button>').join('')).join('');
 
}
const railAuto=()=>S.tab=='plano'&&window.innerWidth>860&&window.innerWidth<1700;
const railOn=()=>railAuto()?!S.plOpen:!!S.sb;
function applySb(){const on=railOn();document.body.classList.toggle('sb-collapsed',on);const tg=$('#sbtoggle');if(tg){tg.setAttribute('aria-expanded',String(!on));tg.setAttribute('aria-label',on?'Expandir menu':'Recolher menu');tg.title=on?'Expandir menu':'Recolher menu';const l=tg.querySelector('.lab');if(l)l.textContent=on?'Expandir menu':'Recolher menu'}}
function initShell(){
 applySb();
 $('#sbtoggle').onclick=()=>{if(railAuto())S.plOpen=railOn();else S.sb=!S.sb;save();applySb()};
 window.addEventListener('resize',applySb);
 $('#burger').onclick=()=>document.body.classList.toggle('sb-open');
 $('#scrim').onclick=()=>{document.body.classList.remove('sb-open');renderBnav()};
 document.addEventListener('keydown',e=>{if(e.key=='Escape'){document.body.classList.remove('sb-open');renderBnav()}});
}
