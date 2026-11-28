/* Home: hero com o cientista (arte do usuário), fundo animado de Engenharia Química e painel */
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function vHome(){
 return '<section class="hero" id="hero"><div class="hero-title" aria-hidden="true"><span>EQ</span><span>PLANNER</span></div>'+
  '<canvas id="stage" aria-hidden="true"></canvas>'+
  '<div class="hero-ui"><h1 class="sr">EQ Planner</h1><p class="hero-sub">Planejamento acadêmico para quem estuda na Escola de Química da UFRJ</p><button class="cta" id="cta">Vamos começar</button></div></section>'+dash()}
function dash(){
 const h=aulasHoje(),pend=S.tasks.filter(t=>!t.done).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,4);
 const risco=S.courses.filter(c=>pres(c).rest<=1&&c.dadas>0),nota=S.courses.filter(c=>{const m=media(c);return m.m!==null&&m.m<7});
 const vg=S.vagas.filter(v=>v.due&&v.st!='Encerrada'&&left(v.due)>=0&&left(v.due)<=7),m=S.me;
 const hoje=cap(new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}));
 const quick=[['plano','Plano de estudos','Pré-requisitos e o que você já cursou'],['est','Guia de estágio','Regras e passo a passo'],['inter','Intercâmbio','Programas e destinos'],['emp','Empresas','Vagas e contatos'],['prof','Professores','Contatos da EQ'],['bot','Claudinei','Tire suas dúvidas']];
 const al=risco.map(c=>'<p class="bad">⚠ '+esc(c.n)+': restam '+Math.max(0,pres(c).rest)+' falta(s) permitida(s).</p>').join('')+nota.map(c=>'<p class="warn">● '+esc(c.n)+': média atual '+fmt(media(c).m)+' (abaixo de 7,0, a média que aprova direto).</p>').join('')+vg.map(v=>'<p class="warn">★ Vaga '+esc(v.e)+' encerra em '+left(v.due)+' dia(s).</p>').join('');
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

/* ---------- cenário principal: cientista (arte do usuário) ---------- */
const SCI={tips:[[.875,.292],[.818,.158],[.301,.042],[.689,.069],[.15,.297],[.734,.136],[.229,.169],[.485,.042],[.409,.055],[.556,.052],[.816,.348],[.309,.145]],
 eyes:[[.4196,.4285],[.6071,.4249]],tubes:[[.21,.62],[.82,.64]],tops:[[.13,.41],[.87,.47]]};
let _sciImg=null;
function sciImg(){if(_sciImg)return _sciImg;const im=new Image();im.decoding='async';im.src=(window.innerWidth<700?'cientista-720.webp':'cientista-1200.webp');return _sciImg=im}
function stage(cv){
 const ctx=cv.getContext&&cv.getContext('2d');if(!ctx)return;
 const reduce=RM(),hero=cv.parentElement,img=sciImg();let W=0,H=0,dpr=1,U=100,cx=0,cy=0,Sz=300,last=0;
 const P={mx:0,my:0,tx:0,ty:0};
 let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const els=BGEL.map(e=>({k:e[0],x:e[1],y:e[2],d:e[3],txt:e[4]||'',sp:.6+rnd()*.9,p:rnd()*6.28,fl:0,S:0,sx:0,sy:0}));
 const bub=Array.from({length:36},()=>({x:rnd(),y:rnd(),r:2+rnd()*5,v:.015+rnd()*.04,p:rnd()*6}));
 const gb=Array.from({length:14},(_,i)=>({s:i%2,f:rnd(),v:.18+rnd()*.25,dx:(rnd()-.5)*.08,r:.006+rnd()*.011,p:rnd()*6}));
 let bolts=[],M=null;
 function size(){const r=hero.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));if(cv.width!=Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  Sz=Math.min(H*(W<700?.7:.8),W*(W<700?1.02:.64));U=Sz/7;cx=W/2;cy=W<700?Math.max(H*.05+Sz/2,H*.66-Sz/2):H*.02+Sz/2}
 hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();P.tx=((e.clientX-r.left)/r.width)*2-1;P.ty=((e.clientY-r.top)/r.height)*2-1});
 hero.addEventListener('pointerleave',()=>{P.tx=0;P.ty=0});
 const at=(u,v)=>M.transformPoint(new DOMPoint((u-.5)*Sz,(v-.5)*Sz));
 function jag(a,b,d){let pts=[a,b];for(let l=0;l<4;l++){const np=[pts[0]];for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1,o=(Math.random()-.5)*d;np.push({x:(p.x+q.x)/2-dy/L*o,y:(p.y+q.y)/2+dx/L*o},q)}pts=np;d*=.5}return pts}
 function draw(t){
  size();const dt=Math.min(.05,(t-last)/1000||0);last=t;
  P.mx+=(P.tx-P.mx)*Math.min(1,dt*5);P.my+=(P.ty-P.my)*Math.min(1,dt*5);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  const base=Math.min(W,H*1.15)*.085,px=P.mx,py=P.my;
  ctx.fillStyle='rgba(190,225,255,.22)';bub.forEach(b=>{b.y-=b.v*dt;if(b.y<-.05){b.y=1.05;b.x=rnd()}const x=b.x*W+Math.sin(t*.001+b.p)*8,y=b.y*H;ctx.beginPath();ctx.arc(x,y,b.r,0,6.2832);ctx.fill()});
  els.forEach(e=>{e.S=base*e.d;e.sx=e.x*W+px*-16*e.d+Math.sin(t*.0006*e.sp+e.p)*7*e.d;e.sy=e.y*H+py*-12*e.d+Math.cos(t*.0005*e.sp+e.p)*6*e.d;e.fl*=.92;drawEl(ctx,e,e.sx,e.sy,e.S,t,e.fl)});
  /* pose: flutua e gira levemente na direção do ponteiro (efeito 3D) */
  const bob=reduce?0:Math.sin(t*.0012)*Sz*.012,yaw=px*.9,rotd=(reduce?0:Math.sin(t*.0008)*.8)+px*1.6;
  M=new DOMMatrix().translate(cx+px*Sz*.015,cy+bob+py*Sz*.008).rotate(rotd).multiply(new DOMMatrix([1-Math.abs(yaw)*.05,yaw*.035,-py*.02,1-Math.abs(py)*.02,0,0]));
  let g=ctx.createRadialGradient(cx,cy,Sz*.08,cx,cy,Sz*.62);g.addColorStop(0,'rgba(90,200,190,.34)');g.addColorStop(1,'rgba(90,170,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(img.complete&&img.naturalWidth){
   ctx.save();ctx.setTransform(new DOMMatrix().scale(dpr).multiply(M));
   ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=Sz*.04;ctx.shadowOffsetY=Sz*.02;
   ctx.drawImage(img,-Sz/2,-Sz/2,Sz,Sz);ctx.restore();
   /* olhos seguem o ponteiro */
   SCI.eyes.forEach(e=>{const c=at(e[0],e[1]),k=Sz,lx=Math.max(-1,Math.min(1,px*1.3)),ly=Math.max(-1,Math.min(1,py*1.2));
    ctx.save();const sg=ctx.createRadialGradient(c.x,c.y,k*.012,c.x,c.y,k*.03);sg.addColorStop(0,'#f6f9f8');sg.addColorStop(.8,'#f1f5f3');sg.addColorStop(1,'rgba(241,245,243,0)');ctx.fillStyle=sg;ctx.beginPath();ctx.arc(c.x,c.y,k*.03,0,6.2832);ctx.fill();
    const ix=c.x+lx*k*.012,iy=c.y+ly*k*.01,ig=ctx.createRadialGradient(ix-k*.006,iy-k*.006,k*.002,ix,iy,k*.021);ig.addColorStop(0,'#4fd3c4');ig.addColorStop(.7,'#1c8f88');ig.addColorStop(1,'#0e4f55');ctx.fillStyle=ig;ctx.beginPath();ctx.arc(ix,iy,k*.021,0,6.2832);ctx.fill();
    ctx.fillStyle='#071318';ctx.beginPath();ctx.arc(ix,iy,k*.0095,0,6.2832);ctx.fill();ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(ix-k*.006,iy-k*.007,k*.0042,0,6.2832);ctx.fill();ctx.restore()});
   /* brilho dos tubos e bolhas verdes */
   ctx.save();ctx.globalCompositeOperation='lighter';
   SCI.tubes.forEach((u,i)=>{const c=at(u[0],u[1]),a=.16+.1*Math.sin(t*.003+i*2),r=Sz*.17,rg=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,r);rg.addColorStop(0,'rgba(90,255,90,'+a+')');rg.addColorStop(1,'rgba(90,255,90,0)');ctx.fillStyle=rg;ctx.beginPath();ctx.arc(c.x,c.y,r,0,6.2832);ctx.fill()});
   gb.forEach(b=>{if(!reduce){b.f+=b.v*dt;if(b.f>1){b.f=0;b.dx=(rnd()-.5)*.08}}const tp=SCI.tops[b.s],c=at(tp[0]+b.dx*b.f+Math.sin(t*.002+b.p)*.008,tp[1]-b.f*.2),r=b.r*Sz*(1-b.f*.3),al=(1-b.f)*.85;
    const bg=ctx.createRadialGradient(c.x-r*.3,c.y-r*.3,r*.1,c.x,c.y,r);bg.addColorStop(0,'rgba(220,255,200,'+al+')');bg.addColorStop(.6,'rgba(90,240,80,'+al*.7+')');bg.addColorStop(1,'rgba(40,200,40,'+al*.2+')');ctx.fillStyle=bg;ctx.beginPath();ctx.arc(c.x,c.y,r,0,6.2832);ctx.fill()});
   ctx.restore()}
  /* raios saindo das pontas do cabelo */
  const tips=SCI.tips.map(p=>at(p[0],p[1])),now=t,live=reduce?8:10;
  bolts=bolts.filter(b=>now-b.born<b.life);
  while(bolts.length<live){const ti=Math.floor(Math.random()*tips.length),tp=tips[ti];
   let tgt=null;if(Math.random()<.4){let bd=1e9;els.forEach(e=>{const d=Math.hypot(e.sx-tp.x,e.sy-tp.y);if(d<U*3.4&&d>U*.5&&d<bd&&Math.random()<.7){bd=d;tgt=e}})}
   const ang=Math.atan2(tp.y-cy,tp.x-cx)+(Math.random()-.5)*1.0,len=U*(.6+Math.random()*1.2);
   bolts.push({ti,born:now-Math.random()*60,life:reduce?9e9:80+Math.random()*130,tgt,ang,len,regen:0,pts:null})}
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';
  bolts.forEach(b=>{const a=tips[b.ti],e=b.tgt,end=e?{x:e.sx,y:e.sy}:{x:a.x+Math.cos(b.ang)*b.len,y:a.y+Math.sin(b.ang)*b.len};
   if(e&&Math.random()<.2)e.fl=1;
   if(!b.pts||(!reduce&&now-b.regen>42)){b.regen=now;b.pts=jag({x:a.x,y:a.y},end,Math.hypot(end.x-a.x,end.y-a.y)*.4)}else{b.pts[0]={x:a.x,y:a.y}}
   const k=reduce?1:1-(now-b.born)/b.life,al=Math.max(0,Math.min(1,k*1.6));
   [[9,'rgba(60,220,200,'+.09*al+')'],[4.2,'rgba(130,240,255,'+.3*al+')'],[1.7,'rgba(255,255,255,'+.95*al+')']].forEach(w=>{ctx.strokeStyle=w[1];ctx.lineWidth=w[0];ctx.beginPath();b.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke()});
   const r=ctx.createRadialGradient(a.x,a.y,0,a.x,a.y,14);r.addColorStop(0,'rgba(255,240,170,'+.9*al+')');r.addColorStop(1,'rgba(255,240,170,0)');ctx.fillStyle=r;ctx.beginPath();ctx.arc(a.x,a.y,14,0,6.2832);ctx.fill()});
  ctx.restore();
 }
 function frame(t){if(!cv.isConnected)return;if(!document.hidden)draw(t);if(!reduce)requestAnimationFrame(frame)}
 if(reduce){const d=()=>draw(16);img.addEventListener('load',d);d();hero.addEventListener('pointermove',d);new ResizeObserver(d).observe(hero)}else requestAnimationFrame(frame);
}
