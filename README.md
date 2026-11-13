# Lume ✳

Radar de oportunidades para estudantes: reúne resultados de fontes selecionadas e ajuda a descobrir experiências, programas e caminhos de carreira. Este é um protótipo acadêmico em construção, ainda sem cadastro pessoal nem verificação automática de elegibilidade.

A visão do produto e a pesquisa sobre fontes estão em [docs/produto/visao-e-fontes.md](docs/produto/visao-e-fontes.md), e as fases e os critérios de entrega em [docs/planejamento/plano-desenvolvimento.md](docs/planejamento/plano-desenvolvimento.md). A [proposta anterior do Horizon](docs/arquitetura/horizon-proposta.md) registra o contexto histórico; a arquitetura atual do Lume está descrita abaixo. O [índice de documentação](docs/README.md) reúne os demais materiais.

## Como executar

Pré-requisitos: Docker e Docker Compose. Copie `.env.example` para `.env` e ajuste os valores locais. Execute:

```sh
cp .env.example .env
docker compose up --build
```

Se a instalação usar o executável separado, use `docker-compose` no lugar de `docker compose`.

- App: http://localhost:3000
- Grafana: http://localhost:3001 — usuário `admin`, senha definida em `GRAFANA_PASSWORD`.
- Prometheus: http://localhost:9090

Os serviços são publicados somente em localhost. As credenciais do exemplo são apenas para desenvolvimento; não publique esta configuração. O esquema é inicializado quando o volume do PostgreSQL é criado. O comando `docker compose down` para os contêineres preservando os volumes.

Na seção **Sobre as fontes e atualizações** da interface, escolha **Demonstração** para dados fictícios ou **HackHQ** para consultar a fonte pública. A fonte real depende de rede, formato e disponibilidade de terceiros; status, elegibilidade, bolsas e prazo devem ser conferidos no organizador. A data do evento não é data limite de inscrição. A coleta atual é manual, não agendada. A lista traz até 200 oportunidades.

## Demonstração da fila

1. Inicie o ambiente e acesse o dashboard **Lume — Coletas** no Grafana.
2. Execute `docker compose stop worker`.
3. Na aplicação, selecione **Demonstração** e solicite uma busca. Aguarde até 5 segundos para o Prometheus coletar `waiting`.
4. Execute `docker compose start worker`. A busca é processada e dois registros fictícios aparecem na tela.
5. Solicite novamente a busca de demonstração: os mesmos IDs por fonte atualizam os registros existentes, sem criar novos. Logs: `docker compose logs worker`.

A reentrega e a unicidade são limitadas à identidade fornecida pela mesma fonte; a detecção de duplicatas entre fontes é trabalho futuro. Se a API falhar no último relato do worker, uma execução pode permanecer pendente; a reconciliação está planejada. A gravação da execução e o envio ao Redis ainda não são atômicos; falhas imediatas ao enfileirar são marcadas, mas uma interrupção entre as operações pode deixar pendência. Não declarar entrega garantida.

## Arquitetura e limites

O diagrama representa o ambiente local implementado com Docker Compose:

```mermaid
flowchart LR
  U[Pessoa usuária] --> W[Next.js: interface e API]
  W -->|catálogo e execuções| DB[(PostgreSQL)]
  W -->|solicita coleta| Q[Redis + BullMQ]
  Q -->|entrega tarefa| C[Worker de coleta]
  C -->|consulta| F[HackHQ ou dados de demonstração]
  C -->|envia resultado à API interna| W
  P[Prometheus] -->|consulta métricas| W
  G[Grafana] -->|consulta métricas| P
  W -.->|análise de currículo opcional| O[Ollama configurado fora do Compose]
```

Ao solicitar uma busca, a API registra a execução e a enfileira. O worker consulta a fonte, envia os resultados para a API interna e o catálogo é atualizado no PostgreSQL. A identificação por fonte impede duplicar registros da mesma fonte na repetição da coleta. O worker registra eventos de início, conclusão e erro com o identificador da execução.

Next.js reúne frontend e API do catálogo. Um serviço worker separado consome coletas do Redis/BullMQ e envia resultados para a API interna; PostgreSQL persiste catálogo e execuções. O Prometheus coleta as métricas da API e o Grafana exibe o dashboard provisionado. O Redis usa AOF e volume, sem prometer durabilidade absoluta. Não há autenticação de usuários, agendamento ou verificação automática do site oficial nesta fase. O quiz armazena preferências somente no navegador e filtra por tipo/online de forma limitada. O token interno é apenas uma barreira de desenvolvimento, não um sistema completo de segurança. A auditoria de dependências identificou avisos no Next.js/PostCSS; atualizar e validar a stack antes de qualquer exposição pública.

Compose numa única máquina não fornece alta disponibilidade. A fase 4 deve documentar alternativas com réplicas de aplicação e worker, banco e fila com failover, backups e testes. Precisamos confirmar com o professor se Compose atende à exigência de IaC e se a divisão web + coletor atende à definição de microsserviços da disciplina.

### Para que servem Prometheus e Grafana?

O Prometheus consulta a API web e guarda medições ao longo do tempo: quantidade de tarefas por estado na fila, execuções por estado e total de oportunidades. O Grafana consulta essas medições e as transforma em gráficos. Na demonstração, eles permitem acompanhar uma busca enquanto o worker está parado e observar o processamento depois que ele volta. Eles monitoram o funcionamento do Lume; não fazem a busca de oportunidades nem substituem os logs para investigar erros. Métricas de duração e de itens novos ou repetidos ainda precisam ser implementadas.

## Conhecimento migrado

A pasta [knowledge/](knowledge/) foi copiada do Horizon, mantendo suas fontes e avisos; não é importada automaticamente pelo aplicativo. Inclui informações pessoais e listas históricas: antes de tornar o repositório público, revisar o conteúdo com a equipe. Data de coleta não confirma informações atuais, visto, vaga ou elegibilidade.

## Desenvolvimento

```sh
npm ci
npm test
npm run build
```

O build exige acesso aos pacotes instalados; para o fluxo completo, use o Compose. Não há extração de oportunidades por IA implementada.

### Estrutura do repositório

```text
apps/       aplicações web e worker
docs/       arquitetura, produto, planejamento, pesquisa e materiais arquivados
infra/      Dockerfiles, banco de dados e observabilidade
knowledge/  base histórica migrada do Horizon
```

### Análise opcional de currículo

A interface aceita PDF com texto selecionável ou TXT (até 3 MB). Depois do consentimento, o serviço extrai o texto em memória e o envia ao servidor Ollama configurado por `OLLAMA_BASE_URL` e `OLLAMA_MODEL`; o Lume não salva o arquivo nem o texto no catálogo. É preciso instalar o Ollama e baixar o modelo escolhido. O endereço padrão no Compose acessa o computador hospedeiro; no Linux, o Ollama pode precisar aceitar conexões da rede Docker. Consulte a configuração do Ollama e restrinja o acesso à rede local. Se a URL apontar a outro servidor, o texto será enviado para esse servidor. PDFs digitalizados sem texto não são suportados. A análise depende do modelo instalado e pode cometer erros; não foi validada com modelo real neste ambiente.
Fonte externa usada na prova de conceito: [HackHQ](https://github.com/Hack-HQ/hackhq). O repositório informa licença MIT; disponibilidade e informações das oportunidades devem ser conferidas para uso continuado.
