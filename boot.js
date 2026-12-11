/* Inicialização: junta as views dos módulos e liga tudo */
function afterRender(){if(typeof bindNotas=='function')bindNotas();if(typeof bindPres=='function')bindPres();if(typeof bindOpor=='function')bindOpor();if(typeof bindMentoria=='function')bindMentoria();if(typeof bindInsc=='function')bindInsc();if(typeof bindForum=='function')bindForum();if(typeof initCloud=='function')initCloud();if(typeof bindSched=='function')bindSched();if(typeof initFab=='function'){initFab();document.body.classList.toggle('on-bot',S.tab=='bot');if(S.tab=='bot')fopen(false)}if(typeof bindAbas=='function')bindAbas();if(typeof bindOrg=='function')bindOrg();if(typeof bindInter=='function')bindInter();applySb();document.body.classList.toggle('plr',S.tab=='plano'&&!!PM[S.sel]);bindHome();if(typeof bindPlano=='function')bindPlano();if(typeof bindGcal=='function')bindGcal();if(typeof bindBot=='function')bindBot();if(typeof bindHBar=='function')bindHBar();if(typeof jorAfter=='function')jorAfter()}
const V={home:vHome,aulas:vAulas,plano:vPlano,insc:vInsc,notas:vNotas,pres:vPres,agenda:vAgenda,notes:vNotes,emp:vEmp,opor:vOpor,est:vEst,inter:vInter,prof:vProf,org:vOrg,bot:vBot,forum:vForum,mentoria:vMentoria,normas:vNormas,bunker:vBunker,inic:vInic};
if(typeof applyCurso=='function')applyCurso(cursoK());
try{if(typeof hRepair=='function'&&hRepair())save()}catch(e){console.error(e)}
try{if(hHistFix())save()}catch(e){console.error(e)}
try{if(nSyncOk()){S._nOkMsg=null;save()}}catch(e){console.error(e)}
if(!V[S.tab])S.tab='home';
initShell();
render();
if(typeof pwaInit=='function')pwaInit();
$('#about').onclick=()=>{document.body.classList.remove('sb-open');popup(true)};
if(!S.popOff){let seen;try{seen=sessionStorage.getItem('eqpop')}catch(e){}if(!seen){try{sessionStorage.setItem('eqpop','1')}catch(e){}setTimeout(popup,4000)}}
