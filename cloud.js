/* Conta e sincronização com o Supabase.
   O app continua funcionando sem login (modo convidado); com login, o estado vai para a nuvem
   e fica igual em todos os aparelhos. O navegador guarda uma cópia para uso offline. */
const SB={
 /* Preencha com os dados do projeto (Supabase → Project Settings → API).
    A anon key é pública por design: quem protege os dados são as regras do banco (supabase/schema.sql). */
 url:'https://jmvtfpidawhjkrzajxao.supabase.co',key:'sb_publishable_xXPTINgAB10T6wh_yAhJcw_2o8sTxEW',
 google:true,            /* true depois de ativar o provedor Google em Authentication → Providers */
 domains:[],              /* ex.: ['ufrj.br','poli.ufrj.br'] para aceitar só e-mails da UFRJ */
 table:'planner_state'};
const LOCAL_ONLY=['tab','sb','plOpen','popOff','hz','_ts','_uid'];
const CL={sb:null,user:null,st:'off',last:0,timer:null,hash:'',busy:false,msg:''};
const cfg=()=>{let o={};try{o=JSON.parse(localStorage.getItem('eqp-sb')||'{}')}catch(e){}return{url:SB.url||o.url||'',key:SB.key||o.key||''}};
function payload(){const o={};Object.keys(S).forEach(k=>{if(!LOCAL_ONLY.includes(k))o[k]=S[k]});return o}
const hashOf=o=>{const s=JSON.stringify(o);let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h+':'+s.length};
function loadSbLib(){return new Promise((res,rej)=>{if(window.supabase&&window.supabase.createClient)return res();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';s.onload=()=>res();s.onerror=()=>rej(new Error('Não foi possível carregar o Supabase. Verifique a conexão.'));document.head.appendChild(s)})}
async function cloudInit(){const c=cfg();if(!c.url||!c.key){CL.st='off';acctBtn();return}
 try{await loadSbLib();CL.sb=window.supabase.createClient(c.url,c.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});if(S.tab=='insc'&&typeof turLoad=='function')setTimeout(()=>turLoad(true),0);
  CL.sb.auth.onAuthStateChange((ev,ses)=>{if(typeof TUR!='undefined')TUR.at=0;setTimeout(()=>{if(typeof FR!='undefined'&&S.tab=='forum'){FR.loaded=0;fLoad()}},400);const u=ses&&ses.user;if(ev=='PASSWORD_RECOVERY'){CL.mode='reset';setTimeout(openAcct,300)}if(u&&(!CL.user||CL.user.id!=u.id)){CL.user=u;onLogin()}else if(!u&&CL.user){CL.user=null;CL.st='out';acctBtn();acctPaint()}});
  if(S.tab=='forum')render();const{data}=await CL.sb.auth.getSession();if(data.session){CL.user=data.session.user;await onLogin()}else{CL.st='out';acctBtn()}}
 catch(er){CL.st='err';CL.msg=er.message;acctBtn()}
 window.addEventListener('online',()=>{if(CL.user)cloudPush(true)})}
const hasLocal=()=>!!(S.me||Object.keys(S.pst||{}).length||S.courses.some(c=>c.av.length||c.falt||c.dadas)||S.courses.length>2);
async function onLogin(){if(!CL.user)return;CL.msg='';if(SB.domains.length&&!SB.domains.some(d=>CL.user.email.toLowerCase().endsWith('@'+d)||CL.user.email.toLowerCase().endsWith('.'+d))){CL.msg='Use um e-mail '+SB.domains.map(d=>'@'+d).join(' ou ')+'.';await CL.sb.auth.signOut();CL.user=null;CL.st='out';acctBtn();acctPaint();return}
 CL.st='sync';acctBtn();
 try{const{data,error}=await CL.sb.from(SB.table).select('data,updated_at').eq('user_id',CL.user.id).maybeSingle();if(error)throw error;
  const same=S._uid==CL.user.id;
  if(!data){S._uid=CL.user.id;await cloudPush(true);toastC('Conta criada. Seus dados deste aparelho foram salvos na nuvem.')}
  else if(same&&(S._ts||0)>Date.parse(data.updated_at)){await cloudPush(true)}
  else if(!same&&hasLocal()&&!confirmMerge()){S._uid=CL.user.id;await cloudPush(true)}
  else{applyRemote(data)}
  CL.st='ok';}catch(er){CL.st='err';CL.msg=er.message||String(er)}
 acctBtn();acctPaint()}
function confirmMerge(){return window._cloudChoice?window._cloudChoice():window.confirm('Esta conta já tem dados salvos na nuvem.\n\nOK: usar os dados da conta (recomendado).\nCancelar: substituir a conta pelos dados deste aparelho.')}
function applyRemote(row){const keep={};LOCAL_ONLY.forEach(k=>{if(k in S)keep[k]=S[k]});const d=row.data||{};if(!d.courses)return;S=Object.assign({},d,keep);S.arch=S.arch||[];S.atv=S.atv||[];S.hist=S.hist||{};if(typeof applyCurso=='function')applyCurso(cursoK());if(typeof cleanStale=='function')cleanStale();if(typeof hRepair=='function')hRepair();if(typeof hHistFix=="function")hHistFix();S._uid=CL.user.id;S._ts=Date.parse(row.updated_at);CL.hash=hashOf(payload());CL.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}render()}
function cloudQueue(){if(!CL.user||!CL.sb)return;const h=hashOf(payload());if(h==CL.hash)return;S._ts=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}CL.st='pend';acctBtn();clearTimeout(CL.timer);CL.timer=setTimeout(()=>cloudPush(),1500)}
async function cloudPush(force){if(!CL.user||!CL.sb)return;if(!navigator.onLine){CL.st='offline';acctBtn();return}const p=payload(),h=hashOf(p);if(!force&&h==CL.hash){CL.st='ok';acctBtn();return}
 if(CL.busy){clearTimeout(CL.timer);CL.timer=setTimeout(()=>cloudPush(force),800);return}CL.busy=true;
 try{const{error}=await CL.sb.from(SB.table).upsert({user_id:CL.user.id,data:p});if(error)throw error;CL.hash=h;CL.last=Date.now();CL.st='ok';S._uid=CL.user.id;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
 catch(er){CL.st='err';CL.msg=er.message||String(er)}CL.busy=false;acctBtn();acctPaint()}
const ptErr=e=>{const m=(e&&e.message)||String(e),M={'Invalid login credentials':'E-mail ou senha incorretos. Se você criou a conta pelo link, ainda não tem senha: use "Entrar sem senha" e depois crie uma senha em Minha conta.','Email not confirmed':'Confirme seu e-mail antes de entrar: procure o e-mail de confirmação na caixa de entrada ou no spam.','User already registered':'Já existe uma conta com este e-mail.','New password should be different from the old password.':'A nova senha precisa ser diferente da anterior.'};for(const k in M)if(m.includes(k))return M[k];if(/email rate limit/i.test(m))return 'O limite de e-mails por hora do serviço foi atingido. Aguarde cerca de 1 hora e tente de novo, ou entre com sua senha se já tiver uma.';if(/rate limit|too many/i.test(m))return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';if(/Password should be/i.test(m))return 'Senha fraca: use pelo menos 8 caracteres com letras e números.';return 'Não foi possível concluir: '+m};
/* ---------- interface ---------- */
const AIC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0"/></svg>';
const stTxt=()=>({off:'Modo convidado',out:'Entrar para salvar',sync:'Sincronizando…',pend:'Alterações pendentes',ok:'Sincronizado',offline:'Sem internet: salvo neste aparelho',err:'Erro de sincronização'})[CL.st]||'';
function acctBtn(){const u0=CL.user,t2=$('#acct2'),t3=$('#acct3');
 if(t2){t2.innerHTML=u0?'<span class="acc-av">'+esc((u0.email||'?')[0].toUpperCase())+'</span>':'<span class="ta-in">'+AIC+'Entrar</span>';t2.setAttribute('aria-label',u0?'Minha conta':'Entrar');t2.onclick=openAcct}
 if(t3){t3.hidden=!!u0;t3.innerHTML=AIC+'<span>Entrar e salvar na nuvem</span>';t3.onclick=openAcct}
 const b=$('#acct');if(!b)return;const u=CL.user;b.innerHTML=(u?'<span class="acc-av">'+esc((u.email||'?')[0].toUpperCase())+'</span>':AIC)+'<span class="lab">'+(u?esc(u.email.split('@')[0])+'<small class="acc-s s-'+CL.st+'">'+stTxt()+'</small>':'Entrar')+'</span>';b.title=u?'Minha conta: '+stTxt():'Entrar ou criar conta';b.setAttribute('aria-label',b.title)}
function toastC(m){CL.msg=m;acctPaint()}
function acctPaint(){const d=$('#acd');if(!d||!d.open)return;const c=cfg(),u=CL.user;let h='<div class="acc"><div class="row"><h3>'+(u?'Minha conta':'Entrar no EQ Planner')+'</h3><button class="x" id="acx" aria-label="Fechar">✕</button></div>';
 if(!c.url||!c.key)h+='<p>A sincronização ainda não foi ativada neste site. Seus dados estão salvos só neste navegador.</p><details class="gc-adv" open><summary>Configurar Supabase (para quem mantém o projeto)</summary><label for="ac-u">Project URL</label><input id="ac-u" placeholder="https://xxxx.supabase.co" value="'+esc(c.url)+'"><label for="ac-k">anon public key</label><input id="ac-k" placeholder="eyJhbGciOi…" value="'+esc(c.key)+'"><p class="mut">Rode antes o arquivo supabase/schema.sql no SQL Editor. Depois de testar, fixe os valores em cloud.js.</p><button class="b g" id="ac-sv">Salvar e conectar</button></details>';
 else if(!u||CL.mode=='reset'){const m=CL.mode||'login',em='<label for="ac-e">E-mail</label><input id="ac-e" type="email" required autocomplete="email" placeholder="voce@exemplo.com" value="'+esc(CL.em||'')+'">',
  pw=(id,l,ac)=>'<label for="'+id+'">'+l+'</label><div class="pw"><input id="'+id+'" type="password" required minlength="8" autocomplete="'+ac+'"><button type="button" class="pw-v" data-pw="'+id+'" aria-label="Mostrar senha">👁</button></div>',lk=(k,t)=>'<button type="button" class="lnk" data-am="'+k+'">'+t+'</button>';
  if(m=='reset')h+='<p class="mut">Crie uma nova senha para '+esc((CL.user||{}).email||'sua conta')+'.</p><form id="ac-rs">'+pw('ac-p1','Nova senha (mínimo 8 caracteres)','new-password')+pw('ac-p2','Repita a nova senha','new-password')+'<button class="b g wide">Salvar nova senha</button></form>';
  else{h+=(m=='login'||m=='signup'?'<div class="acc-tabs" role="tablist"><button type="button" role="tab" aria-selected="'+(m=='login')+'" class="'+(m=='login'?'on':'')+'" data-am="login">Entrar</button><button type="button" role="tab" aria-selected="'+(m=='signup')+'" class="'+(m=='signup'?'on':'')+'" data-am="signup">Criar conta</button></div>':'')+
   (SB.domains.length?'<p class="mut">Aceitamos e-mails '+SB.domains.map(d=>'@'+esc(d)).join(', ')+'.</p>':'');
   if(m=='login')h+='<form id="ac-li">'+em+pw('ac-p','Senha','current-password')+'<button class="b g wide">Entrar</button></form><div class="acc-lk">'+lk('forgot','Esqueci minha senha')+lk('link','Entrar sem senha')+'</div>';
   if(m=='signup')h+='<p class="mut">Suas aulas, notas, faltas e plano ficam salvos na nuvem e iguais em todos os aparelhos.</p><form id="ac-su">'+em+pw('ac-p1','Senha (mínimo 8 caracteres)','new-password')+pw('ac-p2','Repita a senha','new-password')+'<button class="b g wide">Criar conta</button></form>';
   if(m=='link')h+='<p class="mut">Enviamos um link de acesso para o seu e-mail. Basta tocar nele para entrar, sem senha.</p><form id="ac-f">'+em+'<button class="b g wide">Enviar link de acesso</button></form><div class="acc-lk">'+lk('login','Voltar para entrar com senha')+'</div>';
   if(m=='forgot')h+='<p class="mut">Informe seu e-mail e enviaremos um link para criar uma nova senha.</p><form id="ac-fg">'+em+'<button class="b g wide">Enviar link de recuperação</button></form><div class="acc-lk">'+lk('login','Voltar')+'</div>';
   h+=(SB.google?'<div class="acc-or"><span>ou</span></div><button class="b o wide" id="ac-g">Entrar com Google</button>':'')+'<p class="mut" style="margin-top:12px">Ao '+(m=='signup'?'criar a conta':'entrar')+', você concorda com a <a href="privacidade.html" target="_blank" rel="noopener">política de privacidade</a>.</p>'}}
 else h+='<div class="acc-u"><span class="acc-av big">'+esc(u.email[0].toUpperCase())+'</span><div><b>'+esc(u.email)+'</b><div class="acc-s s-'+CL.st+'">'+stTxt()+(CL.last?' · '+new Date(CL.last).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'')+'</div></div></div>'+
  '<div class="sub"><button class="b o" id="ac-sy">Sincronizar agora</button><button class="b o" id="ac-dl">Baixar meus dados</button><button class="b o" id="ac-out">Sair</button></div>'+
  '<details class="gc-adv"><summary>Criar ou alterar senha</summary><form id="ac-cp">'+'<label for="ac-p1">Nova senha (mínimo 8 caracteres)</label><div class="pw"><input id="ac-p1" type="password" required minlength="8" autocomplete="new-password"><button type="button" class="pw-v" data-pw="ac-p1" aria-label="Mostrar senha">👁</button></div><label for="ac-p2">Repita a nova senha</label><div class="pw"><input id="ac-p2" type="password" required minlength="8" autocomplete="new-password"><button type="button" class="pw-v" data-pw="ac-p2" aria-label="Mostrar senha">👁</button></div><button class="b g" style="margin-top:10px">Salvar senha</button></form></details>'+
  '<details class="gc-adv"><summary>Excluir conta</summary><p class="mut">Apaga sua conta e todos os dados na nuvem. A cópia deste aparelho continua até você limpar o navegador.</p><button class="b o bad" id="ac-del">Excluir minha conta</button></details>'+
  '<p class="mut" style="margin-top:12px"><a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a></p>';
 h+='<p id="ac-m" class="'+(CL.st=='err'?'bad':'mut')+'" role="status">'+esc(CL.st=='err'?'Erro: '+CL.msg:CL.msg||'')+'</p></div>';d.innerHTML=h;
 $('#acx').onclick=()=>d.close();
 const say=(t,bad)=>{CL.msg=t;const e=$('#ac-m');if(e){e.textContent=t;e.className=bad?'bad':'mut'}};
 const emv=()=>{const v=$('#ac-e').value.trim().toLowerCase();CL.em=v;if(SB.domains.length&&!SB.domains.some(x=>v.endsWith('@'+x)||v.endsWith('.'+x))){say('Use um e-mail '+SB.domains.map(x=>'@'+x).join(' ou ')+'.',1);return null}return v};
 const pwok=()=>{const a=$('#ac-p1').value,b=$('#ac-p2').value;if(a.length<8){say('A senha precisa ter pelo menos 8 caracteres.',1);return null}if(!/[A-Za-z]/.test(a)||!/\d/.test(a)){say('Use letras e números na senha.',1);return null}if(a!=b){say('As senhas não são iguais.',1);return null}return a};
 const busy=(f,on)=>{const b=f.querySelector('button.b');if(b)b.disabled=on};
 d.querySelectorAll('[data-am]').forEach(x=>x.onclick=()=>{const e=$('#ac-e');if(e)CL.em=e.value.trim();CL.mode=x.dataset.am;CL.msg='';acctPaint()});
 d.querySelectorAll('[data-pw]').forEach(x=>x.onclick=()=>{const i=$('#'+x.dataset.pw);i.type=i.type=='password'?'text':'password';x.setAttribute('aria-label',i.type=='password'?'Mostrar senha':'Ocultar senha')});
 const li=$('#ac-li');if(li)li.onsubmit=async e=>{e.preventDefault();const em=emv();if(!em)return;busy(li,1);say('Entrando…');const{error}=await CL.sb.auth.signInWithPassword({email:em,password:$('#ac-p').value});busy(li,0);if(error)say(ptErr(error),1);else{CL.mode='';say('')}};
 const su=$('#ac-su');if(su)su.onsubmit=async e=>{e.preventDefault();const em=emv();if(!em)return;const p=pwok();if(!p)return;busy(su,1);say('Criando conta…');
  const{data,error}=await CL.sb.auth.signUp({email:em,password:p,options:{emailRedirectTo:location.origin+location.pathname}});busy(su,0);
  if(error)return say(ptErr(error),1);if(data&&data.user&&data.user.identities&&!data.user.identities.length)return say('Já existe uma conta com este e-mail. Entre com sua senha ou use "Esqueci minha senha".',1);
  if(!data.session){CL.mode='login';CL.msg='Conta criada. Enviamos um e-mail de confirmação para '+em+': toque no link e depois entre com sua senha.';acctPaint()}};
 const fg=$('#ac-fg');if(fg)fg.onsubmit=async e=>{e.preventDefault();const em=emv();if(!em)return;busy(fg,1);const{error}=await CL.sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});busy(fg,0);say(error?ptErr(error):'Se houver uma conta com '+em+', você vai receber um link para criar uma nova senha.',!!error)};
 const rs=$('#ac-rs')||$('#ac-cp');if(rs)rs.onsubmit=async e=>{e.preventDefault();const p=pwok();if(!p)return;busy(rs,1);const{error}=await CL.sb.auth.updateUser({password:p});busy(rs,0);if(error)return say(ptErr(error),1);if(CL.user)CL.user.hasPw=true;CL.mode='';CL.msg='Senha salva. Nos próximos acessos, entre com e-mail e senha.';acctPaint()};
 const sv=$('#ac-sv');if(sv)sv.onclick=()=>{localStorage.setItem('eqp-sb',JSON.stringify({url:$('#ac-u').value.trim(),key:$('#ac-k').value.trim()}));CL.msg='Conectando…';acctPaint();cloudInit().then(()=>{CL.msg=CL.st=='err'?CL.msg:'Supabase conectado.';acctPaint()})};
 const f=$('#ac-f');if(f)f.onsubmit=async e=>{e.preventDefault();const em=$('#ac-e').value.trim().toLowerCase();
  if(SB.domains.length&&!SB.domains.some(x=>em.endsWith('@'+x)||em.endsWith('.'+x))){CL.msg='Use um e-mail '+SB.domains.map(x=>'@'+x).join(' ou ')+'.';acctPaint();return}
  const b=f.querySelector('button');b.disabled=true;CL.msg='Enviando…';$('#ac-m').textContent=CL.msg;
  const{error}=await CL.sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname}});
  CL.msg=error?ptErr(error):'Link enviado para '+em+'. Abra o e-mail neste aparelho e toque no link para entrar.';b.disabled=false;acctPaint()};
 const g=$('#ac-g');if(g)g.onclick=()=>CL.sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
 const sy=$('#ac-sy');if(sy)sy.onclick=()=>cloudPush(true);
 const dl=$('#ac-dl');if(dl)dl.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(payload(),null,2)],{type:'application/json'}));a.download='eq-planner-meus-dados.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};
 const out=$('#ac-out');if(out)out.onclick=async()=>{await cloudPush();await CL.sb.auth.signOut();CL.user=null;CL.st='out';CL.msg='Você saiu. Os dados continuam neste aparelho.';acctBtn();acctPaint()};
 const del=$('#ac-del');if(del)del.onclick=async()=>{if(!del.dataset.arm){del.dataset.arm=1;del.textContent='Toque de novo para confirmar';return}
  const{error}=await CL.sb.rpc('delete_my_account');if(error){CL.st='err';CL.msg=error.message;acctPaint();return}await CL.sb.auth.signOut();CL.user=null;delete S._uid;save();CL.st='out';CL.msg='Conta excluída.';acctBtn();acctPaint()}}
function openAcct(){const d=$('#acd');if(!CL.user&&CL.mode=='reset')CL.mode='login';CL.msg=CL.st=='err'?CL.msg:'';if(!d.open)d.showModal();acctPaint()}
function initCloud(){acctBtn();const b=$('#acct');if(!b||b.dataset.ok)return;b.dataset.ok=1;b.onclick=openAcct;acctBtn();cloudInit()}
