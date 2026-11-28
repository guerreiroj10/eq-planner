/* Montar horário: calendário semanal com arrastar e soltar (blocos de 2h, ajustáveis pelo lápis) */
const SCH={h0:7,h1:23,dur:120,snap:30,cols:['#0213a6','#0a7d8c','#c2410c','#7a4dd8','#2e9e6b','#b8860b','#c0392b','#1d6fd8','#8a3ffc','#00796b']};
const mm=s=>{const a=String(s).split(':');return(+a[0])*60+(+a[1]||0)},hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const ccol=c=>SCH.cols[Math.max(0,S.courses.indexOf(c))%SCH.cols.length];
const PENC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z M14 6l4 4"/></svg>';
let SD={armed:null,drag:null,edit:null};
function schHH(){return window.innerWidth<700?38:46}
function lanes(list){list.sort((a,b)=>a.s-b.s);let cl=[],end=-1;const out=[];
 const flush=()=>{const ln=[];cl.forEach(x=>{let i=ln.findIndex(e=>e<=x.s);if(i<0){i=ln.length;ln.push(0)}ln[i]=x.e;x.lane=i});cl.forEach(x=>x.n=ln.length);out.push(...cl);cl=[]};
 list.forEach(x=>{if(x.s>=end&&cl.length)flush();cl.push(x);end=Math.max(end,x.e)});if(cl.length)flush();return out}
function schBlocks(d){const hh=schHH(),l=[];S.courses.forEach(c=>c.sl.forEach((s,i)=>{if(s.d==d)l.push({c,i,s:mm(s.s),e:mm(s.e)})}));
 return lanes(l).map(x=>'<div class="sch-blk" data-blk="'+x.c.id+':'+x.i+'" style="--c:'+ccol(x.c)+';top:'+((x.s-SCH.h0*60)/60*hh)+'px;height:'+Math.max(18,(x.e-x.s)/60*hh-2)+'px;left:calc('+(x.lane*100/x.n)+'% + 2px);width:calc('+(100/x.n)+'% - 4px)"><button type="button" class="sch-pen" data-pen="'+x.c.id+':'+x.i+'" aria-label="Editar horário de '+esc(x.c.n)+'">'+PENC+'</button><b>'+esc(x.c.n)+'</b><small>'+hm(x.s)+'–'+hm(x.e)+'</small></div>').join('')}
function schHTML(){const hh=schHH(),hrs=[];for(let h=SCH.h0;h<SCH.h1;h++)hrs.push(h);
 return '<form method="dialog" class="sch"><header class="sch-h"><div><h3>Monte seu horário</h3><p class="mut">Arraste cada disciplina para o dia e a hora da aula. Cada bloco começa com 2h; toque no lápis para ajustar.'+(window.innerWidth<860?' No celular: toque na disciplina e depois no horário.':'')+'</p></div><button class="x" value="x" aria-label="Fechar">✕</button></header>'+
 '<div class="sch-b"><aside class="sch-pool" aria-label="Disciplinas">'+(S.courses.length?S.courses.map(c=>'<div class="sch-ch'+(SD.armed==c.id?' armed':'')+'" data-cid="'+c.id+'" style="--c:'+ccol(c)+'" role="button" tabindex="0" aria-pressed="'+(SD.armed==c.id)+'"><i></i><span><b>'+esc(c.n)+'</b><small>'+(c.sl.length?c.sl.length+' aula(s) na semana':'sem horário')+'</small></span></div>').join(''):'<p class="mut">Nenhuma disciplina. Adicione na aba Aulas.</p>')+'</aside>'+
 '<div class="sch-wk"><div class="sch-hd"><span></span>'+[1,2,3,4,5,6].map(d=>'<span>'+DIAS[d]+'</span>').join('')+'</div><div class="sch-sc" id="schsc"><div class="sch-g" style="--hh:'+hh+'px;height:'+(SCH.h1-SCH.h0)*hh+'px"><div class="sch-t">'+hrs.map(h=>'<span style="top:'+(h-SCH.h0)*hh+'px">'+String(h).padStart(2,'0')+'h</span>').join('')+'</div>'+
 [1,2,3,4,5,6].map(d=>'<div class="sch-day" data-day="'+d+'" aria-label="'+DIAS[d]+'">'+schBlocks(d)+'</div>').join('')+'</div></div></div></div>'+
 '<div class="sch-ed" id="sched" hidden></div><footer class="sch-f"><span class="mut" id="schmsg" role="status">'+(SD.armed?'Agora toque no horário desejado na grade.':'')+'</span><button class="b g" value="ok">Concluir</button></footer></form>'}
function schPaint(keep){const d=$('#schd');if(!d)return;const sc=$('#schsc'),top=sc?sc.scrollTop:null;d.innerHTML=schHTML();const n=$('#schsc');if(n)n.scrollTop=top!==null&&keep?top:(1*schHH());schBind()}
function openSched(){const d=$('#schd');SD={armed:null,drag:null,edit:null};schPaint(false);d.onclose=()=>{save();render()};d.showModal()}
function horarios(){openSched()}
function slotAt(day,y,dur,off){const hh=schHH();let m=SCH.h0*60+Math.round(((y-(off||0))/hh*60)/SCH.snap)*SCH.snap;m=Math.max(SCH.h0*60,Math.min(SCH.h1*60-dur,m));return{d:+day,s:hm(m),e:hm(m+dur)}}
function schPlace(cid,day,y){const c=S.courses.find(x=>x.id==cid);if(!c)return;const sl=slotAt(day,y,SCH.dur,schHH()*.5);c.sl.push(sl);save();SD.armed=null;schPaint(true);const m=$('#schmsg');if(m)m.textContent=c.n+': '+DIAS[sl.d]+' '+sl.s+'–'+sl.e+'. Use o lápis para ajustar.'}
function schEdit(key){const[cid,i]=key.split(':'),c=S.courses.find(x=>x.id==cid),s=c&&c.sl[+i];if(!s)return;const e=$('#sched');
 e.innerHTML='<div class="sch-ec"><b>'+esc(c.n)+'</b><div class="sch-eg"><label>Dia<select id="se-d">'+[1,2,3,4,5,6].map(d=>'<option value="'+d+'"'+(s.d==d?' selected':'')+'>'+DIAS[d]+'</option>').join('')+'</select></label><label>Início<input id="se-s" type="time" step="900" value="'+s.s+'"></label><label>Fim<input id="se-e" type="time" step="900" value="'+s.e+'"></label></div><p class="bad" id="se-m"></p><div class="sub"><button type="button" class="b g" id="se-ok">Salvar</button><button type="button" class="b o" id="se-x">Cancelar</button><button type="button" class="b o bad" id="se-del">Remover aula</button></div></div>';
 e.hidden=false;$('#se-s').focus();
 $('#se-x').onclick=()=>{e.hidden=true};
 $('#se-del').onclick=()=>{c.sl.splice(+i,1);save();schPaint(true)};
 $('#se-ok').onclick=()=>{const a=$('#se-s').value,b=$('#se-e').value;if(!a||!b||mm(b)<=mm(a)){$('#se-m').textContent='O fim precisa ser depois do início.';return}if(mm(a)<SCH.h0*60||mm(b)>SCH.h1*60){$('#se-m').textContent='Use horários entre 07:00 e 23:00.';return}c.sl[+i]={d:+$('#se-d').value,s:a,e:b};save();schPaint(true)}}
function schBind(){const d=$('#schd');
 d.querySelectorAll('[data-pen]').forEach(b=>b.onclick=e=>{e.stopPropagation();schEdit(b.dataset.pen)});
 d.querySelectorAll('[data-cid]').forEach(ch=>{ch.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();SD.armed=SD.armed==ch.dataset.cid?null:ch.dataset.cid;schPaint(true)}}});
 d.querySelectorAll('.sch-day').forEach(col=>col.addEventListener('click',e=>{if(SD.justDragged||!SD.armed||e.target.closest('.sch-blk'))return;const r=col.getBoundingClientRect();schPlace(SD.armed,col.dataset.day,e.clientY-r.top+schHH()*.5)}));
 d.querySelectorAll('[data-cid],[data-blk]').forEach(el=>el.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('[data-pen]'))return;
  const blk=el.dataset.blk,r=el.getBoundingClientRect();SD.drag={el,cid:el.dataset.cid||blk.split(':')[0],blk,sx:e.clientX,sy:e.clientY,on:false,off:blk?e.clientY-r.top:schHH()*.5,touch:e.pointerType!='mouse',w:r.width};}))}
function schMove(e){const g=SD.drag;if(!g)return;const dx=e.clientX-g.sx,dy=e.clientY-g.sy;
 if(!g.on){if(Math.hypot(dx,dy)<6)return;if(g.touch&&!g.blk&&Math.abs(dx)>Math.abs(dy)){SD.drag=null;return}
  g.on=true;const c=S.courses.find(x=>x.id==g.cid);g.ghost=document.createElement('div');g.ghost.className='sch-ghost';g.ghost.style.setProperty('--c',ccol(c));g.ghost.innerHTML='<b>'+esc(c.n)+'</b><small>arraste para a grade</small>';$('#schd').appendChild(g.ghost);if(g.blk)g.el.classList.add('sch-src');document.body.classList.add('dnd')}
 e.preventDefault();g.ghost.style.left=(e.clientX-60)+'px';g.ghost.style.top=(e.clientY-g.off)+'px';
 const sc=$('#schsc');if(sc){const r=sc.getBoundingClientRect();if(e.clientY<r.top+30)sc.scrollTop-=10;else if(e.clientY>r.bottom-30)sc.scrollTop+=10}
 g.ghost.style.display='none';const under=document.elementFromPoint(e.clientX,e.clientY);g.ghost.style.display='';const col=under&&under.closest('.sch-day');
 document.querySelectorAll('.sch-prev').forEach(p=>p.remove());g.col=col;
 if(col){const c=S.courses.find(x=>x.id==g.cid),dur=g.blk?(()=>{const s=c.sl[+g.blk.split(':')[1]];return mm(s.e)-mm(s.s)})():SCH.dur,rr=col.getBoundingClientRect(),sl=slotAt(col.dataset.day,e.clientY-rr.top,dur,g.off);g.sl=sl;
  const p=document.createElement('div');p.className='sch-prev';p.style.cssText='--c:'+ccol(c)+';top:'+((mm(sl.s)-SCH.h0*60)/60*schHH())+'px;height:'+(dur/60*schHH()-2)+'px';p.textContent=DIAS[sl.d]+' '+sl.s+'–'+sl.e;col.appendChild(p)}}
function schUp(){const g=SD.drag;SD.drag=null;if(!g)return;document.body.classList.remove('dnd');
 if(!g.on){if(!g.blk){SD.armed=SD.armed==g.cid?null:g.cid;schPaint(true)}return}
 SD.justDragged=true;setTimeout(()=>SD.justDragged=false,60);
 if(g.ghost)g.ghost.remove();
 if(g.col&&g.sl){const c=S.courses.find(x=>x.id==g.cid);if(g.blk)c.sl[+g.blk.split(':')[1]]=g.sl;else c.sl.push(g.sl);save();SD.armed=null;schPaint(true);const m=$('#schmsg');if(m)m.textContent=c.n+': '+DIAS[g.sl.d]+' '+g.sl.s+'–'+g.sl.e+(g.blk?' (movida).':'. Use o lápis para ajustar.')}
 else schPaint(true)}
document.addEventListener('pointermove',e=>{if(SD.drag)schMove(e)},{passive:false});
document.addEventListener('pointerup',schUp);document.addEventListener('pointercancel',()=>{if(SD.drag&&SD.drag.ghost)SD.drag.ghost.remove();SD.drag=null;document.body.classList.remove('dnd');document.querySelectorAll('.sch-prev').forEach(p=>p.remove())});
function bindSched(){if(S.tab!='aulas')return;q('#hor,#hor2',b=>b.onclick=openSched)}
