/* Intercâmbio: países no globo, painel de parceiras e guia escrito por alunos */
const SGRI={eu:'https://internacional.ufrj.br/wp-content/uploads/2024/03/Lista-de-acordos-com-instituicoes-na-Europa.pdf',am:'https://internacional.ufrj.br/wp-content/uploads/2024/03/Lista-de-acordos-com-instituicoes-nas-Americas.pdf',af:'https://internacional.ufrj.br/wp-content/uploads/2024/03/Lista-de-acordos-com-instituicoes-na-Africa.pdf'};
const MOD={dd:'Duplo diploma',int:'Intercâmbio',pes:'Pesquisa',ger:'Protocolo geral',bol:'Bolsa'};
/* u: unidade que firmou o acordo · v: vigência informada na lista da SGRI-UFRJ (mar/2024) */
const DEST=[
 {id:'fr',n:'França',f:'🇫🇷',lat:46.6,lon:2.4,src:'eu',p:[
  {n:'Université de Lorraine – ENSIC',c:'Nancy',m:['dd','int'],u:'EQ',v:'2028-05-26',o:'2 estudantes a cada 12 meses (graduação). Francês e inglês B2.'},
  {n:'Université de Pau et des Pays de l’Adour – ENSGTI',c:'Pau',m:['dd','int'],u:'EQ',v:'2028-03-22',o:'Até 2 estudantes por instituição a cada ano letivo.'},
  {n:'Toulouse INP',c:'Toulouse',m:['dd','int'],u:'EQ',v:'2026-04-15',o:'Permanência de 6 a 30 meses; até 2 novos estudantes por escola a cada ano.'},
  {n:'ParisTech (escolas do grupo)',c:'Paris',m:['dd','int'],u:'Poli + EQ',v:'2028-08-04',o:'Até 10 estudantes a cada 12 meses. Francês B1.'},
  {n:'Groupe des Écoles Centrales',c:'Várias cidades',m:['dd','int'],u:'Poli (DARI)',v:'2028-08-29',o:'Francês B2.'},
  {n:'Institut Mines-Télécom (IMT)',c:'Várias cidades',m:['dd'],u:'Poli (DARI)',v:'',o:'O acordo da Poli constava com vigência até 05/2024; confirme o edital vigente na DARI.'},
  {n:'Groupe des INSA',c:'Várias cidades',m:['int'],u:'Poli (DARI)',v:'2028-12-21',o:'Até 7 estudantes a cada 2 semestres.'},
  {n:'Université du Mans – ENSIM',c:'Le Mans',m:['dd'],u:'Poli (DARI)',v:'2028-08-07',o:'2 estudantes por ano. Francês B1.'},
  {n:'Institut Polytechnique de Paris',c:'Palaiseau',m:['dd'],u:'Editais DARI',v:'',o:'Citado no guia dos alunos; confira a oferta nos editais da DARI.'}],
  x:'Os editais da EQ ligados ao projeto CAPES/BRAFITEC oferecem intercâmbio simples (2 semestres) e duplo diploma (até 4 semestres) com parceiras francesas.'},
 {id:'de',n:'Alemanha',f:'🇩🇪',lat:51.2,lon:10.4,src:'eu',p:[
  {n:'Karlsruhe Institute of Technology (KIT)',c:'Karlsruhe',m:['pes'],u:'EQ',v:'2025-04-18',o:'Cooperação em pesquisa.'},
  {n:'RWTH Aachen University',c:'Aachen',m:['int'],u:'UFRJ',v:'2028-08-01',o:'Até 5 estudantes a cada 12 meses.'},
  {n:'Technische Universität Darmstadt',c:'Darmstadt',m:['int'],u:'UFRJ',v:'2026-09-21',o:'5 estudantes por ano.'},
  {n:'Technische Universität München (TUM)',c:'Munique',m:['int'],u:'UFRJ',v:'2027-12-08',o:'Máximo de 12 meses.'}]},
 {id:'pt',n:'Portugal',f:'🇵🇹',lat:39.6,lon:-8,src:'eu',p:[
  {n:'Instituto Superior Técnico (IST)',c:'Lisboa',m:['int'],u:'Poli',v:'2025-11-03',o:'Mobilidade de 10 estudantes por até 24 meses.'}]},
 {id:'es',n:'Espanha',f:'🇪🇸',lat:40.3,lon:-3.7,src:'eu',p:[
  {n:'Universitat Politècnica de València (UPV)',c:'Valência',m:['int'],u:'UFRJ',v:'2027-06-30',o:'Acordo Erasmus para estudantes.'},
  {n:'Universidad Politécnica de Madrid (UPM)',c:'Madrid',m:['ger'],u:'UFRJ',v:'2024-10-21',o:'Protocolo de intenções.'}]},
 {id:'nl',n:'Holanda',f:'🇳🇱',lat:52.1,lon:5.3,src:'eu',p:[
  {n:'Delft University of Technology',c:'Delft',m:['ger'],u:'UFRJ',v:'2024-05-14',o:'Protocolo de intenções.'}]},
 {id:'pl',n:'Polônia',f:'🇵🇱',lat:52,lon:19,src:'eu',p:[
  {n:'Silesian University of Technology',c:'Gliwice',m:['int'],u:'UFRJ',v:'2027-12-31',o:'Erasmus+: mobilidade conforme bolsas disponíveis.'}]},
 {id:'ca',n:'Canadá',f:'🇨🇦',lat:53.5,lon:-100,src:'',p:[
  {n:'Emerging Leaders in the Americas (ELAP)',c:'Várias instituições',m:['bol'],u:'Governo do Canadá',v:'',o:'Bolsas de curta duração para estudo ou pesquisa.',l:'https://www.educanada.ca/scholarships-bourses/can/institutions/elap-pfla.aspx?lang%3Deng'},
  {n:'University of Alberta – Research Experience (URARE)',c:'Edmonton',m:['pes'],u:'U. Alberta',v:'',o:'Estágio de pesquisa para estudantes visitantes.',l:'https://www.ualberta.ca/admissions-programs/visiting-student-and-internship-programs/research-internships/ualberta-research-experience/index.html'}]},
 {id:'cl',n:'Chile',f:'🇨🇱',lat:-33.4,lon:-70.6,src:'am',p:[
  {n:'Universidad Autónoma de Chile',c:'Santiago',m:['ger'],u:'EQ',v:'2025-02-04',o:'Protocolo de intenções.'}]},
 {id:'cu',n:'Cuba',f:'🇨🇺',lat:23.1,lon:-82.4,src:'am',p:[
  {n:'Universidad Tecnológica de La Habana (CUJAE)',c:'Havana',m:['ger'],u:'Poli',v:'2027-08-04',o:'Protocolo de intenções.'}]},
 {id:'ao',n:'Angola',f:'🇦🇴',lat:-8.8,lon:13.2,src:'af',p:[
  {n:'Instituto Superior Politécnico de Tecnologias e Ciências (ISPTEC)',c:'Luanda',m:['pes'],u:'EQ',v:'2026-12-21',o:'Cooperação em pesquisa.'}]}];
const fdate=s=>s?s.split('-').reverse().join('/'):'';
const TODAY=()=>new Date().toISOString().slice(0,10);
const vig=v=>!v?'<span class="tag">vigência a confirmar</span>':v<TODAY()?'<span class="tag warn-t">venceu em '+fdate(v)+': confirme renovação</span>':'<span class="tag ok-t">vigente até '+fdate(v)+'</span>';
function glPanel(){const d=DEST.find(x=>x.id==S.dest);
 if(!d)return '<div class="glp-in"><h3>Escolha um país</h3><p class="mut2">Toque num ponto do globo ou num país abaixo para ver as universidades parceiras.</p><div class="glc">'+DEST.map(x=>'<button class="glcb" data-dst="'+x.id+'"><span>'+x.f+' '+esc(x.n)+'</span><b>'+x.p.length+'</b></button>').join('')+'</div></div>';
 return '<div class="glp-in"><div class="row"><h3>'+d.f+' '+esc(d.n)+'</h3><button class="x glx" data-dst="" aria-label="Fechar país">✕</button></div><p class="mut2">'+d.p.length+' parceria(s) listada(s)</p>'+
  d.p.map(p=>'<div class="uni"><b>'+esc(p.n)+'</b><div class="mut2">'+esc(p.c)+' · via '+esc(p.u)+'</div><div class="sub" style="margin:6px 0 4px">'+p.m.map(m=>'<span class="tag m-'+m+'">'+MOD[m]+'</span>').join('')+vig(p.v)+'</div><div class="o">'+esc(p.o)+'</div>'+(p.l?'<a class="lk" target="_blank" rel="noopener" href="'+p.l+'">Ver programa ↗</a>':'')+'</div>').join('')+
  (d.x?'<p class="o" style="margin-top:8px">'+esc(d.x)+'</p>':'')+
  '<p class="mut2" style="margin-top:10px">Fonte: '+(d.src?'<a target="_blank" rel="noopener" href="'+SGRI[d.src]+'">lista de acordos da SGRI-UFRJ (mar/2024)</a>':'sites dos programas')+'. Vagas, idioma e prazos mudam a cada edital.</p></div>'}
function selDest(id){S.dest=id;const d=DEST.find(x=>x.id==id);if(d){const t={lon:d.lon*D2R,lat:Math.min(.9,d.lat*D2R*.8+.1)};if(RM())Object.assign(GS,t);else GS.tgt=t}save();
 const p=$('#glp');if(p){p.innerHTML=glPanel();q('#glp [data-dst]',b=>b.onclick=()=>selDest(b.dataset.dst));q('.gl .chip[data-dst]',b=>b.classList.toggle('on',b.dataset.dst==id));if(window.innerWidth<1000&&id)p.scrollIntoView({behavior:RM()?'auto':'smooth',block:'nearest'})}}
const ICK=k=>'<input type="checkbox" data-ick="'+k+'"'+((S.ick||{})[k]?' checked':'')+'>';
function vInter(){
 const steps=[
  ['Organize seus documentos da graduação','Peça à Seção de ensino ('+mt('secaodeensino@eq.ufrj.br')+') o Boletim Oficial, o Boletim de Orientação Acadêmica (BOA) e o percentual de créditos já cursados.'],
  ['Compare os editais com o seu curso','Veja nos editais da EQ e da DARI quais aceitam o seu curso e a sua faixa de créditos.'],
  ['Converse com ex-intercambistas','Quem já foi tira dúvidas que não estão nos editais e ajuda na escolha da escola.'],
  ['Defina quando quer partir','Com a data em mente, fortaleça o currículo até lá: empresa júnior, iniciação científica, estágio, extensão ou voluntariado e o CR.'],
  ['Vá às palestras de divulgação','Acontecem todo semestre. Ter um grupo com planos parecidos ajuda muito na preparação.'],
  ['Planeje o aproveitamento de créditos','Analise o que poderá ser validado na volta. O <a target="_blank" rel="noopener" href="https://drive.google.com/drive/folders/1Fn6jGNRCYY6azh2Mj-xyDY_6crfxjHmq">banco de equivalências</a> (por país e escola) ajuda nessa tarefa.'],
  ['Fale com a coordenação','O Prof. Ivaldo Itabaiana Jr. é o responsável pelo intercâmbio na EQ: '+mt('ivaldo@eq.ufrj.br')+'.']];
 const docs=['Carteira de vacinação','Carteira de motorista','Certificado de dispensa militar','Título de eleitor','Tradução da certidão de nascimento para o francês (se solicitada)','Cartão internacional (ex.: Wise)'];
 return '<div class="gl gl2"><div class="glw"><div class="glh"><h2>Estude fora do Brasil</h2><p>Duplo diploma, intercâmbio e pesquisa. Toque num país no globo para ver as parceiras.</p><canvas id="globe" role="img" aria-label="Globo girando com os países que têm acordos com a UFRJ"></canvas><div class="chips">'+DEST.map(d=>'<button class="chip'+(S.dest==d.id?' on':'')+'" data-dst="'+d.id+'">'+d.f+' '+esc(d.n)+'</button>').join('')+'</div></div><aside class="glp" id="glp" aria-live="polite">'+glPanel()+'</aside></div></div>'+
 '<section class="ig-hero"><h2>Duplo diploma: por onde começar?</h2><div class="igq">'+['Quer ter uma experiência acadêmica no exterior?','Gostaria de mudar de ambiente?','Quer desenvolver o francês e o inglês?','Trabalhar no exterior te interessa?'].map(x=>'<span>'+x+'</span>').join('')+'</div></section>'+
 '<div class="ig">'+
 '<div class="card ig-w"><h3>Quem cuida do intercâmbio</h3><div class="ig2"><div><b>DARI</b> <span class="tag">Escola Politécnica</span><p>Controla quase todos os processos de intercâmbio dos alunos da EQ.</p>'+LK('https://poli.ufrj.br/intercambio/editais-de-intercambio/','Editais da DARI ↗')+'</div><div><b>Coordenação de Intercâmbio da EQ</b><p>Auxilia os alunos da EQ e coordena alguns processos próprios. Responsável: Prof. Ivaldo Itabaiana Jr., '+mt('ivaldo@eq.ufrj.br')+', <a href="tel:+552139387613">(21) 3938-7613</a>.</p>'+LK('https://eq.ufrj.br/oportunidades-de-intercambio/','Oportunidades na EQ ↗')+'</div></div></div>'+
 '<div class="card"><h3>Modalidades</h3><div class="mods"><div><b>Intercâmbio simples</b><span>6 a 12 meses</span></div><div><b>Intercâmbio de pesquisa</b><span>6 a 12 meses</span></div><div><b>Duplo diploma</b><span>24 meses</span></div></div><p class="mut" style="margin-top:8px">No duplo diploma você recebe o diploma da EQ e o da escola parceira; créditos cursados fora podem ser validados na EQ.</p></div>'+
 '<div class="card"><h3>Cultivando o interesse</h3><p>Separe algumas horas por semana para ler os editais abertos e os anteriores. De cada um, anote:</p><ul class="ckl">'+['Quais escolas cada grupo oferece','CR mínimo exigido','Limite de reprovações','Faixa ou limite de créditos'].map((x,i)=>'<li><label>'+ICK('ci'+i)+'<span>'+x+'</span></label></li>').join('')+'</ul><div class="sub">'+['Groupe des Écoles Centrales','IMT','IP Paris','ParisTech','Outras'].map(x=>'<span class="tag">'+x+'</span>').join('')+'</div></div>'+
 '<div class="card ig-w"><h3>Mapeamento de possibilidades</h3><ol class="tl">'+steps.map((s,i)=>'<li><label class="tl-c">'+ICK('mp'+i)+'<b>'+s[0]+'</b></label><p>'+s[1]+'</p></li>').join('')+'</ol></div>'+
 '<div class="card"><h3>Fase de aplicação: a luta começa</h3><ol class="tl">'+[['Confirme ponto a ponto','Cada exigência do edital e sua data.'],['Cumpra o cronograma','Um prazo perdido pode custar a candidatura inteira. Use o Google Agenda (botão na aba Agenda), o Trello ou um app de tarefas.'],['Fale com os responsáveis','Procure os contatos do edital destinados aos alunos da EQ sempre que precisar, e com antecedência.']].map((s,i)=>'<li><label class="tl-c">'+ICK('ap'+i)+'<b>'+s[0]+'</b></label><p>'+s[1]+'</p></li>').join('')+'</ol><p class="mut">Dica dos alunos: guarde os editais numa pasta e use uma IA para extrair prazos e exigências, sempre conferindo no original.</p></div>'+
 '<div class="card"><h3>Documentação</h3><b>Saindo do país</b><p>Dois caminhos: passaporte europeu ou visto de estudante, organizado pelo '+LK('https://www.bresil.campusfrance.org/campus-france-brasil','Campus France ↗')+'. Avalie o que for mais prático para você.</p><b>Pasta de documentos nacionais</b><ul class="ckl">'+docs.map((x,i)=>'<li><label>'+ICK('dc'+i)+'<span>'+x+'</span></label></li>').join('')+'</ul></div>'+
 '</div><p class="mut">Guia escrito por alunos da EQ (atualizado em 19/11/2026), com acordos da lista da SGRI-UFRJ. Estágio durante o intercâmbio tem regras próprias: veja o <a href="#" data-go="est">Guia de estágio</a>.</p>'}
function bindInter(){if(S.tab!='inter')return;q('#glp [data-dst]',b=>b.onclick=()=>selDest(b.dataset.dst));q('[data-ick]',b=>b.onchange=()=>{S.ick=S.ick||{};S.ick[b.dataset.ick]=b.checked;save()})}
