/* Integração com o Google Agenda: conexão por OAuth (Google Identity Services) e exportação .ics */
const GCAL={
 /* Cole aqui o ID de cliente OAuth (tipo "Aplicativo da Web") criado no Google Cloud.
    Origem JavaScript autorizada: https://guerreiroj10.github.io  ·  API: Google Calendar API */
 clientId:'',
 scope:'https://www.googleapis.com/auth/calendar.events',
 tz:'America/Sao_Paulo'};
const gcid=()=>GCAL.clientId||S.gcid||'';
const GIC='<svg viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round"><path d="M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4 M12 13v4 M10 15h4"/></svg>';
const gBtn=()=>'<div class="sub" style="margin:0 0 12px"><button class="b" data-gcal>'+GIC+' Conectar ao Google Agenda</button>'+(S.gcLast?'<span class="mut" style="align-self:center">Última sincronização: '+esc(new Date(S.gcLast).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}))+'</span>':'')+'</div>';
const pad2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const parseYmd=s=>{const a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])};
const addDays=(s,n)=>{const d=parseYmd(s);d.setDate(d.getDate()+n);return ymd(d)};
function gEvents(o){const ev=[];
 if(o.aulas)(typeof schItems=='function'?schItems():S.courses).forEach(c=>c.sl.forEach((sl,i)=>{const d=parseYmd(o.s);while(d.getDay()!=sl.d)d.setDate(d.getDate()+1);if(ymd(d)>o.e)return;ev.push({k:'c:'+c.id+':'+i,t:c.n,loc:c.r||'',desc:c.k?ATVK[c.k][0]:[c.c,c.p?'Prof. '+c.p:''].filter(Boolean).join(' · '),date:ymd(d),a:sl.s,b:sl.e,until:o.e,dow:sl.d})}));
 if(o.tarefas)S.tasks.filter(t=>!t.done&&t.due).forEach(t=>ev.push({k:'t:'+t.id,t:'Entrega: '+t.t,desc:cname(t.c),date:t.due,allday:true}));
 if(o.tarefas)(S.mtEv||[]).forEach(m=>{const a=new Date(m.quando),b=new Date(a.getTime()+(m.dur||60)*6e4),hm=x=>pad2(x.getHours())+':'+pad2(x.getMinutes());if(ymd(a)<o.s||ymd(a)>o.e)return;ev.push({k:'m:'+m.id,t:'Mentoria · '+(m.tema||'conversa')+' com '+m.com,loc:m.local||m.link||'',desc:(m.link?'Link: '+m.link:'')+' Marcado na Mentoria EQ',date:ymd(a),a:hm(a),b:hm(b)})});
 return ev}
/* ---------- .ics ---------- */
const DOW2=['SU','MO','TU','WE','TH','FR','SA'];
const icsEsc=t=>String(t||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
function fold(line){const enc=new TextEncoder();let out='',cur='',bytes=0;for(const ch of line){const b=enc.encode(ch).length;if(bytes+b>73){out+=cur+'\r\n ';cur='';bytes=1}cur+=ch;bytes+=b}return out+cur}
function buildICS(o){
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//EQ Planner//PT-BR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:EQ Planner','X-WR-TIMEZONE:'+GCAL.tz,
  'BEGIN:VTIMEZONE','TZID:'+GCAL.tz,'BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:-0300','TZOFFSETTO:-0300','TZNAME:-03','END:STANDARD','END:VTIMEZONE'];
 gEvents(o).forEach(e=>{L.push('BEGIN:VEVENT','UID:eqp-'+e.k.replace(/[^\w]/g,'-')+'@eq-planner','DTSTAMP:'+stamp);
  if(e.allday){L.push('DTSTART;VALUE=DATE:'+e.date.replace(/-/g,''),'DTEND;VALUE=DATE:'+addDays(e.date,1).replace(/-/g,''))}
  else{L.push('DTSTART;TZID='+GCAL.tz+':'+e.date.replace(/-/g,'')+'T'+e.a.replace(':','')+'00','DTEND;TZID='+GCAL.tz+':'+e.date.replace(/-/g,'')+'T'+e.b.replace(':','')+'00','RRULE:FREQ=WEEKLY;BYDAY='+DOW2[e.dow]+';UNTIL='+e.until.replace(/-/g,'')+'T235959Z')}
  L.push('SUMMARY:'+icsEsc(e.t));if(e.loc)L.push('LOCATION:'+icsEsc(e.loc));if(e.desc)L.push('DESCRIPTION:'+icsEsc(e.desc));
  L.push('BEGIN:VALARM','TRIGGER:'+(e.allday?'-PT15H':'-PT15M'),'ACTION:DISPLAY','DESCRIPTION:Lembrete','END:VALARM','END:VEVENT')});
 L.push('END:VCALENDAR');return L.map(fold).join('\r\n')+'\r\n'}
function downloadICS(o){const blob=new Blob([buildICS(o)],{type:'text/calendar;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='eq-planner.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
/* ---------- OAuth + API ---------- */
function loadGsi(){return new Promise((res,rej)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return res();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>res();s.onerror=()=>rej(new Error('Não foi possível carregar o login do Google. Verifique sua conexão.'));document.head.appendChild(s)})}
function gBody(e){
 if(e.allday)return{summary:e.t,description:e.desc,start:{date:e.date},end:{date:addDays(e.date,1)},reminders:{useDefault:false,overrides:[{method:'popup',minutes:900}]}};
 return{summary:e.t,location:e.loc,description:e.desc,start:{dateTime:e.date+'T'+e.a+':00',timeZone:GCAL.tz},end:{dateTime:e.date+'T'+e.b+':00',timeZone:GCAL.tz},recurrence:['RRULE:FREQ=WEEKLY;BYDAY='+DOW2[e.dow]+';UNTIL='+e.until.replace(/-/g,'')+'T235959Z'],reminders:{useDefault:false,overrides:[{method:'popup',minutes:15}]}}}
async function gcalSync(o,say){
 await loadGsi();
 const token=await new Promise((res,rej)=>{const tc=google.accounts.oauth2.initTokenClient({client_id:gcid(),scope:GCAL.scope,callback:r=>r.error?rej(new Error(r.error_description||r.error)):res(r.access_token),error_callback:er=>rej(new Error(er.message||er.type||'Login cancelado'))});tc.requestAccessToken({prompt:''})});
 const ev=gEvents(o);if(!ev.length)throw new Error('Não há aulas com horário nem trabalhos pendentes para enviar.');
 const H={Authorization:'Bearer '+token,'Content-Type':'application/json'},base='https://www.googleapis.com/calendar/v3/calendars/primary/events';
 let n=0,novos=0,atual=0;
 for(const e of ev){say('Enviando '+(++n)+' de '+ev.length+'…');const id=S.gc[e.k];let r=null;
  if(id){r=await fetch(base+'/'+id,{method:'PUT',headers:H,body:JSON.stringify(gBody(e))});if(r.status==404||r.status==410)r=null;else atual++}
  if(!r){r=await fetch(base,{method:'POST',headers:H,body:JSON.stringify(gBody(e))});novos++;if(r.ok){const j=await r.json();S.gc[e.k]=j.id}}
  if(!r.ok){const t=await r.text();throw new Error('O Google recusou um evento ('+r.status+'). '+t.slice(0,160))}}
 S.gcLast=Date.now();save();return{novos,atual:atual}}
/* ---------- janela: passo a passo interativo ---------- */
const GC_IMPORT='https://calendar.google.com/calendar/u/0/r/settings/export';
const gcDev=()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)?'ios':/Android/i.test(navigator.userAgent)?'android':'pc';
/* ilustrações simples (não são capturas de tela do Google) */
const GC_ILL={
 ics:'<div class="gci gci-file"><span class="gci-doc">📅<b>eq-planner.ics</b><small>arquivo de calendário</small></span><span class="gci-arrow">→</span><span class="gci-dl">Downloads</span></div>',
 imp:'<div class="gci gci-win"><div class="gci-top"><i></i><i></i><i></i><span>Configurações</span></div><div class="gci-body"><div class="gci-menu"><span>Geral</span><span class="on">Importar e exportar</span><span>Suas agendas</span></div><div class="gci-pane"><b>Importar</b><span class="gci-box">📎 Selecionar arquivo do seu computador</span><span class="gci-sel">Adicionar à agenda: <u>Sua agenda ▾</u></span><span class="gci-btn">Importar</span></div></div></div>',
 ok:'<div class="gci gci-week">'+['Seg','Ter','Qua','Qui','Sex'].map((d,k)=>'<div><small>'+d+'</small>'+(k%2==0?'<i style="top:'+(18+k*4)+'px">Aula</i>':'<i class="t" style="top:'+(44-k*3)+'px">Aula</i>')+'</div>').join('')+'</div>',
 perm:'<div class="gci gci-win"><div class="gci-top"><i></i><i></i><i></i><span>accounts.google.com</span></div><div class="gci-body col"><b>EQ Planner quer acessar sua Conta do Google</b><span class="gci-li">✓ Ver e editar eventos em todas as suas agendas</span><div class="gci-row"><span class="gci-btn o">Cancelar</span><span class="gci-btn">Continuar</span></div></div></div>'};
function openGcal(){
 const d=$('#gcd'),nA=(typeof schItems=='function'?schItems():S.courses).reduce((a,c)=>a+c.sl.length,0),nT=S.tasks.filter(t=>!t.done).length,g=S.gcr||{s:ymd(new Date()),e:addDays(ymd(new Date()),7*17),a:true,t:true},cid=gcid(),dev=gcDev();
 const W={i:0,o:{s:g.s,e:g.e,aulas:g.a,tarefas:g.t},msg:'',done:{}};
 const STEPS=cid?[['O que enviar','sel'],['Entrar com o Google','perm'],['Conferir','ok']]:[['O que enviar','sel'],['Baixar o arquivo','ics'],['Importar no Google','imp'],['Conferir','ok']];
 function body(){const k=STEPS[W.i][1];
  if(k=='sel')return '<p class="gc-lead">Suas <b>aulas semanais</b> viram eventos que se repetem até o fim do semestre, e os <b>trabalhos pendentes</b> entram no dia da entrega.</p>'+
   '<div class="gc-dates"><div><label for="gc-s">Início do semestre</label><input id="gc-s" type="date" value="'+W.o.s+'"></div><div><label for="gc-e">Fim do semestre</label><input id="gc-e" type="date" value="'+W.o.e+'"></div></div>'+
   '<label class="ck2"><input type="checkbox" id="gc-a"'+(W.o.aulas?' checked':'')+'><span>Aulas semanais <span class="mut">('+nA+' horário'+(nA==1?'':'s')+' cadastrado'+(nA==1?'':'s')+')</span></span></label>'+
   '<label class="ck2"><input type="checkbox" id="gc-t"'+(W.o.tarefas?' checked':'')+'><span>Trabalhos pendentes <span class="mut">('+nT+')</span></span></label>'+
   (nA?'':'<p class="gc-tip">💡 Nenhuma aula tem horário ainda. Cadastre os horários na aba Aulas para elas irem para a agenda.</p>');
  if(k=='ics')return GC_ILL.ics+'<p class="gc-lead">Baixe o arquivo com seus eventos. Ele vai para a pasta <b>Downloads</b>.</p><button type="button" class="b g gc-big" id="gc-ics">⬇ Baixar eq-planner.ics</button>'+(W.done.ics?'<p class="gc-ok">✓ Arquivo baixado. Siga para o próximo passo.</p>':'')+
   (dev=='ios'?'<p class="gc-tip">📱 No iPhone, tocar no arquivo adiciona os eventos à agenda do iPhone, não à do Google. Para mandar para o Google Agenda, faça o próximo passo num computador.</p>':dev=='android'?'<p class="gc-tip">📱 No Android, tocar no arquivo baixado e escolher <b>Agenda</b> já importa os eventos. Se não aparecer essa opção, use o próximo passo num computador.</p>':'');
  if(k=='imp')return GC_ILL.imp+'<ol class="gc-ol"><li>Abra a página de importação do Google Agenda (botão abaixo). Entre com a mesma conta Google que você usa no celular.</li><li>Clique em <b>Selecionar arquivo do seu computador</b> e escolha <b>eq-planner.ics</b> na pasta Downloads.</li><li>Em <b>Adicionar à agenda</b>, escolha a sua agenda (ou crie uma chamada "EQ" antes, para separar).</li><li>Clique em <b>Importar</b>.</li></ol>'+
   '<a class="b g gc-big" href="'+GC_IMPORT+'" target="_blank" rel="noopener" id="gc-open">Abrir importação no Google Agenda ↗</a>'+(dev!='pc'?'<p class="gc-tip">📱 Essa página só funciona no navegador do computador (ou no modo "versão para computador" do celular).</p>':'')+
   '<p class="gc-tip">🗂 Dica: importe numa agenda separada chamada "EQ". Se os horários mudarem, é só apagar essa agenda e importar o arquivo novo, sem eventos repetidos.</p>';
  if(k=='perm')return GC_ILL.perm+'<p class="gc-lead">Ao continuar, abre a janela de login do Google. Ela pede permissão para <b>criar e editar eventos</b> na sua agenda: é só isso que o EQ Planner usa.</p><button type="button" class="b g gc-big" id="gc-go">Entrar com o Google e enviar</button>'+
   '<p class="gc-tip">🔒 O EQ Planner não lê seus outros eventos nem guarda sua senha. Você pode remover o acesso em myaccount.google.com → Segurança → Apps com acesso.</p>';
  return GC_ILL.ok+'<p class="gc-lead">Abra o Google Agenda na semana em que as aulas começam: elas aparecem no horário certo, com lembrete 15 minutos antes. Trabalhos aparecem como evento de dia inteiro.</p><a class="b o" href="https://calendar.google.com/calendar/u/0/r/week/'+W.o.s.replace(/-/g,'/')+'" target="_blank" rel="noopener">Ver essa semana no Google Agenda ↗</a>'+
   '<p class="gc-tip">✏️ Mudou um horário? '+(cid?'Volte aqui e envie de novo: os eventos são atualizados.':'Baixe o arquivo de novo e importe numa agenda limpa (veja a dica do passo anterior).')+'</p>'}
 function paint(){const n=STEPS.length;
  d.innerHTML='<form method="dialog" class="gc"><div class="row"><h3 style="font-size:19px">'+GIC+' Google Agenda</h3><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
   '<ol class="gc-steps" aria-label="Passos">'+STEPS.map((s,k)=>'<li class="'+(k==W.i?'on':k<W.i?'ok':'')+'"'+(k==W.i?' aria-current="step"':'')+'><button type="button" data-gcs="'+k+'"'+(k>W.i+1?' disabled':'')+'><i>'+(k<W.i?'✓':k+1)+'</i><span>'+s[0]+'</span></button></li>').join('')+'</ol>'+
   '<div class="gc-body">'+body()+'</div><p id="gmsg" class="mut" role="status" style="margin:10px 0 0">'+esc(W.msg)+'</p>'+
   '<div class="gc-nav">'+(W.i?'<button type="button" class="b o" id="gc-prev">← Voltar</button>':'')+(W.i<n-1?'<button type="button" class="b g" id="gc-next">Próximo →</button>':'<button type="button" class="b g" value="x" id="gc-fim">Concluir</button>')+'</div>'+
   (cid?'':'<details class="gc-adv"><summary>Avançado: conexão direta (ID de cliente do Google)</summary><label for="gc-id">ID de cliente OAuth (Aplicativo da Web)</label><input id="gc-id" value="'+esc(S.gcid||'')+'" placeholder="123456-abc.apps.googleusercontent.com"><p class="mut" style="margin:6px 0 0">Com o ID, o envio vira um clique, sem baixar arquivo. Crie em console.cloud.google.com → APIs e serviços → Credenciais, ative a Google Calendar API e autorize a origem deste site.</p><button type="button" class="b o" id="gc-sv" style="margin-top:8px">Salvar ID</button></details>')+'</form>';
  W.msg='';
  const say=m=>{const e=$('#gmsg');if(e)e.textContent=m};
  const rd=()=>{const s=$('#gc-s');if(s){W.o={s:s.value,e:$('#gc-e').value,aulas:$('#gc-a').checked,tarefas:$('#gc-t').checked};S.gcr={s:W.o.s,e:W.o.e,a:W.o.aulas,t:W.o.tarefas};save()}};
  ['#gc-s','#gc-e','#gc-a','#gc-t'].forEach(x=>{const e=$(x);if(e)e.onchange=rd});
  const ok1=()=>{rd();if(!W.o.s||!W.o.e||W.o.e<W.o.s){say('Confira as datas: o fim precisa ser depois do início.');return false}if(!gEvents(W.o).length){say('Não há nada para enviar com essas opções. Marque aulas ou trabalhos, ou cadastre horários na aba Aulas.');return false}return true};
  const nx=$('#gc-next');if(nx)nx.onclick=()=>{if(STEPS[W.i][1]=='sel'&&!ok1())return;W.i++;paint()};
  const pv=$('#gc-prev');if(pv)pv.onclick=()=>{W.i--;paint()};
  q('[data-gcs]',b=>b.onclick=()=>{const k=+b.dataset.gcs;if(k>W.i&&STEPS[W.i][1]=='sel'&&!ok1())return;W.i=k;paint()});
  const ic=$('#gc-ics');if(ic)ic.onclick=()=>{downloadICS(W.o);W.done.ics=1;W.msg='Arquivo eq-planner.ics baixado.';paint()};
  const go=$('#gc-go');if(go)go.onclick=async()=>{go.disabled=true;say('Abrindo o login do Google…');try{const r=await gcalSync(W.o,say);W.msg='Pronto: '+r.novos+' evento(s) criado(s) e '+r.atual+' atualizado(s).';W.i++;paint()}catch(er){say('Não foi possível concluir: '+er.message);go.disabled=false}};
  const sv=$('#gc-sv');if(sv)sv.onclick=()=>{S.gcid=$('#gc-id').value.trim();save();openGcal()};
  const f=d.querySelector('#gc-next,#gc-fim');if(f&&d.open)f.focus({preventScroll:true})}
 paint();d.showModal()}
function bindGcal(){q('[data-gcal]',b=>b.onclick=openGcal)}
