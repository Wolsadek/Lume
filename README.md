# Lume ✳

Radar de oportunidades para estudantes: reúne resultados de fontes selecionadas e ajuda a descobrir experiências, programas e caminhos de carreira. Este é um protótipo acadêmico em construção, sem verificação automática de elegibilidade.

A visão do produto e a pesquisa sobre fontes estão em [docs/produto/visao-e-fontes.md](docs/produto/visao-e-fontes.md), e as fases e os critérios de entrega em [docs/planejamento/plano-desenvolvimento.md](docs/planejamento/plano-desenvolvimento.md). A [arquitetura atual](docs/arquitetura/README.md) reúne o diagrama, os componentes, os fluxos e as limitações. O [índice de documentação](docs/README.md) reúne os demais materiais.

Para a entrega acadêmica, consulte também o [RACI do grupo](docs/team/raci.md), o [Terraform para Oracle Cloud](infra/terraform/README.md), as [evidências de demonstração](docs/evidencias/README.md) e o [checklist de aderência ao enunciado](docs/entrega/checklist-academico.md).

## Como executar o projeto completo

### 1. Preparar o ambiente

Instale o Docker e o Docker Compose e inicie o Docker Desktop ou o serviço Docker. No terminal, confira que `docker --version` e `docker compose version` funcionam. Não é necessário instalar Node.js nem PostgreSQL na máquina para rodar pelo Compose.

Clone o repositório privado (é preciso ter acesso e autenticação no GitHub) e entre na pasta:

```sh
git clone https://github.com/Wolsadek/Lume.git
cd Lume
```

Crie o arquivo de configuração local a partir do exemplo:

```sh
cp .env.example .env
```

No Windows PowerShell, use `Copy-Item .env.example .env`. Os valores do exemplo são para desenvolvimento local. `POSTGRES_PASSWORD` configura o banco; `INTERNAL_API_TOKEN`, a comunicação entre a API e o coletor; e `GRAFANA_PASSWORD`, a senha inicial do Grafana. O Ollama é opcional e é explicado abaixo. O `.env` não deve ser enviado ao Git.

### 2. Subir todos os serviços

Na raiz do projeto, execute:

```sh
docker compose up -d --build
docker compose ps
```

O primeiro comando constrói as imagens da aplicação e inicia os serviços em segundo plano. O serviço de migração executa e termina após preparar o banco. O primeiro uso pode demorar para baixar imagens e dependências. O segundo mostra o estado de cada contêiner; PostgreSQL e Redis precisam ficar `healthy`. Se a instalação usar o executável separado, substitua `docker compose` por `docker-compose` nos comandos desta seção.

| Serviço | Função | Como acessar |
| --- | --- | --- |
| `web` | Interface e API do Lume | [localhost:3000](http://localhost:3000) |
| `worker` | Processa as buscas de oportunidades | Executa em segundo plano; veja os logs abaixo. |
| `postgres` | Guarda oportunidades e execuções | Acessível apenas pela rede interna do Compose. |
| `redis` | Mantém a fila de tarefas do BullMQ | Acessível apenas pela rede interna do Compose. |
| `migrate` | Cria a tabela de vagas em bancos novos ou existentes | Executa na inicialização e termina; o estado esperado é saída com código 0. |
| `prometheus` | Coleta as métricas da aplicação | [localhost:9090](http://localhost:9090) |
| `grafana` | Exibe o dashboard **Lume — Coletas** | [localhost:3001](http://localhost:3001); usuário `admin` e senha `GRAFANA_PASSWORD` do `.env` (no exemplo, `lume_local`). |

As portas web, Grafana e Prometheus são publicadas apenas em localhost; elas precisam estar livres. O Grafana usa a senha inicial na criação do volume: mudar `GRAFANA_PASSWORD` depois não redefine automaticamente uma senha já armazenada.

Se a porta 3000 já estiver em uso, escolha outra porta para a web: por exemplo, `LUME_WEB_PORT=3002 docker compose up -d --build` e acesse `http://localhost:3002`. No PowerShell, execute antes `$env:LUME_WEB_PORT = "3002"` e depois `docker compose up -d --build`.

### 3. Fazer a primeira busca

1. Abra o Lume e, no fim da página, expanda **Sobre as fontes e atualizações**.
2. Escolha **Demonstração** e clique em **Atualizar oportunidades**. O worker processa a fila e dois exemplos fictícios aparecem no catálogo.
3. Para consultar oportunidades reais, selecione **HackHQ** e atualize novamente. Essa fonte depende de rede, formato e disponibilidade de terceiros; confirme status, elegibilidade, bolsas e prazo no organizador. A data do evento não é prazo de inscrição.

A coleta pode ser manual ou agendada por variáveis de ambiente; por padrão, a agenda fica desligada. O catálogo lista até 200 oportunidades. A análise de currículo requer o Ollama separado; o restante da aplicação funciona sem ele.

Para explorar vagas de tecnologia, selecione **FreeHire** em **Sobre as fontes e atualizações** e solicite uma atualização. A seção **Vagas para descobrir** mostra até 200 vagas persistidas; a coleta pesquisa uma amostra limitada de frontend e full stack. Dados de modalidade, nível, localização e publicação dependem da fonte e não confirmam elegibilidade ou que a vaga ainda esteja aberta. Repetir a coleta atualiza anúncios da mesma fonte sem duplicá-los. Falhas não apagam resultados anteriores.

O serviço `migrate` aplica a criação da tabela de vagas também a volumes PostgreSQL existentes ao subir o Compose. Para uma instalação sem Compose, execute `psql -v ON_ERROR_STOP=1 "$DATABASE_URL" -f infra/postgres/002-jobs.sql` antes de iniciar a aplicação. O comando é reaplicável e não apaga dados.

Entre em **Minha área** para acompanhar empresas e programas, avaliar vagas e definir critérios de recomendação. Cada conta vê seus próprios acompanhamentos, preferências, avaliações e resumos; o catálogo de vagas continua compartilhado. Visitantes podem explorar oportunidades e vagas, mas currículo, perfil e acompanhamentos exigem login. Em **Acompanhamentos**, cadastre empresas mesmo sem vagas, programas vinculados, datas para pesquisar novamente e edições anteriores com link da fonte. As recomendações usam termos, modalidade, nível e feedback, e mostram seus motivos; não confirmam elegibilidade ou disponibilidade. O resumo semanal exige consentimento e SMTP configurado no servidor.

O login por e-mail/senha funciona sem serviço externo. Para habilitar **Continuar com Google**, crie no Google Cloud um cliente OAuth 2.0 do tipo **Aplicativo da Web**, registre a URL de callback exata `http://localhost:3000/api/auth/google/callback` (ou a porta definida em `APP_URL`) e preencha `APP_URL`, `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` no `.env`. O Google aceita HTTP apenas em localhost; em produção, use HTTPS e cadastre a URL pública final. Sem essas variáveis, o botão informa que o provedor está em configuração e o login por e-mail continua disponível.

Em instalações sem Compose, aplique também `psql -v ON_ERROR_STOP=1 "$DATABASE_URL" -f infra/postgres/003-tracking.sql -f infra/postgres/004-accounts.sql`. Os scripts são reaplicáveis. A migração preserva empresas cadastradas antes das contas, mas elas ficam sem proprietário e não aparecem para nenhuma conta; não são atribuídas automaticamente. Para recuperar esses dados, faça backup e peça a um administrador para associar os registros sem proprietário à conta correta no banco.

O **Chat** exige conta e um Ollama acessível com o modelo configurado em `OLLAMA_BASE_URL` e `OLLAMA_MODEL`. Na mesma seção, é possível pesquisar termos no FreeHire mesmo sem IA: a consulta envia os termos digitados ao FreeHire e salva até 20 resultados no catálogo compartilhado. Após a pesquisa, o chat usa essa seleção até ela ser limpa; sem seleção, consulta uma amostra das vagas já salvas. O chat não cadastra acompanhamentos. Mensagens e fontes apresentadas ficam armazenadas na conta e podem ser apagadas na interface. A pergunta, o histórico recente, as preferências, avaliações e acompanhamentos relevantes são enviados ao Ollama configurado; se ele estiver em outro servidor, esses dados também serão enviados para lá. O modelo pode errar: confirme as informações nos anúncios.

Em instalações sem Compose, aplique também `psql -v ON_ERROR_STOP=1 "$DATABASE_URL" -f infra/postgres/005-chat.sql` antes de usar o chat.

As contas são um protótipo para uso local: ainda não têm recuperação de senha nem proteção contra tentativas de login. O Compose publica o site apenas em localhost. Antes de acesso remoto ou uso por colegas, é necessário configurar HTTPS, `SESSION_COOKIE_SECURE=true`, controle de tentativas e revisar a segurança da aplicação.

### Comandos úteis

```sh
# Ver o estado de todos os serviços
docker compose ps

# Acompanhar logs da aplicação e do coletor (Ctrl+C para sair)
docker compose logs -f web worker

# Reiniciar um serviço
docker compose restart worker

# Parar o ambiente preservando os dados nos volumes
docker compose down

# Subir novamente depois de parar
docker compose up -d
```

Após atualizar o código, use `docker compose up -d --build` novamente. Os dados do PostgreSQL, do Redis e do Grafana ficam em volumes; `docker compose down` os preserva. O esquema do PostgreSQL é inicializado quando o volume é criado. O comando `docker compose down -v` também apaga esses volumes e seus dados.

Se algum serviço não subir, confira `docker compose ps` e `docker compose logs NOME_DO_SERVIÇO`; verifique também se o Docker está iniciado e se as portas 3000, 3001 e 9090 não estão ocupadas.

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

Next.js reúne frontend e API do catálogo. Um serviço worker separado consome coletas do Redis/BullMQ e envia resultados para a API interna; PostgreSQL persiste catálogo e execuções. O Prometheus coleta as métricas da API e o Grafana exibe o dashboard provisionado. O Redis usa AOF e volume, sem prometer durabilidade absoluta. As contas são um protótipo local; ainda não há agendamento ou verificação automática do site oficial. As preferências ficam na conta para usuários conectados e no navegador para visitantes, e filtram o catálogo de eventos de forma limitada. O token interno é apenas uma barreira de desenvolvimento. A auditoria de dependências identificou avisos no Next.js/PostCSS; atualizar e validar a stack antes de qualquer exposição pública.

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

Por exemplo, com o Ollama instalado no computador hospedeiro, baixe o modelo padrão com `ollama pull llama3.2` e mantenha o serviço Ollama em execução. Os valores `OLLAMA_BASE_URL` e `OLLAMA_MODEL` podem ser ajustados no `.env`; depois, recrie o serviço web com `docker compose up -d web`. A instalação e execução do modelo dependem dos recursos disponíveis na máquina.

Fonte externa usada na prova de conceito: [HackHQ](https://github.com/Hack-HQ/hackhq). O repositório informa licença MIT; disponibilidade e informações das oportunidades devem ser conferidas para uso continuado.
