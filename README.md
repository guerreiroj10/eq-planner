# EQ Planner (alfa)

Planejador acadêmico para estudantes de Engenharia Química da Escola de Química da UFRJ: mapa de aulas, plano de estudos interativo, notas, presença, agenda, anotações, empresas e vagas, professores, estrutura da EQ e fórum local.

Projeto educacional de estudantes, sem vínculo oficial com a UFRJ. Docentes conforme eq.ufrj.br/docentes. Os dados do usuário ficam salvos apenas no navegador (localStorage).

## Novidades (visual, menu, plano, agenda e IA)
- **Início** com o cientista 3D original, raios e elementos de Engenharia Química animados; botão "Vamos começar" abre o Claudinei.
- **Menu lateral** recolhível; fontes Montserrat e Poppins.
- **Plano de estudos** em tela cheia: quadros Pendentes/Cursando/Concluídas (arraste), diagrama com zoom e painel de detalhes à direita.
- **Google Agenda**: botão nas abas Aulas e Agenda. Exportação `.ics` funciona sempre; a conexão direta exige um ID de cliente OAuth em `gcal.js` (`GCAL.clientId`) com a origem `https://guerreiroj10.github.io` autorizada.
- **IA local** (aba Claudinei → Ajustes): modo básico (busca na base), Llama no navegador via WebLLM (WebGPU) ou Llama via Ollama (`OLLAMA_ORIGINS`).
