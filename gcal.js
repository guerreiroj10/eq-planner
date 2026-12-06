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
/* ---------- janela ---------- */
function openGcal(){
 const d=$('#gcd'),nA=(typeof schItems=='function'?schItems():S.courses).reduce((a,c)=>a+c.sl.length,0),nT=S.tasks.filter(t=>!t.done).length,g=S.gcr||{s:ymd(new Date()),e:addDays(ymd(new Date()),7*17),a:true,t:true},cid=gcid();
 d.innerHTML='<form method="dialog" class="gc"><div class="row"><h3 style="font-size:19px">'+GIC+' Google Agenda</h3><button class="x" value="x" aria-label="Fechar">✕</button></div>'+
 '<p class="mut" style="margin:6px 0 4px">Envie suas aulas semanais e os trabalhos pendentes para o seu calendário.</p>'+
 '<div class="gc-dates"><div><label for="gc-s">Início do semestre</label><input id="gc-s" type="date" value="'+g.s+'"></div><div><label for="gc-e">Fim do semestre</label><input id="gc-e" type="date" value="'+g.e+'"></div></div>'+
 '<label class="ck2"><input type="checkbox" id="gc-a"'+(g.a?' checked':'')+'><span>Aulas semanais <span class="mut">('+nA+' horário(s) cadastrado(s))</span></span></label>'+
 '<label class="ck2"><input type="checkbox" id="gc-t"'+(g.t?' checked':'')+'><span>Trabalhos pendentes <span class="mut">('+nT+')</span></span></label>'+
 '<div class="sub" style="margin-top:12px"><button type="button" class="b g" id="gc-go"'+(cid?'':' disabled')+'>Conectar e enviar</button><button type="button" class="b o" id="gc-ics">Baixar arquivo .ics</button></div>'+
 '<p id="gmsg" class="mut" role="status" style="margin:10px 0 0"></p>'+
 (cid?'':'<p class="mut" style="margin:8px 0 0">A conexão direta ainda não foi ativada neste site. Enquanto isso, baixe o arquivo .ics e, no Google Agenda, abra Configurações → Importar e exportar → Importar.</p>')+
 '<details class="gc-adv"><summary>Avançado: ID de cliente do Google</summary><label for="gc-id">ID de cliente OAuth (Aplicativo da Web)</label><input id="gc-id" value="'+esc(S.gcid||'')+'" placeholder="123456-abc.apps.googleusercontent.com"><p class="mut" style="margin:6px 0 0">Crie em console.cloud.google.com → APIs e serviços → Credenciais, ative a Google Calendar API e autorize a origem deste site. Quem mantém o projeto pode fixar o ID no arquivo gcal.js.</p><button type="button" class="b o" id="gc-sv" style="margin-top:8px">Salvar ID</button></details></form>';
 const val=()=>{const o={s:$('#gc-s').value,e:$('#gc-e').value,aulas:$('#gc-a').checked,tarefas:$('#gc-t').checked};S.gcr={s:o.s,e:o.e,a:o.aulas,t:o.tarefas};save();return o};
 const say=m=>{$('#gmsg').textContent=m};
 $('#gc-ics').onclick=()=>{const o=val();if(!o.s||!o.e||o.e<o.s){say('Confira as datas: o fim precisa ser depois do início.');return}if(!gEvents(o).length){say('Não há nada para exportar com essas opções.');return}downloadICS(o);say('Arquivo eq-planner.ics baixado. Importe no Google Agenda.')};
 $('#gc-go').onclick=async()=>{const o=val();if(!o.s||!o.e||o.e<o.s){say('Confira as datas: o fim precisa ser depois do início.');return}const b=$('#gc-go');b.disabled=true;say('Abrindo o login do Google…');
  try{const r=await gcalSync(o,say);say('Pronto: '+r.novos+' evento(s) criado(s) e '+r.atual+' atualizado(s) no Google Agenda.');render()}catch(er){say('Não foi possível concluir: '+er.message)}b.disabled=false};
 $('#gc-sv').onclick=()=>{S.gcid=$('#gc-id').value.trim();save();openGcal()};
 d.showModal()}
function bindGcal(){q('[data-gcal]',b=>b.onclick=openGcal)}
