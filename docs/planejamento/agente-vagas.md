# Lume — visão e plano do agente de vagas

Status: **direção acordada em conversa e plano inicial**, ainda sem implementação ou validação técnica. Este documento registra a evolução para vagas de tecnologia; o plano da disciplina e os documentos anteriores permanecem como histórico e podem ter outro escopo.

O [plano do radar e FreeHire](plano-vagas-freehire.md) detalha a primeira integração e a proposta de histórico de vagas e programas recorrentes.

## Objetivo

Criar um radar de vagas de tecnologia, nacionais e internacionais, que ajude cada pessoa a descobrir oportunidades relevantes, conhecer empresas e acompanhar o mercado. Lorenzo será o primeiro usuário, mas colegas também devem poder configurar e usar o produto. Qualidade e utilidade das descobertas importam mais que volume; a lista completa deve continuar disponível.

O primeiro perfil de referência é de uma pessoa que faz estágio de tecnologia na Dell, com atuação full stack mais próxima de frontend e experiência em geração de conteúdo com IA para produtos em marketplaces. Seu interesse é conhecer vagas internacionais, especialmente em empresas menores, e no futuro buscar posição júnior em euro. A expectativa de cidadania europeia no fim de 2027 é uma previsão, não uma confirmação. Remoto europeu a partir do Brasil é interessante; oportunidades para quem mora na Europa também podem servir para planejar o futuro. Esses dados são contexto pessoal, não regras fixas do produto nem comprovação de todas as habilidades associadas.

## Experiência desejada

- **Chat:** conversar com o agente para investigar vagas e empresas, pedir explicações, refinar pesquisas e salvar resultados. Respostas devem apontar fontes e distinguir informação encontrada de hipótese ou desconhecimento. A confirmação é apropriada antes de mudanças amplas ou inesperadas em pesquisas acompanhadas.
- **Radar:** mostrar seleção explicada de vagas e permitir explorar, pesquisar e filtrar o conjunto completo. Guardar link da descoberta e, quando encontrado, link oficial da vaga ou inscrição. Resultados para publicação no catálogo compartilhado passam por revisão humana; achados pessoais podem aparecer ao usuário para avaliação.
- **Perfil e objetivos:** cada pessoa define interesses, nível, tecnologias, região e outras preferências. Deve ser possível manter objetivos separados, como trabalhar do Brasil agora e explorar vagas na Europa para o futuro. Informações pessoais, conversas, avaliações e preferências são individuais.
- **Feedback:** permitir gostar, descartar e informar motivos, inclusive texto livre. Uma vaga descartada sai das recomendações principais, mas continua acessível; o sinal pode reduzir recomendações semelhantes naquele objetivo, sem excluir permanentemente uma categoria. Permitir visualizar e desfazer o feedback; sem fingir que o agente retreinou um modelo.
- **Empresas:** salvar empresas mesmo sem vagas atuais, acompanhar páginas de carreira e avisar quando surgirem oportunidades. Diferenciar nenhuma vaga encontrada de falha de verificação. A seleção inicial pode partir das listas em `knowledge/`, sem monitorar automaticamente todos os registros.
- **Fontes e buscas:** cada pessoa cadastra suas fontes e pesquisas; compartilhá-las com colegas é opcional e explícito. Vagas descobertas podem ser reaproveitadas, mas recomendações e avaliações permanecem individuais. Não compartilhar automaticamente buscas, perfis, conversas ou informações pessoais.
- **E-mail:** enviar um resumo semanal com oportunidades selecionadas e novidades de empresas acompanhadas; prever aviso de prazo próximo quando houver data confiável. Frequência, quantidade e configuração de e-mail ainda precisam ser definidas e testadas.

## Pesquisa e qualidade dos dados

Começar por fontes efetivamente úteis, não pela facilidade técnica de um fornecedor. HackHQ é o adaptador de demonstração existente, mas não define a direção de vagas; Greenhouse é uma tecnologia de publicação, não uma curadoria. Sua continuidade no produto não está decidida.

| Fonte ou referência | Como investigar |
| --- | --- |
| [JOIN](https://join.com/companies) | Testar pesquisas avançadas no buscador com estágio/júnior, frontend, web, React, TypeScript e remoto. A API documentada exige token de empresa; não foi confirmada uma API aberta para busca geral. Avaliar condições para acesso automatizado às páginas. |
| [@otraineevagas](https://www.instagram.com/otraineevagas/) | Avaliar publicações e links de oportunidades como curadoria. Acesso automático, indexação, formato e condições ainda não foram validados. Permitir entrada manual de link, texto ou imagem como alternativa a investigar. |
| PUC Carreiras e Estagiar | Confirmar instituição e endereço usado por Lorenzo, qualidade dos resultados, necessidade de login e opções de acesso antes de integrar. |
| [VanHack](https://vanhack.com/), [BairesDev](https://applicants.bairesdev.com/home), [Nortal](https://nortal.com/) e [Nearsure](https://info.nearsure.com/techs) | Referências compartilhadas para pesquisa; verificar oportunidades atuais, estágio/júnior, local de contratação e acesso. Relatos recebidos não são garantia de vaga, remuneração ou política atual. Nortal e Nearsure são marcas relacionadas conforme a pesquisa já registrada. |
| [Pesquisas e listas em knowledge](../../knowledge/job-search/README.md) | Reusar consultas e listas de empresas como pistas para selecionar fontes; verificar empresas e vagas atuais antes de apresentá-las como fatos. As listas históricas não confirmam contratação do Brasil ou patrocínio de visto. |
| LinkedIn | Usar buscas e referências como pistas; não pressupor API pública de pesquisa geral nem automatizar a conta. A plataforma [restringe scraping e automação](https://www.linkedin.com/help/linkedin/answer/a1340567/automated-activity-on-linkedin?lang=en). |

Para cada oportunidade, tentar identificar cargo, empresa, área, senioridade, local da empresa, países de onde se pode trabalhar, modalidade, remuneração/moeda, requisitos, prazo, fonte e momento da verificação. Guardar evidências acessíveis e representar dados não informados como desconhecidos. Cidadania, permissão de trabalho, local de trabalho e residência fiscal são dimensões distintas; o agente não conclui elegibilidade ou obrigações tributárias por conta própria. Pesquisa indexada pode devolver páginas antigas, duplicadas ou não relacionadas. Uma falha de acesso não apaga registros anteriores nem prova encerramento.

## Arquitetura e alternativas a testar

O Lume já tem Next.js, PostgreSQL, Redis/BullMQ e worker com coleta sob demanda; não possui hoje agendamento, chat de pesquisa, perfis multiusuário nem extração de vagas por IA. A Oracle pode hospedar os serviços 24 horas por dia, com tarefas agendadas e navegador headless iniciado quando necessário. Antes de definir implantação ou modelo local, verificar CPU, arquitetura, memória, armazenamento e condições reais da instância; foi informado que ela tem até 12 GB de RAM.

- **Busca:** testar [SerpApi MCP](https://github.com/serpapi/serpapi-mcp), inclusive Google Jobs, e comparar com busca direta por API quando fizer sentido. Cotas, custo e cobertura dependem do serviço e precisam ser verificados no momento do teste.
- **Leitura:** testar [Playwright](https://playwright.dev/docs/getting-started-mcp) em modo headless para páginas permitidas; avaliar [Crawl4AI](https://github.com/unclecode/crawl4ai) ou [agent-browser](https://github.com/vercel-labs/agent-browser) se acrescentarem valor. Um MCP exige cliente compatível; um worker pode usar bibliotecas ou APIs diretamente.
- **IA:** comparar Codex em execução não interativa, integração de API e modelo local para pesquisa, extração e classificação. Autenticação, limites do plano, custos, compatibilidade e uso por colegas devem ser confirmados; não presumir API gratuita por ter assinatura. [Codex pode executar tarefas não interativas](https://developers.openai.com/blog/codex-as-a-platform), mas sua adequação ao produto precisa de prova de conceito.
- **Orquestração:** não adotar Paperclip por padrão. Reavaliar se a necessidade real de coordenar agentes, tarefas e custos justificar outra camada.
- **Implantação:** manter dados persistentes e isolados por usuário, credenciais protegidas, acesso autenticado, backups, limites de consumo e logs; revisar a segurança do protótipo antes de expor o serviço. Planejar o envio de e-mail e sua configuração sem assumir fornecedor.

## Etapas sugeridas

1. **Validar fontes e buscas:** reunir os links exatos usados por Lorenzo, testar uma amostra das consultas JOIN e do material em `knowledge/`, avaliar curadorias e registrar acesso, qualidade, cobertura, limitações e condições de uso. Não presumir acesso ao Instagram ou a conteúdos atrás de login.
2. **Prova de conceito de pesquisa:** executar poucas buscas reais, coletar links e verificar conteúdo acessível. Medir resultados relevantes, duplicados, vencidos, sem remuneração, com localização incerta e erros de acesso. Comparar busca via serviço e leitura direta/headless; limitar volume e gastos.
3. **Fundação do radar multiusuário:** desenhar e implementar autenticação, perfis e objetivos separados, busca e fontes pessoais com compartilhamento opcional, catálogo de vagas e acompanhamento de empresas. Preservar isolamento de dados e revisão para publicação compartilhada.
4. **Recomendações e feedback:** adicionar explicações com evidências, lista completa, avaliação com motivos e histórico reversível. Testar que um feedback altera apenas as recomendações do usuário e objetivo correspondentes.
5. **Chat e rotina:** integrar pesquisa conversacional, salvar vaga/empresa a partir do chat, coleta periódica, resumo semanal e avisos de prazo. Controlar falhas, duplicatas, consumo e envio de mensagens; não enviar candidaturas ou mensagens em nome dos usuários.
6. **Oracle e uso piloto:** preparar a implantação depois de medir a máquina, validar segurança, persistência, recuperação, observabilidade e e-mail. Convidar colegas para experimentar e avaliar a qualidade antes de ampliar as fontes.

## Pontos em aberto

- Links exatos da Estagiar e da PUC, demais perfis e exemplos reais de vagas consideradas boas.
- Critérios pessoais de remuneração, países, idiomas, tecnologias e tipos de contratação; cada pessoa deve poder escolher os seus.
- Forma de cadastro de colegas, escopo do compartilhamento e procedimento de revisão do catálogo.
- Limites de custo, frequência de pesquisa, volume de e-mails, provedor e escolha de IA após testes.
- Validação de acesso, condições e qualidade para cada fonte; arquitetura ARM ou x86 e recursos reais da Oracle.
- Reconciliar a visão do produto com o escopo, cronograma e critérios do trabalho acadêmico com a equipe.
