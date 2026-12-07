# EQ Planner (alfa)

Planejador acadêmico para estudantes de Engenharia Química da Escola de Química da UFRJ: mapa de aulas, plano de estudos interativo, notas, presença, agenda, anotações, empresas e vagas, professores, estrutura da EQ e fórum local.

Projeto educacional de estudantes, sem vínculo oficial com a UFRJ. Docentes conforme eq.ufrj.br/docentes. Os dados do usuário ficam salvos apenas no navegador (localStorage).

## Novidades (visual, menu, plano, agenda e IA)
- **Início** com o cientista 3D original, raios e elementos de Engenharia Química animados; botão "Vamos começar" abre o Claudinei.
- **Menu lateral** recolhível; fontes Montserrat e Poppins.
- **Plano de estudos** em tela cheia: quadros Pendentes/Cursando/Concluídas (arraste), diagrama com zoom e painel de detalhes à direita.
- **Google Agenda**: botão nas abas Aulas e Agenda. Exportação `.ics` funciona sempre; a conexão direta exige um ID de cliente OAuth em `gcal.js` (`GCAL.clientId`) com a origem `https://guerreiroj10.github.io` autorizada.
- **IA local** (aba Claudinei → Ajustes): modo básico (busca na base), Llama no navegador via WebLLM (WebGPU) ou Llama via Ollama (`OLLAMA_ORIGINS`).

## Novidades (cientista, chat flutuante, novas abas)
- **Início** com o cientista criado pelo autor do projeto (`cientista-1200.webp` / `cientista-720.webp`, 1:1 com fundo transparente): flutua, inclina com o cursor, olhos seguem o ponteiro, raios saem das pontas do cabelo e os tubos borbulham.
- **Claudinei flutuante** no canto inferior direito de todas as abas.
- **Intercâmbio**: guia escrito por alunos, layout largo e painel com universidades parceiras por país (toque no globo). Fonte dos acordos: listas da SGRI-UFRJ (mar/2024).
- **Estrutura**: organograma clicável (Regimento da EQ + páginas oficiais) com membros de cada bloco; **Professores** com perfil individual, funções na EQ e campos de atuação editáveis/importáveis.
- **Normas e regimento** (`docs/regimento-eq-2020.pdf`), **Seção Secreta** e **Iniciativas UFRJ**.
- **Plano de estudos**: barra de créditos do período atual e botão de reciclar status.
- **Notas** seguem o art. 54 do Regimento (aprovação direta com média 7,0; exame final entre 3,0 e 7,0).

## Conta e sincronização (Supabase)
1. Crie um projeto em supabase.com e rode `supabase/schema.sql` no SQL Editor.
2. Em Authentication → URL Configuration, use `https://guerreiroj10.github.io/eq-planner/` como Site URL e Redirect URL.
3. Copie Project URL e anon key (Project Settings → API) para `SB.url` e `SB.key` em `cloud.js`. Para testar antes, use o botão Entrar → "Configurar Supabase".
4. Opcional: `SB.google=true` após ativar o provedor Google; `SB.domains=['ufrj.br']` para aceitar só e-mails da UFRJ.
Sem configuração, o app funciona em modo convidado (dados só no navegador).

## Licença
Todos os direitos reservados. O código é público para consulta e colaboração, mas não pode ser copiado, modificado ou reutilizado sem autorização. Veja [LICENSE](LICENSE); componentes de terceiros (PDF.js, supabase-js, fontes) mantêm suas próprias licenças.
