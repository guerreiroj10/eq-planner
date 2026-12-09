/* Claudinei com contexto do aluno: junto com cada pergunta vai um resumo acadêmico do plano (curso, período, créditos,
   carga semanal, notas, faltas, CR e atividades) e as regras da EQ ligadas ao assunto, para respostas como
   "devo fazer estágio neste período?". Nada de nome, e-mail ou matrícula vai para a IA. */
const IA_REGRAS={
 estagio:['Estágio (Resolução da Congregação da EQ nº 03/2025): estágio obrigatório exige pelo menos 50% dos créditos do curso aprovados (art. 4).',
  'Estágio não obrigatório: pode a partir do 1º período concluído (art. 2); contrato e aditivos de até 6 meses cada (art. 2, §1); renovar exige aprovação em pelo menos 70% dos créditos do período cursado, abaixo disso a CES avalia (art. 2, §2 e §4).',
  'Carga do estágio: 20 a 30 h por semana; estágio + aulas não pode passar de 50 h por semana durante todo o contrato, senão o processo é invalidado (art. 3).',
  'Estágio opcional depois do obrigatório vale até 2 créditos de eletiva (90 h por crédito), com área e supervisor diferentes (art. 15). Formando: protocolar até a penúltima reunião da CES do último semestre (art. 13).'],
 aprov:['Aprovação (Regimento da EQ, art. 54): média ≥ 7,0 aprova; entre 3,0 e 7,0 vai a exame final e a nota final é (média + exame)/2, aprovando com 5,0; abaixo de 3,0 reprova. Frequência mínima de 75% das aulas ministradas (§1º).'],
 prazo:['Duração dos cursos da EQ: mínimo de 8 semestres (Engenharia de Bioprocessos: 10) e máximo de 15 semestres, conforme a grade curricular de cada curso.'],
 inter:['Intercâmbio: o EQ Planner tem a aba Intercâmbio com programas, parceiras e prazos; a equivalência de disciplinas é pedida à coordenação do curso.']};
function iaIntent(t){const n=norm(t),r=[];
 if(/estagi|trainee|emprego|vaga|trabalh(ar|o) (e|na|em)|ic\b|inicia[cç][aã]o/.test(n))r.push('estagio');
 if(/aprova|reprova|media|nota|exame|prova|falta|frequenc|presen/.test(n))r.push('aprov');
 if(/formar|formatura|jubil|prazo maximo|quantos semestres|atras/.test(n))r.push('prazo');
 if(/intercambio|exterior|duplo diploma/.test(n))r.push('inter');
 return r}
function iaPerfil(){const L=[],me=S.me||{};
 L.push('Curso: '+cursoNome()+'.'+(me.sem?' Semestre atual: '+me.sem+'.':'')+(me.ing?' Entrou em '+me.ing+'.':'')+(me.per?' Está no '+me.per+'º período do curso.':''));
 if(me.obj||(me.areas||[]).length)L.push('Objetivo: '+(me.obj||'não informado')+((me.areas||[]).length?'; áreas de interesse: '+me.areas.join(', '):'')+'.');
 try{const v=catVals(),tot=CATS.ob[1]+CATS.er[1]+CATS.cond[1]+CATS.livre[1],feito=v.ob+v.er+v.cond+v.livre,pc=Math.round(feito/tot*100),cur=v.doing.ob+v.doing.er+v.doing.cond+v.doing.livre;
  L.push('Créditos concluídos: '+feito+' de '+tot+' ('+pc+'% do curso): obrigatórias '+v.ob+'/'+CATS.ob[1]+', escolha restrita '+v.er+'/'+CATS.er[1]+', condicionada '+v.cond+'/'+CATS.cond[1]+', livre '+v.livre+'/'+CATS.livre[1]+'. Cursando agora: '+cur+' créditos.'+(pc>=50?' Já tem os 50% de créditos exigidos para o estágio obrigatório.':' Ainda não tem os 50% de créditos exigidos para o estágio obrigatório (faltam '+Math.max(0,Math.ceil(tot/2)-feito)+').'));
  const est=PL.find(x=>/^EQWU/.test(x.c));if(est)L.push('Estágio obrigatório ('+est.c+'): '+({done:'concluído',doing:'cursando'}[stOf(est.c)]||'ainda não feito')+'.')}catch(e){}
 try{const A=(typeof schItems=='function'?schItems():S.courses),min=A.reduce((a,c)=>a+(c.sl||[]).reduce((b,s)=>b+((+s.e.slice(0,2)*60+ +s.e.slice(3))-(+s.s.slice(0,2)*60+ +s.s.slice(3))),0),0),h=Math.round(min/60),
   atv=Object.entries(me.atv||{}).filter(([k,a])=>a&&a.on),ha=atv.reduce((a,[k,x])=>a+(+x.h||0),0);
  L.push('Carga semanal de aulas cadastrada: '+(h?h+' h':'sem horários cadastrados')+'.'+(atv.length?' Atividades: '+atv.map(([k,x])=>({est:'estágio',ic:'IC',ext:'extensão'}[k]||k)+' '+(x.h||'?')+' h/sem').join(', ')+' (total com aulas: '+(h+ha)+' h/sem).':' Sem estágio, IC ou extensão cadastrados.'))}catch(e){}
 try{const C=(typeof curCourses=='function'?curCourses():S.courses)||[];if(C.length)L.push('Disciplinas deste semestre: '+C.map(c=>{const m=media(c),p=pres(c);return c.n+(m.m!=null?' (média '+fmt(m.m)+(m.w<100?' parcial':'')+')':'')+(!p.off&&c.falt?' ['+c.falt+' de '+p.lim+' faltas]':'')}).join('; ')+'.')}catch(e){}
 try{const K=crCalc();if(K.b)L.push('CR acumulado: '+fcr(K.b.acum)+(K.prev!=null?'; previsto ao fim do semestre: '+fcr(K.prev):'')+'.');const H=S.crHist||{},ks=Object.keys(H).filter(k=>SEMOK.test(k)&&H[k].cr!=null).sort().slice(-3);if(ks.length)L.push('CR dos últimos períodos: '+ks.map(k=>k+' '+fcr(H[k].cr)).join(', ')+'.')}catch(e){}
 try{const tr=(S.tasks||[]).filter(t=>!t.done).length;if(tr)L.push('Trabalhos pendentes: '+tr+'.')}catch(e){}
 return 'PERFIL DO ALUNO (dados do EQ Planner): '+L.join(' ')}
const _ctxBase=context;
context=function(text){const f=_ctxBase(text);const r=iaIntent(text).flatMap(k=>IA_REGRAS[k]);return [iaPerfil(),...r,...f].slice(0,18)};
