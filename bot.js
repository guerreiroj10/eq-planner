/* Claudinei: chat com base de conhecimento; IA na nuvem (Groq, via função do Supabase) ou IA local opcional (WebLLM ou Ollama) */
const BOT={pending:'',msgs:[],busy:false,eng:null,loading:'',prog:0};
S.ai=S.ai||{mode:'cloud',url:'http://localhost:11434',model:'llama3.2:1b',wm:'Llama-3.2-1B-Instruct-q4f16_1-MLC'};
if(!S.ai.v2){S.ai.v2=1;if(S.ai.mode=='basic'||S.ai.mode=='webllm')S.ai.mode='cloud'}
const WLM=[['Llama-3.2-1B-Instruct-q4f16_1-MLC','Llama 3.2 1B (~0,7 GB)'],['Llama-3.2-3B-Instruct-q4f16_1-MLC','Llama 3.2 3B (~2 GB)']];
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const STOP=new Set('a o as os de do da dos das e em um uma para por com que como qual quais eu meu minha sobre se ser ha tem'.split(' '));
const toks=t=>norm(t).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>1&&!STOP.has(w));
const KB=[
 {k:'estagio estagiar obrigatorio nao obrigatorio horas resolucao creditos',t:'Estágio',a:'A aba Estágio resume a Resolução 03/2025 da Escola de Química e traz uma calculadora com os seus créditos concluídos (alimentada pelo Plano de estudos). Confira sempre as regras vigentes com a Seção de ensino.',go:'est'},
 {k:'intercambio exterior internacional mobilidade universidade estrangeira bolsa',t:'Intercâmbio',a:'A aba Intercâmbio mostra um globo com destinos e orientações. Para dúvidas formais, procure a coordenação de intercâmbio da Escola de Química.',go:'inter'},
 {k:'professor docente email contato sala departamento',t:'Professores',a:'Na aba Professores você filtra por departamento (DPI, DPO, DEB, DEQ), busca por nome e clica no ícone de e-mail para escrever. Os e-mails e salas ainda estão incompletos: dá para editar e importar uma lista.',go:'prof'},
 {k:'diretoria coordenacao organograma estrutura departamento direcao chefe',t:'Estrutura',a:'A aba Estrutura mostra direção, coordenações e departamentos. Clicar num departamento abre o catálogo de professores já filtrado.',go:'org'},
 {k:'plano estudos grade curricular periodo pre requisito corequisito disciplina arrastar concluida',t:'Plano de estudos',a:'No Plano de estudos, toque numa disciplina para ver o que ela exige e libera (painel à direita). Na esquerda, arraste cartões entre Pendentes, Cursando e Concluídas.',go:'plano'},
 {k:'nota media aprovacao peso prova calcular quanto preciso',t:'Notas',a:'Na aba Notas você cadastra avaliações com peso e a plataforma calcula a média ponderada e quanto falta para a aprovação.',go:'notas'},
 {k:'presenca falta faltas frequencia limite 25',t:'Presença',a:'A aba Presença controla as faltas: o limite é 25% das aulas previstas. Registre as faltas por disciplina.',go:'pres'},
 {k:'agenda trabalho entrega prazo tarefa calendario google',t:'Agenda',a:'Na aba Agenda você cadastra trabalhos com prazo. O botão Conectar ao Google Agenda envia aulas e entregas ao seu calendário, ou exporta um arquivo .ics.',go:'agenda'},
 {k:'aula horario mapa semana grade',t:'Aulas',a:'A aba Aulas mostra o mapa semanal e as disciplinas do semestre. Edite uma disciplina para informar horários, por exemplo "Seg 08:00-10:00, Qua 08:00-10:00".',go:'aulas'},
 {k:'empresa vaga estagio linkedin divulgacao oportunidade',t:'Empresas',a:'A aba Empresas reúne empresas ligadas à Escola de Química e um quadro de vagas com atalho para o LinkedIn.',go:'emp'},
 {k:'forum discussao pergunta comunidade',t:'Fórum',a:'O Fórum funciona como um mural de discussões entre alunos, no estilo Reddit.',go:'forum'},
 {k:'dados privacidade armazenamento localstorage salvo perdi backup',t:'Dados',a:'Seus dados ficam só neste navegador (localStorage); nada é enviado a servidores. Limpar os dados do navegador apaga tudo, então use o .ics para guardar horários.'},
 {k:'regimento norma regra exame final aprovacao media reprovacao frequencia trancamento horario sobreposto conselho coordenadores',t:'Normas e regimento',a:'A aba Normas e regimento resume o Regimento da EQ: média ≥ 7,0 aprova direto; entre 3,0 e 7,0 há exame final (nota final = média entre média e exame, aprova com ≥ 5,0); frequência mínima de 75%. Pedidos como horário sobreposto ou trancamento fora do prazo são julgados pelo Conselho de Coordenadores.',go:'normas'},
 {k:'secreta bunker historia livro referencia bibliografia classico industria',t:'Seção Secreta',a:'A Seção Secreta reúne introdução, arquivo histórico, livros clássicos e conexão com a indústria de disciplinas-chave do curso.',go:'bunker'},
 {k:'iniciativa empresa junior liga equipe competicao legado lieq hands fluxo minerva nautilus reditus',t:'Iniciativas UFRJ',a:'A aba Iniciativas UFRJ lista empresas juniores, ligas e equipes de competição da EQ e da Poli, com links.',go:'inic'},
 {k:'oportunidade oportunidades mural vaga vagas ic iniciacao estagio extensao trainee clt emprego processo seletivo compartilhar',t:'Mural de oportunidades',a:'Na aba Oportunidades (bloco Carreira), a comunidade compartilha vagas de IC, estágio, extensão, trainee, CLT e para recém-formados. Cada post tem o tipo, a empresa, a descrição, o prazo e quem indicou, para você tirar dúvidas. Filtre por tipo, busque por empresa ou cidade e use "Compartilhar oportunidade" para publicar. Só quem tem conta vê e publica; vagas com 3 denúncias saem do ar até a moderação revisar.',go:'opor'},
 {k:'curso cursos quimica industrial alimentos bioprocessos grade noturno integral trocar curso mudar curso',t:'Cursos da EQ no EQ Planner',a:'O EQ Planner tem as grades de Engenharia Química, Química Industrial (integral e noturno, grade 2024 e grade até 2024/2), Engenharia de Alimentos e Engenharia de Bioprocessos. Escolha o curso no primeiro passo do assistente ou no seletor "Curso" do Plano de estudos: a grade vira o molde do plano, das metas de créditos e da previsão de formatura.',go:'plano'},
 {k:'avaliacao avaliar professor professora docente tags recomenda cobra presenca prova',t:'Avaliação de professores',a:'Na aba Professores, cada docente tem avaliações anônimas por tags (didática, avaliação, presença, carga de exercícios, material, comunicação e pontualidade) e a pergunta recomendaria?. Os resultados aparecem a partir de 3 avaliações e podem ser vistos por disciplina. Dá para filtrar a lista por uma característica, como presença optativa. Para avaliar é preciso estar logado; ninguém vê quem avaliou.',go:'prof'},
 {k:'mentoria mentor mentorado calouro veterano par conversa networking mural pedido selo',t:'Mentoria EQ',a:'Na aba Mentoria você se inscreve como calouro (1º ao 4º período) ou veterano (5º em diante). O site forma o par sozinho: calouro com mentor do 5º período em diante, e veterano no período n com mentor do n+1 em diante, dando preferência a áreas em comum. O mentor aceita a proposta e os dois passam a ver o contato um do outro. Dá para marcar conversas (com atalho para o Google Agenda), seguir o roteiro de perguntas da etapa, escrever notas que só o par lê, avaliar cada conversa (mentores ganham selo Bronze, Prata ou Ouro) e postar dúvidas pontuais no mural de pedidos. A Trilha da mentoria dá pontos (conversa realizada 20, mentorado aceito 15, nota, avaliação ou resposta no mural 5), níveis de Recém-chegado a Lenda da EQ e insígnias como Mentor dedicado e Mentorado dedicado (5 conversas realizadas, ou 3 mentorados no caso do mentor).',go:'mentoria'},
 {k:'inscricao simular simulador grade horario turma choque matricula proximo semestre quadro',t:'Simular inscrição',a:'A aba Simular inscrição lista as disciplinas que você já pode cursar no próximo semestre (considerando aprovadas as que você cursa agora), prioriza as que liberam mais disciplinas e sugere grades sem choque de horário dentro do seu limite de créditos. Os horários das turmas são cadastrados pelos alunos (botão Horários em cada disciplina) e podem ser confirmados por outros. Com uma sugestão escolhida, Usar esta grade leva as disciplinas para Cursando e para a aba Aulas com os horários.',go:'insc'},
 {k:'boa importar pdf boletim orientacao academica siga preencher cr monitor coeficiente rendimento',t:'Importar Boletim e BOA',a:'No Plano de estudos, o botão Importar Boletim e BOA lê os PDFs do SIGA. O boletim traz o semestre em que você concluiu cada disciplina, o CR de cada período (monitor de CR na coluna de créditos), reprovações e períodos de intercâmbio. O BOA marca sozinho as obrigatórias concluídas e cursando, a escolha restrita, as optativas, as não explicitadas e a extensão. O PDF é lido no seu navegador e não é enviado; nome, matrícula e notas não são guardados. Antes de aplicar, a plataforma confere os totais com o resumo do BOA.',go:'plano'},
 {k:'creditos categoria optativa eletiva condicionada livre escolha restrita grupo extensao boa nao explicitada',t:'Créditos por categoria',a:'No Plano de estudos, o botão Créditos separa obrigatórias, escolha restrita (grupos 1, 2 e 3), escolha condicionada (optativas), livre escolha e extensão, com os totais do BOA. Lá você adiciona optativas do catálogo, escolhe a atividade de cada grupo de escolha restrita e lança à mão disciplinas cursadas e não explicitadas.',go:'plano'},
 {k:'ia modelo gpt groq nuvem local ollama webllm inteligencia artificial',t:'IA do Claudinei',a:'Com login, respondo com IA na nuvem: um modelo de código aberto (hoje o GPT-OSS 120B) rodando no Groq, usando só os fatos da base do site. Cada aluno tem 40 perguntas com IA por dia. Em Ajustes de IA dá para trocar para o modo básico (busca na base, sem IA) ou para um modelo rodando no seu aparelho (WebLLM no navegador ou Ollama no computador).'}];
function nameHits(t){const q=norm(t);return PL.filter(d=>q.includes(norm(d.c))||(norm(d.n).length>7&&q.includes(norm(d.n))))}
function profHits(t){const w=toks(t);if(!w.length)return[];return allProf().filter(p=>{const n=norm(p.n);return w.filter(x=>x.length>3&&n.includes(x)).length>=1&&/prof|docente|email|contato|sala/.test(norm(t))}).slice(0,3)}
function retrieve(text,n){const w=toks(text);if(!w.length)return[];return KB.map(e=>{const kw=norm(e.k+' '+e.t).split(' ');return{e,s:w.filter(x=>kw.some(k=>k==x||(x.length>4&&k.startsWith(x.slice(0,5)))) ).length}}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,n||3).map(x=>x.e)}
function courseFact(d){const pre=d.pre.map(c=>c+(PM[c]?' ('+PM[c].n+')':'')),dn=PL.filter(x=>x.pre.includes(d.c)).map(x=>x.c+' '+x.n);
 return d.c+' · '+d.n+': '+d.p+'º período, '+d.cr+' créditos. Pré-requisitos: '+(pre.join('; ')||'nenhum')+'. Co-requisitos: '+(d.co.join(', ')||'nenhum')+'. Libera: '+(dn.slice(0,6).join('; ')||'nenhuma disciplina')+'.'}
function context(text){const f=[];nameHits(text).slice(0,3).forEach(d=>f.push(courseFact(d)));profHits(text).forEach(p=>f.push('Professor(a) '+p.n+', '+p.d+(p.e?', e-mail '+p.e:', e-mail não cadastrado')+(p.r?', sala '+p.r:'')));
 retrieve(text,3).forEach(e=>f.push(e.t+': '+e.a));
 const qn=norm(text),qt=toks(text);
 if(typeof DEST!='undefined')DEST.forEach(d=>{if(qn.includes(norm(d.n)))f.push('Parceiras em '+d.n+': '+d.p.map(p=>p.n+' ('+p.m.map(m=>MOD[m]).join(', ')+', via '+p.u+')').join('; ')+'. Fonte: lista de acordos SGRI-UFRJ; confirme vigência nos editais.')});
 if(typeof INIC!='undefined')INIC.forEach(x=>{if(qn.includes(norm(x.n)))f.push(x.n+': '+x.d)});
 if(typeof REG!='undefined'){const sc=REG.flatMap(t=>t[1]).map(a=>({a,s:qt.filter(w=>w.length>3&&norm(a[1]+' '+a[2]).includes(w)).length})).filter(x=>x.s>1).sort((x,y)=>y.s-x.s).slice(0,2);sc.forEach(x=>f.push('Regimento da EQ, art. '+x.a[0]+' ('+x.a[1]+'): '+x.a[2]))}
 if(typeof BUNK!='undefined')nameHits(text).slice(0,1).forEach(d=>{const k=BUNK.find(x=>x.c==d.c||x.x==d.c);if(k)f.push('Sobre '+d.n+': '+k.i+' Na indústria: '+k.n)});
 if(/\b(hoje|aula)/.test(norm(text))){const h=aulasHoje();f.push(h.length?'Aulas de hoje: '+h.map(x=>x.c.n+' '+x.s.s+'-'+x.s.e).join('; '):'Hoje não há aulas cadastradas.')}
 if(/(trabalho|entrega|prazo)/.test(norm(text))){const t=S.tasks.filter(x=>!x.done).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,5);f.push(t.length?'Próximas entregas: '+t.map(x=>x.t+' ('+x.due.split('-').reverse().join('/')+')').join('; '):'Nenhum trabalho pendente.')}
 if(/(credito|progresso|quanto falta|formar|obrigatori|eletiva|optativa|restrita|livre escolha|extensao|condicionada|boa|\bcr\b|coeficiente|rendimento)/.test(norm(text))){const v=catVals();
  f.push('Créditos para se formar em Engenharia Química (versão curricular 2010/2, conforme o BOA): 182 créditos obrigatórios (3165 h), 7 de escolha restrita (grupo 1: 2 cr, EQE040 ou EQW042; grupo 2: 3 cr, EQE043, EQE045, EQO080 ou EQO092; grupo 3: 2 cr, monografia EQWK01 ou projeto final EQWX01), 12 de escolha condicionada (optativas da lista do curso, 180 h) e 8 de livre escolha (120 h), total de 209. Créditos de optativas além de 12 e disciplinas cursadas e não explicitadas no currículo contam como livre escolha. Na versão 2010/2 o BOA não exige horas mínimas de extensão.');
  if(S.crHist){const ks=Object.keys(S.crHist).filter(k=>SEMOK.test(k)).sort(),la=[...ks].reverse().find(k=>S.crHist[k].acum!=null);if(la)f.push('CR do aluno (do boletim importado): acumulado '+S.crHist[la].acum+'; por período: '+ks.map(k=>k+' '+(S.crHist[k].cr==null?(S.crHist[k].tipo||'sem CR'):S.crHist[k].cr)).join(', ')+'.')}
  f.push('No Plano de estudos do aluno: obrigatórias '+v.ob+' de 182, escolha restrita '+v.er+' de 7, escolha condicionada '+v.cond+' de 12, livre escolha '+v.livre+' de 8, extensão '+v.ext+' h; total '+credDone()+' de '+totCr()+'.')}
 return f}
function basicAnswer(text){const c=context(text);if(!c.length)return{t:'Não encontrei isso na minha base. Tente perguntar sobre disciplinas (ex.: "pré-requisito de EQE359"), professores, estágio, intercâmbio, notas ou presença. Para algo oficial, fale com a Seção de ensino.'};
 const go=retrieve(text,1)[0];return{t:c.join('\n\n'),go:go&&go.go}}
const SYS='Você é o Claudinei, assistente da plataforma EQ Planner para alunos da Escola de Química da UFRJ (Engenharia Química, Química Industrial, Engenharia de Alimentos e Engenharia de Bioprocessos). Responda em português do Brasil, de forma curta e clara. Use o PERFIL DO ALUNO e os fatos do CONTEXTO; em perguntas de decisão (como fazer estágio, trancar ou puxar mais disciplinas), analise o perfil, cite as regras que se aplicam, mostre prós e contras e deixe a decisão com o aluno. Se faltar informação, diga o que falta e sugira a coordenação ou a Seção de Ensino. Nunca invente datas, regras ou e-mails.';
/* ---------- motores de IA ---------- */
async function webllmEngine(){
 if(BOT.eng&&BOT.engName==S.ai.wm)return BOT.eng;
 if(!navigator.gpu)throw new Error('Este navegador não tem WebGPU. Use Chrome ou Edge atualizado no computador, ou o modo Ollama.');
 const m=await import('https://esm.run/@mlc-ai/web-llm@0.2.89');
 BOT.loading='Baixando o modelo…';upd();
 BOT.eng=await m.CreateMLCEngine(S.ai.wm,{initProgressCallback:r=>{BOT.prog=r.progress||0;BOT.loading=r.text||'Carregando…';upd()}});BOT.engName=S.ai.wm;BOT.loading='';upd();return BOT.eng}
/* IA na nuvem: função "claudinei" no Supabase, que escolhe um modelo aberto disponível no Groq (hoje o GPT-OSS 120B) */
const cloudOn=()=>typeof CL!='undefined'&&CL.sb&&CL.user;
async function cloudStream(text,ctx,hist,onTok){
 const{data}=await CL.sb.auth.getSession();if(!data.session)throw new Error('entre na sua conta para usar a IA');
 const r=await fetch(SB.url+'/functions/v1/claudinei',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB.key,Authorization:'Bearer '+data.session.access_token},body:JSON.stringify({pergunta:text,contexto:ctx,historico:hist})});
 if(!r.ok){let m='a IA respondeu '+r.status;try{m=(await r.json()).erro||m}catch(e){}const er=new Error(m);er.quota=r.status==429;throw er}
 const rd=r.body.getReader(),dec=new TextDecoder();let buf='';for(;;){const{done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;
  while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!l.startsWith('data:'))continue;const p=l.slice(5).trim();if(p=='[DONE]')return;try{const d=JSON.parse(p).choices[0].delta.content;if(d)onTok(d)}catch(e){}}}}
async function llmStream(text,ctx,onTok){
 if(S.ai.mode=='cloud')return cloudStream(text,ctx,BOT.msgs.filter(m=>!m.err&&m.t).slice(-7,-1).map(m=>({role:m.r=='u'?'user':'assistant',content:m.t})),onTok);
 const msgs=[{role:'system',content:SYS+'\n\nCONTEXTO:\n'+(ctx.join('\n')||'(vazio)')}].concat(BOT.msgs.filter(m=>!m.err&&m.t).slice(-7,-1).map(m=>({role:m.r=='u'?'user':'assistant',content:m.t})),[{role:'user',content:text}]);
 if(S.ai.mode=='webllm'){const e=await webllmEngine(),st=await e.chat.completions.create({messages:msgs,stream:true,temperature:.3,max_tokens:400});for await(const ch of st){const d=ch.choices[0]&&ch.choices[0].delta.content;if(d)onTok(d)}return}
 const r=await fetch(S.ai.url.replace(/\/$/,'')+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:S.ai.model,messages:msgs,stream:true,options:{temperature:.3}})});
 if(!r.ok)throw new Error('O Ollama respondeu '+r.status+'. Confira se o modelo "'+S.ai.model+'" está instalado (ollama pull '+S.ai.model+').');
 const rd=r.body.getReader(),dec=new TextDecoder();let buf='';for(;;){const{done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(l){try{const j=JSON.parse(l);if(j.message&&j.message.content)onTok(j.message.content)}catch(e){}}}}}
async function askBot(text){text=(text||'').trim();if(!text||BOT.busy)return;
 BOT.msgs.push({r:'u',t:text});const m={r:'b',t:''};BOT.msgs.push(m);BOT.busy=true;draw();
 const ctx=context(text);
 try{if(S.ai.mode=='basic'||(S.ai.mode=='cloud'&&!cloudOn())){const a=basicAnswer(text);m.t=a.t;m.go=a.go;if(S.ai.mode=='cloud'&&!BOT.hintLogin){BOT.hintLogin=1;m.t+='\n\n(Entre na sua conta para eu responder com IA, de forma mais completa.)'}}
  else{await llmStream(text,ctx,d=>{m.t+=d;updLast()});if(!m.t.trim())m.t='Sem resposta do modelo.';const g=retrieve(text,1)[0];if(g)m.go=g.go}}
 catch(er){const a=basicAnswer(text);m.t=(m.t?m.t+'\n\n':'')+'('+(S.ai.mode=='cloud'?'IA indisponível: ':'IA local indisponível: ')+er.message+')\n\n'+(m.t?'':a.t);m.go=a.go;m.err=1}
 BOT.busy=false;draw()}
/* ---------- tela do chat ---------- */
const tabName=k=>(TABS.find(t=>t[0]==k)||[])[1];
const bmsg=m=>'<div class="bm '+m.r+'"><div class="bt">'+esc(m.t||'…').replace(/\n/g,'<br>')+'</div>'+(m.go&&tabName(m.go)?'<button class="b o sm" data-go="'+m.go+'">Abrir '+esc(tabName(m.go))+'</button>':'')+'</div>';
function vBot(){const a=S.ai,sug=['Qual o pré-requisito de EQE359?','Quais são minhas aulas hoje?','Como funciona o estágio?','Quantos créditos já concluí?'];
 const st=a.mode=='cloud'?(cloudOn()?'IA na nuvem ativa (GPT-OSS no Groq)':'IA na nuvem (entre na conta para ativar)'):a.mode=='basic'?'Modo básico (busca na base do site)':a.mode=='webllm'?'IA no navegador: '+a.wm.split('-q')[0]:'Ollama: '+a.model;
 return '<h2>Claudinei</h2><p class="mut">Tire dúvidas básicas sobre a plataforma e o curso. <span id="bst">'+esc(st)+'</span></p>'+
 '<div class="chat"><div class="chat-l" id="chl" aria-live="polite">'+(BOT.msgs.length?BOT.msgs.map(bmsg).join(''):'<div class="bm b"><div class="bt">Oi! Sou o Claudinei. Pergunte sobre disciplinas, professores, estágio, notas ou como usar a plataforma.</div></div><div class="chips2 row2">'+sug.map(s=>'<button class="chip2" data-sg="'+esc(s)+'">'+esc(s)+'</button>').join('')+'</div>')+'</div>'+
 '<div class="prog" id="bprog" '+(BOT.loading?'':'hidden')+'><div class="mut" id="bpt">'+esc(BOT.loading)+'</div><div class="bar"><i id="bpb" style="width:'+Math.round(BOT.prog*100)+'%"></i></div></div>'+
 '<form id="bf" class="chat-f"><input id="bi" autocomplete="off" placeholder="Digite sua dúvida" aria-label="Sua dúvida"><button class="b g" '+(BOT.busy?'disabled':'')+'>Enviar</button></form></div>'+
 '<div class="sub"><button class="b o" id="bwz">Refazer apresentação inicial</button><button class="b o" id="bclr">Limpar conversa</button></div>'+
 '<details class="card" id="bset"><summary><b>Ajustes de IA</b></summary><label for="bmd" style="margin-top:10px">Modo</label><select id="bmd"><option value="cloud"'+(a.mode=='cloud'?' selected':'')+'>IA na nuvem (recomendado, precisa de login)</option><option value="basic"'+(a.mode=='basic'?' selected':'')+'>Básico (sem IA, funciona em qualquer aparelho)</option><option value="webllm"'+(a.mode=='webllm'?' selected':'')+'>IA no navegador (WebLLM)</option><option value="ollama"'+(a.mode=='ollama'?' selected':'')+'>IA via Ollama no meu computador</option></select>'+
 '<div id="bw" '+(a.mode=='webllm'?'':'hidden')+'><label for="bwm">Modelo</label><select id="bwm">'+WLM.map(m=>'<option value="'+m[0]+'"'+(a.wm==m[0]?' selected':'')+'>'+m[1]+'</option>').join('')+'</select><p class="mut">Exige WebGPU (Chrome/Edge recentes). O download é feito uma vez e fica em cache; roda 100% no seu aparelho. Em celulares pode ser lento.</p><button class="b o" id="bld">Carregar agora</button></div>'+
 '<div id="bo" '+(a.mode=='ollama'?'':'hidden')+'><label for="bou">Endereço do Ollama</label><input id="bou" value="'+esc(a.url)+'"><label for="bom">Modelo</label><input id="bom" value="'+esc(a.model)+'"><p class="mut">Instale o Ollama, rode <code>ollama pull '+esc(a.model)+'</code> e inicie com <code>OLLAMA_ORIGINS=*</code> (ou o endereço deste site) para permitir o acesso do navegador.</p></div></details>'}
function draw(){if(S.tab=='bot')render();else updLast();paintF()}
function updLast(){['#fl'].forEach(s=>{const f=$(s);if(!f)return;const m=BOT.msgs[BOT.msgs.length-1];if(!m||m.r!='b')return;const e=f.querySelectorAll('.bm'),la=e[e.length-1];if(la){const t=la.querySelector('.bt');if(t)t.innerHTML=esc(m.t||'…').replace(/\n/g,'<br>')}f.scrollTop=f.scrollHeight});const l=$('#chl');if(!l)return;const m=BOT.msgs[BOT.msgs.length-1];if(!m||m.r!='b'){return}const els=l.querySelectorAll('.bm');const last=els[els.length-1];if(last){const t=last.querySelector('.bt');if(t)t.innerHTML=esc(m.t||'…').replace(/\n/g,'<br>')}l.scrollTop=l.scrollHeight}
function upd(){const p=$('#bprog');if(!p)return;p.hidden=!BOT.loading;const t=$('#bpt'),b=$('#bpb');if(t)t.textContent=BOT.loading;if(b)b.style.width=Math.round(BOT.prog*100)+'%'}
function bindBot(){if(S.tab!='bot')return;const l=$('#chl');if(l)l.scrollTop=l.scrollHeight;
 if(BOT.pending){const t=BOT.pending;BOT.pending='';askBot(t);return}
 $('#bf').onsubmit=e=>{e.preventDefault();const i=$('#bi'),v=i.value;i.value='';askBot(v)};
 q('[data-sg]',b=>b.onclick=()=>askBot(b.dataset.sg));
 $('#bwz').onclick=openWizard;$('#bclr').onclick=()=>{BOT.msgs=[];render()};
 const md=$('#bmd');md.onchange=()=>{S.ai.mode=md.value;save();render();$('#bset').open=true};
 const wm=$('#bwm');if(wm)wm.onchange=()=>{S.ai.wm=wm.value;save()};
 const u=$('#bou'),m=$('#bom');if(u)u.onchange=()=>{S.ai.url=u.value.trim()||'http://localhost:11434';save()};if(m)m.onchange=()=>{S.ai.model=m.value.trim()||'llama3.2:1b';save()};
 const ld=$('#bld');if(ld)ld.onclick=async()=>{ld.disabled=true;try{await webllmEngine();BOT.loading='Modelo pronto.';upd()}catch(er){BOT.loading='Erro: '+er.message;upd()}ld.disabled=false}}
/* ---------- assistente inicial ---------- */
function importDis(sel){sel.forEach(c=>{const d=PM[c];if(d&&!S.courses.some(x=>x.c==c))S.courses.push({id:uid(),n:d.n,c:d.c,p:'',r:'',sl:[],prev:d.cr>=4?60:30,dadas:0,falt:0,av:[]})});save()}
function horarios(list){if(!list.length)return;ask('Horários das disciplinas',list.map(c=>({k:c.id,l:c.n+' (ex.: Seg 08:00-10:00, Qua 08:00-10:00)',t:'text',v:slotTxt(c)})),o=>{list.forEach(c=>{c.sl=parseSlots(o[c.id])});save();render()})}
function openWizard(){const d=$('#cld'),W={sem:S.me?S.me.sem:SEMS[0],per:S.me&&S.me.per?S.me.per:1,obj:S.me?S.me.obj:OBJ[0],areas:new Set(S.me?S.me.areas:[]),sel:new Set(),prev:true},steps=['sem','obj','areas','dis'];let i=0;
 const ap=Object.keys(AREAS);
 const cand=()=>PL.filter(x=>x.p==W.per);
 function paint(){const prog='<div class="wz-p"><i style="width:'+((i+1)/steps.length*100)+'%"></i></div>',head='<div class="row" style="justify-content:flex-start;gap:12px"><span class="cav">'+claudAvatar()+'</span><b>Claudinei</b><button class="x" value="x" aria-label="Fechar" style="margin-left:auto">✕</button></div>';let b='';
  if(steps[i]=='sem')b='<p class="wz-q">Oi! Eu sou o Claudinei. Vamos montar seu semestre. <b>Qual semestre e período você está cursando?</b></p><div class="chips2 row2">'+SEMS.map(s=>'<button type="button" class="chip2'+(W.sem==s?' on':'')+'" data-v="sem:'+s+'">'+s+'</button>').join('')+'</div><label for="wp" style="margin-top:12px">Período do curso</label><select id="wp">'+[1,2,3,4,5,6,7,8,9,10].map(n=>'<option'+(W.per==n?' selected':'')+' value="'+n+'">'+n+'º período</option>').join('')+'</select>';
  if(steps[i]=='obj')b='<p class="wz-q"><b>Qual é o seu objetivo acadêmico?</b></p><div class="chips2">'+OBJ.map(s=>'<button type="button" class="chip2'+(W.obj==s?' on':'')+'" data-v="obj:'+s+'">'+s+'</button>').join('')+'</div>';
  if(steps[i]=='areas')b='<p class="wz-q"><b>Quais áreas despertam seu interesse?</b> Escolha quantas quiser.</p><div class="chips2 row2">'+ap.map(s=>'<button type="button" class="chip2'+(W.areas.has(s)?' on':'')+'" data-a="'+esc(s)+'">'+esc(s)+'</button>').join('')+'</div>';
  if(steps[i]=='dis'){const l=cand();if(!W.touched)l.forEach(x=>W.sel.add(x.c));b='<p class="wz-q"><b>Estas são as disciplinas do '+W.per+'º período.</b> Desmarque as que você não vai cursar; elas entram em Aulas.</p><div class="wz-l">'+l.map(x=>'<label class="ck2"><input type="checkbox" data-d="'+x.c+'"'+(W.sel.has(x.c)?' checked':'')+'><span>'+esc(x.c+' · '+x.n)+'</span></label>').join('')+'</div>'+(W.per>1?'<label class="ck2"><input type="checkbox" id="wprev"'+(W.prev?' checked':'')+'><span>Marcar os períodos anteriores como concluídos no Plano de estudos</span></label>':'')}
  d.innerHTML='<form method="dialog" class="wz">'+head+prog+b+'<div class="sub" style="margin-top:14px">'+(i?'<button type="button" class="b o" id="wb">Voltar</button>':'')+'<button type="button" class="b g" id="wn">'+(i==steps.length-1?'Concluir':'Continuar')+'</button></div></form>';
  q('[data-v]',e=>e.onclick=()=>{const[k,v]=e.dataset.v.split(':');W[k]=v;paint()});
  q('[data-a]',e=>e.onclick=()=>{W.areas.has(e.dataset.a)?W.areas.delete(e.dataset.a):W.areas.add(e.dataset.a);paint()});
  q('[data-d]',e=>e.onchange=()=>{W.touched=1;e.checked?W.sel.add(e.dataset.d):W.sel.delete(e.dataset.d)});
  const wp=$('#wp');if(wp)wp.onchange=()=>{W.per=+wp.value;W.touched=0;W.sel=new Set()};
  const wv=$('#wprev');if(wv)wv.onchange=()=>W.prev=wv.checked;
  const wb=$('#wb');if(wb)wb.onclick=()=>{i--;paint()};
  $('#wn').onclick=()=>{if(i<steps.length-1){i++;paint();return}finish()}}
 function finish(){S.me={sem:W.sem,per:+W.per,obj:W.obj,areas:[...W.areas]};
  if(W.prev&&W.per>1)PL.filter(x=>x.p<W.per&&!/^(ER|CDR)/.test(x.c)).forEach(x=>{if(!S.pst[x.c])S.pst[x.c]='done'});
  W.sel.forEach(c=>{if(PM[c]&&S.pst[c]!='done')S.pst[c]='doing'});
  importDis([...W.sel]);save();d.close();go('aulas');setTimeout(()=>horarios(S.courses.filter(c=>!c.sl.length)),250)}
 paint();d.showModal()}

/* ---------- caixa flutuante do Claudinei ---------- */
const FSUG=['Como funciona o exame final?','Quais universidades parceiras na França?','Como faço estágio?'];
function paintF(){const l=$('#fl');if(!l)return;
 l.innerHTML=BOT.msgs.length?BOT.msgs.map(bmsg).join(''):'<div class="bm b"><div class="bt">Oi! Sou o Claudinei. Pergunte sobre disciplinas, regras, estágio ou intercâmbio.</div></div><div class="fsg">'+FSUG.map(s=>'<button class="chip2" data-fsg="'+esc(s)+'">'+esc(s)+'</button>').join('')+'</div>';
 l.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>{fopen(false);go(x.dataset.go)});l.querySelectorAll('[data-fsg]').forEach(x=>x.onclick=()=>askBot(x.dataset.fsg));
 const st=$('#fst');if(st)st.textContent=S.ai.mode=='cloud'?(cloudOn()?'IA na nuvem':'Entre para usar a IA'):S.ai.mode=='basic'?'Modo básico':S.ai.mode=='webllm'?'IA no navegador':'IA via Ollama';
 const fb=$('#ff button');if(fb)fb.disabled=BOT.busy;l.scrollTop=l.scrollHeight}
function fopen(on){const p=$('#fchat'),f=$('#fab');if(!p)return;p.hidden=!on;f.setAttribute('aria-expanded',String(on));document.body.classList.toggle('fc-open',on);if(on){paintF();setTimeout(()=>{const i=$('#fi');if(i&&window.innerWidth>860)i.focus()},50)}}
function initFab(){const f=$('#fab');if(!f||f.dataset.ok)return;f.dataset.ok=1;
 f.innerHTML='<span class="cav">'+claudAvatar()+'</span><span class="fab-l">Claudinei</span>';$('#fchat .cav').innerHTML=claudAvatar();
 f.onclick=()=>fopen($('#fchat').hidden);$('#fx').onclick=()=>fopen(false);$('#fexp').onclick=()=>{fopen(false);go('bot')};
 $('#ff').onsubmit=e=>{e.preventDefault();const i=$('#fi'),v=i.value;i.value='';askBot(v)};
 document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#fchat').hidden)fopen(false)})}
