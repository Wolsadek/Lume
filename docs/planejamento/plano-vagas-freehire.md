# Plano: radar de vagas, histórico e FreeHire

Status: etapas iniciais em desenvolvimento. A coleta FreeHire, o acompanhamento manual, as contas locais, a conversa com Ollama e a busca explícita no FreeHire dentro da área de chat foram implementados. Pesquisa autônoma em outras fontes e automação ainda não estão implementadas. As contas exigem reforço de segurança antes de uso remoto. Complementa a [visão do agente](agente-vagas.md).

## Objetivo e primeira entrega

Construir um radar que encontre vagas de tecnologia, guarde histórico e permita acompanhar empresas e programas recorrentes. A primeira entrega funcional conecta o FreeHire ao Lume, salva uma amostra de vagas reais e permite consultá-las com origem e data de verificação. A inteligência conversacional, perfis individuais e e-mail vêm em etapas posteriores, descritas abaixo.

## Como o fluxo completo deve funcionar

1. A pessoa escolhe objetivos e fontes; o worker executa uma busca sob demanda ou em horários definidos.
2. O adaptador consulta o FreeHire, registra a execução e normaliza os resultados; a mesma arquitetura poderá receber outras fontes.
3. O banco guarda anúncios, empresa, origem, informações de verificação e histórico. A pessoa pode pesquisar a lista completa e acompanhar vagas, empresas e programas.
4. Um componente de IA analisa informações selecionadas junto ao perfil e gera explicações com fontes; o chat permite investigar, refinar e salvar resultados. O conhecimento pessoal não é enviado ao serviço de IA sem configuração adequada e aviso.
5. O usuário avalia resultados, inclusive motivos, que servem como sinais reversíveis nas recomendações do objetivo correspondente. Um resumo semanal mostra novidades e lembretes.

O worker faz tarefas agendadas; a IA é chamada quando houver análise ou conversa. O servidor da Oracle hospeda os serviços, mas a escolha entre IA externa, Codex ou modelo local requer teste de acesso, custos e capacidade. O [AI Job Search](https://github.com/ai-job-search-dev/ai-job-search) serve de referência para pesquisa e avaliação; não é necessário rodar o projeto inteiro para integrar o FreeHire.

## Banco de dados e histórico

Reutilizar o PostgreSQL existente, criando entidades próprias para carreira, sem misturar datas de evento com vagas. Criar migrações versionadas que funcionem também em bancos existentes; `001-init.sql` é executado apenas na criação do volume. Preservar dados do catálogo atual.

- **Empresa:** nome, site e página de carreiras conhecidos, com fontes e data de verificação. Empresas salvas podem existir mesmo sem vagas.
- **Vaga/anúncio:** identificador estável da fonte, título, empresa, link, localização e países aceitos quando informados, modalidade, nível, remuneração e moeda quando disponíveis, requisitos, prazo, situação e datas de descoberta/verificação. Usar a identidade por fonte para repetição idempotente; possíveis duplicatas entre fontes são sugestões, não fusões automáticas por nome parecido.
- **Observações e histórico:** preservar origem, evidência disponível, alterações relevantes e resultados de verificações. Não armazenar conteúdo de terceiros além do necessário e permitido; apresentar link para a fonte original. Vaga não encontrada em uma busca ou indisponibilidade de serviço não comprova encerramento.
- **Programa recorrente e edições:** registrar a identidade de um programa acompanhado, suas edições e as datas/evidências conhecidas de cada uma. Um anúncio anterior pode gerar uma sugestão de acompanhamento; uma pessoa confirma a relação quando não houver evidência suficiente. Uma edição futura não é criada como aberta apenas porque a edição passada abriu no mesmo mês.
- **Acompanhamento e preferências:** quando houver contas, vincular objetivos, buscas privadas, empresas/programas acompanhados, feedback e conversas ao usuário. Compartilhar uma fonte ou busca somente por escolha explícita; a publicação no catálogo compartilhado segue revisão humana.

Para recorrência, calcular uma janela de reconsulta a partir de datas históricas ou configurar um lembrete manual. A tela deve informar “possível período de abertura” e mostrar a evidência; não prometer que o programa ocorrerá novamente. Após reconsulta, registrar a fonte e o que foi confirmado. Retornos ambíguos, erro ou fonte indisponível mantêm estado desconhecido ou última verificação, sem encerrar automaticamente a vaga.

## Integração FreeHire e primeira interface

- Consultar a [API pública documentada do FreeHire](https://freehire.me/docs/api), sem credenciais para os endpoints públicos, verificando os limites e condições atuais. Começar com buscas limitadas de vagas de frontend/full stack, estágio ou júnior, remotas, na Europa e América Latina. Filtros incompletos ou classificações desconhecidas não provam localização ou senioridade.
- Criar adaptador separado no worker e integrar com a fila e o registro de execução atuais. Definir limite de páginas e tempo, tentativas com espera e erros visíveis; não importar todo o catálogo. Guardar identificador da fonte, link de origem, data e dados normalizados disponíveis.
- Criar uma listagem própria de vagas no Lume, com busca/filtros básicos, fonte, última consulta, link e estados desconhecidos. Permitir atualizar sob demanda e observar erros; não afirmar que o coletor verifica o site oficial se apenas consultou o agregador.
- Verificar a qualidade com uma amostra real, medindo vagas relevantes para o perfil, repetidas, não remuneradas, fechadas ou com localização incerta. Testar os links diretamente quando apropriado e permitido; as consultas do FreeHire não cobrem todas as fontes desejadas, como Instagram e JOIN.

## Etapas de implementação

1. **FreeHire e persistência:** migrações de empresas/vagas/execuções, adaptador, coleta sob demanda e listagem real. Incluir testes com respostas controladas e verificação de uma consulta real. Aceite: repetir coleta atualiza a mesma vaga sem duplicar; erros não apagam dados.
2. **Histórico e acompanhamento:** salvar empresas e programas, relacionar edições com confirmação quando necessário, registrar mudanças e configurar datas de reconsulta. Aceite: acompanhar uma empresa sem vagas e lembrar um período provável sem declarar nova edição aberta.
3. **Contas e personalização:** autenticação e isolamento de usuários; objetivos, favoritos e feedback com motivo, reversíveis e particulares. Aceite: avaliação de uma pessoa não altera perfil ou recomendações de outra.
4. **Agente e chat:** escolher e configurar provedor de IA após teste; integrar busca, leitura e avaliação com evidências e limites de gasto. Chat consulta dados autorizados e pode salvar vagas ou empresas conforme pedido. A primeira ordenação pessoal é determinística e explicável a partir de termos, modalidade, nível e feedback; ver `sdlc-recomendacoes.md`. Aceite: explicar por que recomendou e mostrar fonte ou incerteza, inclusive quando a IA estiver indisponível.
5. **Agendamento e e-mail:** executar buscas e reconsultas em segundo plano; adicionar resumo semanal e alertas de prazo configuráveis. A primeira entrega deixa agendamentos desativados por padrão, persiste consentimento e prepara digests idempotentes sem transmitir e-mail; ver `sdlc-agendamento.md`. Registrar falhas e evitar envio duplicado. Aceite: uma execução falha não marca vaga como encerrada; usuário recebe somente seu próprio resumo.
6. **Oracle e piloto:** verificar recursos da máquina, atualizar dependências, configurar acesso protegido, volumes, backups e recuperação, segredos, monitoramento e limites antes de expor a colegas. Aceite: reinício preserva dados e a restauração é testada.

## Testes e decisões pendentes

Testar normalização de campos ausentes, paginação, duplicatas, atualizações, falha e indisponibilidade do FreeHire; migração em banco novo e existente; datas de inscrição distintas de publicação; edição antiga versus previsão; e isolamento entre usuários. Garantir que qualquer explicação por IA preserve incertezas e evidências.

Ainda precisamos escolher a primeira configuração real de busca, frequência de reconsulta e envio, provedor/modelo de IA, autenticação e e-mail, orçamento e condições reais da Oracle. As escolhas serão feitas antes das respectivas etapas, sem bloquear a construção da primeira coleta. A previsão de programa recorrente é apenas lembrete de pesquisa e não confirmação de abertura ou elegibilidade.
