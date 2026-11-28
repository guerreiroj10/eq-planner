/* Inicialização: junta as views dos módulos e liga tudo */
function afterRender(){applySb();document.body.classList.toggle('plr',S.tab=='plano'&&!!PM[S.sel]);bindHome();if(typeof bindPlano=='function')bindPlano();if(typeof bindGcal=='function')bindGcal();if(typeof bindBot=='function')bindBot()}
const V={home:vHome,aulas:vAulas,plano:vPlano,notas:vNotas,pres:vPres,agenda:vAgenda,notes:vNotes,emp:vEmp,est:vEst,inter:vInter,prof:vProf,org:vOrg,bot:vBot,forum:vForum};
if(!V[S.tab])S.tab='home';
initShell();
render();
$('#about').onclick=()=>{document.body.classList.remove('sb-open');popup()};
if(!S.popOff){let seen;try{seen=sessionStorage.getItem('eqpop')}catch(e){}if(!seen){try{sessionStorage.setItem('eqpop','1')}catch(e){}setTimeout(popup,4000)}}
