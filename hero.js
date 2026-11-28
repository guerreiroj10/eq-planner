/* Home: hero com cientista 3D original, fundo animado de Engenharia Química e painel */
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function vHome(){
 return '<section class="hero" id="hero"><div class="hero-title" aria-hidden="true"><span>EQ</span><span>PLANNER</span></div>'+
  '<canvas id="stage" aria-hidden="true"></canvas>'+
  '<div class="hero-ui"><h1 class="sr">EQ Planner</h1><p class="hero-sub">Planejamento acadêmico para quem estuda na Escola de Química da UFRJ</p><button class="cta" id="cta">Vamos começar</button></div></section>'+dash()}
function dash(){
 const h=aulasHoje(),pend=S.tasks.filter(t=>!t.done).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,4);
 const risco=S.courses.filter(c=>pres(c).rest<=1&&c.dadas>0),nota=S.courses.filter(c=>{const m=media(c);return m.m!==null&&m.m<5});
 const vg=S.vagas.filter(v=>v.due&&v.st!='Encerrada'&&left(v.due)>=0&&left(v.due)<=7),m=S.me;
 const hoje=cap(new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}));
 const quick=[['plano','Plano de estudos','Pré-requisitos e o que você já cursou'],['est','Guia de estágio','Regras e passo a passo'],['inter','Intercâmbio','Programas e destinos'],['emp','Empresas','Vagas e contatos'],['prof','Professores','Contatos da EQ'],['bot','Claudinei','Tire suas dúvidas']];
 const al=risco.map(c=>'<p class="bad">⚠ '+esc(c.n)+': restam '+Math.max(0,pres(c).rest)+' falta(s) permitida(s).</p>').join('')+nota.map(c=>'<p class="warn">● '+esc(c.n)+': média atual '+fmt(media(c).m)+'.'+(media(c).need!==null?' Precisa de '+fmt(Math.max(0,media(c).need)/10)+' no restante.':'')+'</p>').join('')+vg.map(v=>'<p class="warn">★ Vaga '+esc(v.e)+' encerra em '+left(v.due)+' dia(s).</p>').join('');
 return '<section class="dash"><div class="dash-in"><div class="row dash-head"><h2>Seu painel</h2><span class="mut">'+esc(hoje)+'</span></div><div class="dgrid">'+
 '<div class="card"><h3>Hoje</h3>'+(h.length?h.map(x=>'<div class="day today" style="margin-top:8px"><b>'+x.s.s+'–'+x.s.e+'</b> '+esc(x.c.n)+'<div class="mut">'+esc(x.c.r||'Sala a definir')+'</div></div>').join(''):'<p class="mut" style="margin:6px 0 0">Sem aulas hoje.</p>')+'</div>'+
 '<div class="card"><h3>Próximas entregas</h3>'+(pend.length?pend.map(t=>{const d=left(t.due);return'<div class="row" style="margin-top:8px"><span>'+esc(t.t)+'<div class="mut">'+esc(cname(t.c))+'</div></span><span class="'+(d<0?'bad':d<=2?'warn':'')+'">'+(d<0?'atrasado':d==0?'hoje':d+' d')+'</span></div>'}).join(''):'<p class="mut" style="margin:6px 0 0">Nenhum trabalho pendente.</p>')+'</div>'+
 '<div class="card"><h3>Alertas</h3>'+(al||'<p class="mut" style="margin:6px 0 0">Tudo em ordem.</p>')+'</div>'+
 '<div class="card claud"><div class="row" style="justify-content:flex-start;gap:12px"><span class="cav">'+claudAvatar()+'</span><div><h3>Claudinei</h3><div class="mut">'+(m?esc('Semestre '+m.sem+(m.per?' · '+m.per+'º período':'')+' · '+m.obj):'Ainda não conheço você.')+'</div></div></div>'+
 '<form id="hq" class="hq"><input id="hqi" placeholder="Pergunte algo, ex.: como faço estágio?" aria-label="Pergunte ao Claudinei"><button class="b g">Perguntar</button></form><div class="sub"><button class="b o" data-wz>'+(m?'Atualizar meu perfil':'Fazer o perfil inicial')+'</button></div></div>'+
 '</div><h2 style="margin-top:22px">Atalhos</h2><div class="qgrid">'+quick.map(q=>'<button class="qt" data-go="'+q[0]+'">'+ico(q[0])+'<b>'+q[1]+'</b><span>'+q[2]+'</span></button>').join('')+'</div></div></section>'}
function claudAvatar(){return '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="cg" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#6f86ff"/><stop offset="1" stop-color="#0213a6"/></radialGradient></defs><circle cx="24" cy="26" r="18" fill="url(#cg)"/><circle cx="17" cy="25" r="3.4" fill="#fff"/><circle cx="31" cy="25" r="3.4" fill="#fff"/><circle cx="17.8" cy="25.4" r="1.6" fill="#0b1240"/><circle cx="31.8" cy="25.4" r="1.6" fill="#0b1240"/><path d="M17 33c2 2.2 12 2.2 14 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M26 2l-5 9h4l-3 8 8-11h-4z" fill="#ffd54a"/></svg>'}
function bindHome(){
 const c=$('#cta');if(c)c.onclick=()=>openWizard();
 q('[data-wz]',b=>b.onclick=()=>openWizard());
 const f=$('#hq');if(f)f.onsubmit=e=>{e.preventDefault();const v=$('#hqi').value.trim();BOT.pending=v||'';go('bot')};
 const st=$('#stage');if(st)stage(st);
}

/* ---------- utilidades gráficas ---------- */
const hx=h=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
const mixc=(a,b,t)=>{const A=hx(a),B=hx(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'};
function ball(ctx,x,y,rx,ry,col){ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);const g=ctx.createRadialGradient(-rx*.35,-rx*.4,rx*.05,0,0,rx*1.05);g.addColorStop(0,mixc(col,'#ffffff',.55));g.addColorStop(.45,col);g.addColorStop(1,mixc(col,'#0a1040',.55));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,rx,0,6.2832);ctx.fill();ctx.restore()}
function limb(ctx,a,b,r0,r1,col,tip){let dx=b.x-a.x,dy=b.y-a.y;const L=Math.hypot(dx,dy)||1;let nx=-dy/L,ny=dx/L;if(-.6*nx-.8*ny<0){nx=-nx;ny=-ny}
 const g=ctx.createLinearGradient(a.x+nx*r0,a.y+ny*r0,a.x-nx*r0,a.y-ny*r0);g.addColorStop(0,mixc(col,'#ffffff',.4));g.addColorStop(.5,col);g.addColorStop(1,mixc(col,'#0a1040',.5));
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(a.x+nx*r0,a.y+ny*r0);ctx.lineTo(b.x+nx*r1,b.y+ny*r1);ctx.lineTo(b.x-nx*r1,b.y-ny*r1);ctx.lineTo(a.x-nx*r0,a.y-ny*r0);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.arc(a.x,a.y,r0,0,6.2832);ctx.fill();if(r1>1){ctx.beginPath();ctx.arc(b.x,b.y,r1,0,6.2832);ctx.fill()}
 if(tip){const t=ctx.createLinearGradient(a.x,a.y,b.x,b.y);t.addColorStop(.35,'rgba(255,226,120,0)');t.addColorStop(1,'rgba(255,226,120,.9)');ctx.fillStyle=t;ctx.beginPath();ctx.moveTo(a.x+nx*r0,a.y+ny*r0);ctx.lineTo(b.x+nx*r1,b.y+ny*r1);ctx.lineTo(b.x-nx*r1,b.y-ny*r1);ctx.lineTo(a.x-nx*r0,a.y-ny*r0);ctx.closePath();ctx.fill()}}
function gearPath(ctx,r,n,inner){ctx.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,rr=i%2?r*.82:r;const a1=a-Math.PI/n*.5,a2=a+Math.PI/n*.5;ctx.lineTo(Math.cos(a1)*rr,Math.sin(a1)*rr);ctx.lineTo(Math.cos(a2)*rr,Math.sin(a2)*rr)}ctx.closePath();if(inner){ctx.moveTo(inner,0);ctx.arc(0,0,inner,0,6.2832,true)}}
function flask(ctx,x,y,s,t,tilt){ctx.save();ctx.translate(x,y);ctx.rotate(tilt||0);ctx.scale(s,s);
 const body=()=>{ctx.beginPath();ctx.moveTo(-.14,-.55);ctx.lineTo(.14,-.55);ctx.lineTo(.14,-.2);ctx.lineTo(.5,.3);ctx.quadraticCurveTo(.58,.43,.44,.43);ctx.lineTo(-.44,.43);ctx.quadraticCurveTo(-.58,.43,-.5,.3);ctx.lineTo(-.14,-.2);ctx.closePath()};
 body();ctx.fillStyle='rgba(190,225,255,.18)';ctx.fill();
 ctx.save();body();ctx.clip();const g=ctx.createLinearGradient(0,-.1,0,.45);g.addColorStop(0,'#ffd36a');g.addColorStop(1,'#ff6a1a');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-.7,.45);ctx.lineTo(-.7,.05);for(let i=0;i<=14;i++){const xx=-.7+i*.1;ctx.lineTo(xx,.05+Math.sin(t*.004+i*.9)*.025)}ctx.lineTo(.7,.45);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<4;i++){const f=((t*.0004+i*.27)%1);ctx.beginPath();ctx.arc(Math.sin(i*2.3)*.22,.4-f*.45,.025+.02*(1-f),0,6.2832);ctx.fill()}ctx.restore();
 body();ctx.strokeStyle='rgba(255,255,255,.92)';ctx.lineWidth=.04;ctx.lineJoin='round';ctx.stroke();
 ctx.beginPath();ctx.moveTo(-.2,-.58);ctx.lineTo(.2,-.58);ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=.03;ctx.beginPath();ctx.moveTo(-.33,.2);ctx.lineTo(-.18,-.05);ctx.stroke();
 ctx.restore()}
function gearSprite(ctx,x,y,r,t,col,w){ctx.save();ctx.translate(x,y);ctx.rotate(t*.0006);ctx.strokeStyle=col;ctx.lineWidth=w||2;gearPath(ctx,r,12,r*.35);ctx.stroke();ctx.restore()}

/* ---------- elementos de fundo ---------- */
const BGEL=[['benzene',.11,.22,1],['gear',.07,.62,1.15],['column',.93,.63,.85],['tile',.23,.83,.8,'Fe|26'],['tile',.77,.86,.8,'C|6'],['atom',.27,.11,.85],['formula',.72,.12,.8,'ΔG < 0'],['valve',.91,.10,.7],['curve',.05,.40,.8],['molecule',.80,.48,.8],['tile',.17,.36,.65,'H|1'],['formula',.33,.27,.7,'C₆H₆'],['formula',.64,.70,.7,'PV = nRT'],['tile',.89,.46,.6,'O|8'],['arrow',.28,.70,.75],['tile',.62,.20,.55,'Na|11'],['formula',.13,.91,.75,'H₂O'],['formula',.50,.93,.65,'k = A·e^(−Ea/RT)'],['gear',.36,.06,.55],['benzene',.60,.90,.6]];
function drawEl(ctx,e,x,y,S,t,fl){
 const a=(.5+.35*e.d)*(1+fl*.8),col=fl>.2?'rgba(255,224,130,'+Math.min(1,a+.3)+')':'rgba(165,205,255,'+a+')';
 ctx.save();ctx.translate(x,y);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=1.5*e.d+fl*2;ctx.lineCap='round';ctx.lineJoin='round';
 if(fl>.05){ctx.shadowColor='#ffd54a';ctx.shadowBlur=22*fl}
 const T=e.k;
 if(T=='benzene'){ctx.rotate(t*.0002*e.sp);ctx.beginPath();for(let i=0;i<6;i++)ctx.lineTo(Math.cos(i*1.0472)*S,Math.sin(i*1.0472)*S);ctx.closePath();ctx.stroke();ctx.beginPath();for(let i=0;i<6;i+=2){const a1=i*1.0472+.2,a2=(i+1)*1.0472-.2;ctx.moveTo(Math.cos(a1)*S*.74+Math.cos(i*1.0472+.52)*S*.0,Math.sin(a1)*S*.74);ctx.lineTo(Math.cos(a2)*S*.74,Math.sin(a2)*S*.74)}ctx.stroke()}
 else if(T=='flask'){flask(ctx,0,0,S*1.5,t,.15*Math.sin(t*.0006+e.p))}
 else if(T=='gear'){ctx.rotate(t*.0004*e.sp);gearPath(ctx,S,12,S*.38);ctx.stroke();ctx.beginPath();ctx.arc(0,0,S*.12,0,6.2832);ctx.stroke()}
 else if(T=='column'){const w=S*.5,h=S*1.7;ctx.beginPath();ctx.roundRect?ctx.roundRect(-w/2,-h/2,w,h,w*.3):ctx.rect(-w/2,-h/2,w,h);ctx.stroke();for(let i=1;i<6;i++){const yy=-h/2+h*i/6;ctx.beginPath();ctx.moveTo(-w/2,yy);ctx.lineTo(w/2,yy);ctx.stroke()}ctx.beginPath();ctx.moveTo(w/2,-h/2+h*.1);ctx.lineTo(w*1.2,-h/2+h*.1);ctx.lineTo(w*1.2,-h*.1);ctx.stroke();ctx.beginPath();ctx.arc(w*1.2,-h*.02,S*.1,0,6.2832);ctx.stroke()}
 else if(T=='tile'){const [sy,nn]=e.txt.split('|'),w=S*.9;ctx.strokeRect(-w/2,-w/2,w,w);ctx.font='700 '+Math.round(S*.46)+'px Montserrat,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(sy,0,S*.06);ctx.font='500 '+Math.round(S*.2)+'px Poppins,sans-serif';ctx.textAlign='left';ctx.fillText(nn,-w/2+4,-w/2+S*.17)}
 else if(T=='atom'){ctx.beginPath();ctx.arc(0,0,S*.1,0,6.2832);ctx.fill();for(let i=0;i<3;i++){ctx.save();ctx.rotate(i*1.0472+t*.0003*e.sp);ctx.beginPath();ctx.ellipse(0,0,S,S*.38,0,0,6.2832);ctx.stroke();const a=t*.002*e.sp+i*2;ctx.beginPath();ctx.arc(Math.cos(a)*S,Math.sin(a)*S*.38,S*.07,0,6.2832);ctx.fill();ctx.restore()}}
 else if(T=='formula'){ctx.font='600 '+Math.round(S*.5)+'px Montserrat,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e.txt,0,0)}
 else if(T=='valve'){ctx.rotate(t*.0003*e.sp);ctx.beginPath();ctx.arc(0,0,S*.7,0,6.2832);ctx.stroke();for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(i*1.2566)*S*.7,Math.sin(i*1.2566)*S*.7);ctx.stroke()}ctx.beginPath();ctx.arc(0,0,S*.12,0,6.2832);ctx.fill()}
 else if(T=='curve'){const w=S*1.7,h=S*1.1;ctx.beginPath();ctx.moveTo(-w/2,-h/2);ctx.lineTo(-w/2,h/2);ctx.lineTo(w/2,h/2);ctx.stroke();ctx.beginPath();for(let i=0;i<=24;i++){const u=i/24;ctx.lineTo(-w/2+u*w,h/2-(Math.exp(3.2*u)-1)/(Math.exp(3.2)-1)*h*.95)}ctx.stroke();const u=(t*.0002*e.sp)%1;ctx.beginPath();ctx.arc(-w/2+u*w,h/2-(Math.exp(3.2*u)-1)/(Math.exp(3.2)-1)*h*.95,S*.07,0,6.2832);ctx.fill()}
 else if(T=='molecule'){const P=[[0,-.3],[-.75,.4],[.75,.4]];ctx.rotate(Math.sin(t*.0004+e.p)*.4);ctx.beginPath();ctx.moveTo(P[1][0]*S,P[1][1]*S);ctx.lineTo(0,P[0][1]*S);ctx.lineTo(P[2][0]*S,P[2][1]*S);ctx.stroke();P.forEach((p,i)=>{ctx.beginPath();ctx.arc(p[0]*S,p[1]*S,S*(i?.2:.3),0,6.2832);ctx.stroke()})}
 else if(T=='arrow'){ctx.font='600 '+Math.round(S*.42)+'px Montserrat,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('A + B',-S*.9,0);ctx.beginPath();ctx.moveTo(-S*.2,0);ctx.lineTo(S*.4,0);ctx.lineTo(S*.28,-S*.1);ctx.moveTo(S*.4,0);ctx.lineTo(S*.28,S*.1);ctx.stroke();ctx.fillText('C',S*.8,0)}
 ctx.restore()}

/* ---------- cenário principal ---------- */
function stage(cv){
 const ctx=cv.getContext&&cv.getContext('2d');if(!ctx)return;
 const reduce=RM(),hero=cv.parentElement;let W=0,H=0,dpr=1,U=100,cx=0,cy=0,run=true,last=0;
 const P={mx:0,my:0,tx:0,ty:0};
 let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const els=BGEL.map((e,i)=>({k:e[0],x:e[1],y:e[2],d:e[3],txt:e[4]||'',sp:.6+rnd()*.9,p:rnd()*6.28,fl:0,S:0,sx:0,sy:0}));
 const bub=Array.from({length:36},()=>({x:rnd(),y:rnd(),r:2+rnd()*5,v:.015+rnd()*.04,p:rnd()*6}));
 /* cabelo: espetos em 3D */
 const sp=[];
 for(let i=0;i<46;i++){const az=rnd()*6.2832;let el=.45+rnd()*1.0;const fz=Math.cos(az);if(fz>.3&&el<1.0)el=1.0+rnd()*.45;
  const d=[Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az)];
  const L=.7+rnd()*.8+(el>1.1?.25:0),j=[(rnd()-.5)*.5,(rnd()-.5)*.3,(rnd()-.5)*.5];
  let td=[d[0]+j[0],d[1]+.75+j[1],d[2]+j[2]];const n=Math.hypot(...td);td=td.map(v=>v/n);
  sp.push({b:d.map(v=>v*.93),t:[d[0]*.93+td[0]*L,d[1]*.93+td[1]*L,d[2]*.93+td[2]*L],r:.17+rnd()*.1,bd:[(rnd()-.5)*.5,.12+rnd()*.2,(rnd()-.5)*.5]})}
 for(let i=0;i<8;i++){const s=i%2?1:-1,el=.1+rnd()*.35,az=s*(1.35+rnd()*.5);const d=[Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az)];
  sp.push({b:d.map(v=>v*.93),t:[d[0]*.93+s*(.55+rnd()*.5),d[1]*.93+.35+rnd()*.5,d[2]*.93+(rnd()-.4)*.4],r:.15+rnd()*.07,bd:[s*.15,.15,0]})}
 let bolts=[],tips=[],blink=0,nextBlink=2500;
 function size(){const r=hero.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));if(cv.width!=Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  U=Math.min(H*.118,W*.165);cx=W/2;cy=H*.41}
 hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();P.tx=((e.clientX-r.left)/r.width)*2-1;P.ty=((e.clientY-r.top)/r.height)*2-1});
 hero.addEventListener('pointerleave',()=>{P.tx=0;P.ty=0});
 const rot=(p,yw,pt)=>{const c=Math.cos(yw),s=Math.sin(yw),x=p[0]*c+p[2]*s,z=-p[0]*s+p[2]*c,c2=Math.cos(pt),s2=Math.sin(pt);return[x,p[1]*c2-z*s2,p[1]*s2+z*c2]};
 function jag(a,b,d){let pts=[a,b];for(let l=0;l<4;l++){const np=[pts[0]];for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1,o=(Math.random()-.5)*d;np.push({x:(p.x+q.x)/2-dy/L*o,y:(p.y+q.y)/2+dx/L*o},q)}pts=np;d*=.5}return pts}
 function draw(t){
  size();const dt=Math.min(.05,(t-last)/1000||0);last=t;
  P.mx+=(P.tx-P.mx)*Math.min(1,dt*5);P.my+=(P.ty-P.my)*Math.min(1,dt*5);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  const base=Math.min(W,H*1.15)*.085;
  /* bolhas */
  ctx.fillStyle='rgba(190,225,255,.22)';bub.forEach(b=>{b.y-=b.v*dt;if(b.y<-.05){b.y=1.05;b.x=rnd()}const x=b.x*W+Math.sin(t*.001+b.p)*8,y=b.y*H;ctx.beginPath();ctx.arc(x,y,b.r,0,6.2832);ctx.fill()});
  /* elementos */
  const px=P.mx,py=P.my;
  els.forEach(e=>{e.S=base*e.d;e.sx=e.x*W+px*-16*e.d+Math.sin(t*.0006*e.sp+e.p)*7*e.d;e.sy=e.y*H+py*-12*e.d+Math.cos(t*.0005*e.sp+e.p)*6*e.d;e.fl*=.92;drawEl(ctx,e,e.sx,e.sy,e.S,t,e.fl)});
  /* halo */
  let g=ctx.createRadialGradient(cx,cy,U*.5,cx,cy,U*4.2);g.addColorStop(0,'rgba(90,170,255,.38)');g.addColorStop(1,'rgba(90,170,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  /* cena 3D */
  const yH=px*.55+Math.sin(t*.0007)*.08,pH=py*.3+Math.sin(t*.0009)*.03,yB=yH*.3,pB=pH*.2,bob=Math.sin(t*.0012)*.035;
  const pr=(p,gr)=>{const r=gr=='h'?rot(p,yH,pH):rot(p,yB,pB),k=7/(7-r[2]);return{x:cx+r[0]*U*k,y:cy-(r[1]+bob)*U*k,z:r[2],k}};
  const items=[];const add=(p,f)=>items.push({z:p.z,f});
  const SK='#f6c9a2',HAIR='#eef2ff',COAT='#f5f8ff';
  tips=[];
  /* cabelo */
  sp.forEach(s=>{const a=pr(s.b,'h'),b=pr(s.t,'h'),m=pr([(s.b[0]+s.t[0])/2+s.bd[0],(s.b[1]+s.t[1])/2+s.bd[1],(s.b[2]+s.t[2])/2+s.bd[2]],'h');tips.push(b);add({z:(a.z+b.z)/2},()=>{limb(ctx,a,m,s.r*U*a.k,s.r*U*m.k*.6,HAIR,false);limb(ctx,m,b,s.r*U*m.k*.6,Math.max(.8,s.r*U*.05),HAIR,true)})});
  /* cabeça e rosto */
  const hd=pr([0,0,0],'h');add(hd,()=>ball(ctx,hd.x,hd.y,U*hd.k,U*hd.k,SK));
  [-1,1].forEach(s=>{const e=pr([s*1.0,0,-.05],'h');add(e,()=>ball(ctx,e.x,e.y,.2*U*e.k,.24*U*e.k,'#e5ad85'));
   const ey=pr([s*.4,.2,.82],'h');const bl=blink;add({z:ey.z+.05},()=>{ball(ctx,ey.x,ey.y,.27*U*ey.k,.27*U*ey.k*(1-bl*.9),'#ffffff');if(bl<.6){const lx=Math.max(-1,Math.min(1,px*1.4+(-yH)*0)),ly=Math.max(-1,Math.min(1,py*1.2));ball(ctx,ey.x+lx*.1*U*ey.k+s*(-.01)*U,ey.y+ly*.09*U*ey.k,.125*U*ey.k,.125*U*ey.k,'#101a55');ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(ey.x+lx*.1*U*ey.k-.04*U*ey.k,ey.y+ly*.09*U*ey.k-.05*U*ey.k,.03*U*ey.k,0,6.2832);ctx.fill()}});
   const b0=pr([s*.72,.62-.0,.72],'h'),b1=pr([s*.16,.5+.0,.93],'h');add({z:b1.z+.06},()=>limb(ctx,b0,b1,.085*U*b0.k,.07*U*b1.k,'#d9def2',false));
   const ch=pr([s*.62,-.28,.7],'h');add({z:ch.z-.01},()=>{ctx.globalAlpha=.55;ball(ctx,ch.x,ch.y,.2*U*ch.k,.2*U*ch.k,'#ff8f86');ctx.globalAlpha=1});
   const m0=pr([s*.04,-.36,.97],'h'),m1=pr([s*.58,-.42,.8],'h'),m2=pr([s*.78,-.28,.62],'h');add({z:m0.z+.08},()=>{limb(ctx,m0,m1,.13*U*m0.k,.09*U*m1.k,HAIR,false);limb(ctx,m1,m2,.09*U*m1.k,.05*U*m2.k,HAIR,false)})});
  const ns=pr([0,-.08,1.0],'h');add({z:ns.z+.04},()=>ball(ctx,ns.x,ns.y,.2*U*ns.k,.2*U*ns.k,'#f0b78f'));
  const mouth=[-.42,-.21,0,.21,.42].map(x=>pr([x,-.6-.1*(1-(x/.42)*(x/.42)),.9-Math.abs(x)*.25],'h'));
  add({z:mouth[2].z+.02},()=>{ctx.strokeStyle='#7a2a3a';ctx.lineWidth=.07*U*mouth[2].k;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(mouth[0].x,mouth[0].y);mouth.slice(1).forEach(m=>ctx.lineTo(m.x,m.y));ctx.stroke();ctx.fillStyle='#fff';const m=pr([0,-.68,.9],'h');ctx.beginPath();ctx.roundRect?ctx.roundRect(m.x-.2*U*m.k,m.y-.02*U*m.k,.4*U*m.k,.1*U*m.k,.04*U*m.k):ctx.rect(m.x-.2*U*m.k,m.y,.4*U*m.k,.1*U*m.k);ctx.fill()});
  /* pescoço, casaco e braços */
  const n0=pr([0,-.8,0],'b'),n1=pr([0,-1.55,.1],'b');add({z:-.5},()=>limb(ctx,n0,n1,.4*U*n0.k,.46*U*n1.k,'#e8b891',false));
  const tc=pr([0,-3.1,-.1],'b');add({z:-.4},()=>ball(ctx,tc.x,tc.y,2.35*U*tc.k,1.75*U*tc.k,COAT));
  [-1,1].forEach(s=>{const sh=pr([s*1.75,-1.95,0],'b'),el=pr([s*2.6,-1.2,.45],'b'),hn=pr([s*2.45,-.2,.95],'b');
   add({z:sh.z},()=>ball(ctx,sh.x,sh.y,.8*U*sh.k,.7*U*sh.k,COAT));
   add({z:(sh.z+el.z)/2+.1},()=>limb(ctx,sh,el,.62*U*sh.k,.5*U*el.k,COAT,false));
   add({z:(el.z+hn.z)/2+.2},()=>limb(ctx,el,hn,.5*U*el.k,.38*U*hn.k,COAT,false));
   add({z:hn.z+.1},()=>ball(ctx,hn.x,hn.y,.34*U*hn.k,.34*U*hn.k,SK));
   add({z:hn.z+.3},()=>{if(s>0)flask(ctx,hn.x+.06*U,hn.y-.62*U*hn.k,U*1.05*hn.k,t,-.12);else{gearSprite(ctx,hn.x,hn.y-.6*U*hn.k,.52*U*hn.k,t,'rgba(255,224,130,.95)',2.2*hn.k);ctx.save();ctx.globalAlpha=.12;ctx.fillStyle='#ffd54a';ctx.translate(hn.x,hn.y-.6*U*hn.k);ctx.rotate(t*.0006);gearPath(ctx,.52*U*hn.k,12,.18*U*hn.k);ctx.fill('evenodd');ctx.restore()}})});
  /* lapelas, camisa, gravata-borboleta */
  const lp=(sgn)=>{const a=pr([sgn*.28,-1.5,.95],'b'),b=pr([sgn*1.05,-1.3,.72],'b'),c=pr([sgn*.15,-2.7,1.2],'b');return[a,b,c]};
  add({z:.8},()=>{const sh=[pr([-.28,-1.5,.95],'b'),pr([.28,-1.5,.95],'b'),pr([0,-2.7,1.15],'b')];ctx.fillStyle='#9fb1e8';ctx.beginPath();ctx.moveTo(sh[0].x,sh[0].y);ctx.lineTo(sh[1].x,sh[1].y);ctx.lineTo(sh[2].x,sh[2].y);ctx.closePath();ctx.fill()});
  [-1,1].forEach(s=>{const L=lp(s);add({z:.9},()=>{ctx.fillStyle=s<0?'#e3e9ff':'#d3dcfa';ctx.beginPath();ctx.moveTo(L[0].x,L[0].y);ctx.lineTo(L[1].x,L[1].y);ctx.lineTo(L[2].x,L[2].y);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(10,20,90,.25)';ctx.lineWidth=1.2;ctx.stroke()})});
  const bw=pr([0,-1.62,1.1],'b');add({z:1.0},()=>{[-1,1].forEach(s=>{ctx.fillStyle=s<0?'#ff6a3d':'#e5502a';ctx.beginPath();ctx.moveTo(bw.x,bw.y);ctx.lineTo(bw.x+s*.38*U*bw.k,bw.y-.2*U*bw.k);ctx.lineTo(bw.x+s*.38*U*bw.k,bw.y+.2*U*bw.k);ctx.closePath();ctx.fill()});ball(ctx,bw.x,bw.y,.11*U*bw.k,.11*U*bw.k,'#ff8a5c')});
  items.sort((a,b)=>a.z-b.z).forEach(i=>i.f());
  /* piscar */
  nextBlink-=dt*1000;if(nextBlink<0){blink=1;nextBlink=2200+Math.random()*3000}blink=Math.max(0,blink-dt*7);
  /* raios nas pontas do cabelo */
  const now=t,live=reduce?9:11;
  bolts=bolts.filter(b=>now-b.born<b.life);
  while(bolts.length<live){const ti=Math.floor(Math.random()*tips.length),tp=tips[ti];if(tp.z<-.3&&Math.random()<.7)continue;
   let tgt=null;if(Math.random()<.4){let bd=1e9;els.forEach(e=>{const d=Math.hypot(e.sx-tp.x,e.sy-tp.y);if(d<U*3.4&&d>U*.6&&d<bd&&Math.random()<.7){bd=d;tgt=e}})}
   const ang=Math.atan2(tp.y-cy,tp.x-cx)+(Math.random()-.5)*1.0,len=U*(.7+Math.random()*1.3);
   bolts.push({ti,born:now-Math.random()*60,life:reduce?9e9:80+Math.random()*130,tgt,ang,len,regen:0,pts:null})}
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';
  bolts.forEach(b=>{const a=tips[b.ti],e=b.tgt,end=e?{x:e.sx,y:e.sy}:{x:a.x+Math.cos(b.ang)*b.len,y:a.y+Math.sin(b.ang)*b.len};
   if(e&&Math.random()<.2)e.fl=1;
   if(!b.pts||(!reduce&&now-b.regen>42)){b.regen=now;b.pts=jag({x:a.x,y:a.y},end,Math.hypot(end.x-a.x,end.y-a.y)*.4)}else{b.pts[0]={x:a.x,y:a.y}}
   const k=reduce?1:1-(now-b.born)/b.life,al=Math.max(0,Math.min(1,k*1.6));
   [[9,'rgba(60,140,255,'+.09*al+')'],[4.2,'rgba(130,200,255,'+.3*al+')'],[1.7,'rgba(255,255,255,'+.95*al+')']].forEach(w=>{ctx.strokeStyle=w[1];ctx.lineWidth=w[0];ctx.beginPath();b.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke()});
   const r=ctx.createRadialGradient(a.x,a.y,0,a.x,a.y,14);r.addColorStop(0,'rgba(255,240,170,'+.9*al+')');r.addColorStop(1,'rgba(255,240,170,0)');ctx.fillStyle=r;ctx.beginPath();ctx.arc(a.x,a.y,14,0,6.2832);ctx.fill()});
  ctx.restore();
 }
 function frame(t){if(!cv.isConnected){run=false;return}if(!document.hidden)draw(t);if(!reduce)requestAnimationFrame(frame)}
 if(reduce){draw(0);draw(16);hero.addEventListener('pointermove',()=>draw(16));new ResizeObserver(()=>draw(16)).observe(hero)}else requestAnimationFrame(frame);
}
