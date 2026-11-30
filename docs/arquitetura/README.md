# Arquitetura do Lume

Este documento descreve o que está implementado no protótipo local. A [proposta original do Horizon](horizon-proposta.md) fica guardada como histórico; ela contém ideias que ainda não foram implementadas.

![Diagrama da arquitetura atual do Lume](arquitetura-atual.svg)

O [diagrama em SVG](arquitetura-atual.svg) pode ser aberto separadamente e ampliado sem perder qualidade. No [README principal](../../README.md#como-executar-o-projeto-completo) estão as instruções para iniciar todos os serviços.

## Componentes

| Componente | Responsabilidade | Onde está |
| --- | --- | --- |
| Web e API | Interface, quiz, catálogo, criação de coletas e recebimento de resultados. | [`apps/web/`](../../apps/web/) |
| Worker | Consome tarefas e consulta a fonte solicitada; envia os resultados para a API web. | [`apps/worker/`](../../apps/worker/) |
| PostgreSQL | Armazena oportunidades e execuções. O esquema inicial é aplicado ao criar o volume. | [`infra/postgres/`](../../infra/postgres/) |
| Redis e BullMQ | Mantêm a fila de tarefas de coleta. O Redis usa persistência AOF em volume. | [`compose.yaml`](../../compose.yaml) |
| Prometheus | Consulta as métricas expostas pela API web. | [`infra/prometheus/`](../../infra/prometheus/) |
| Grafana | Consulta o Prometheus e mostra o dashboard provisionado. | [`infra/grafana/`](../../infra/grafana/) |
| Ollama | Opcional e externo ao Compose; recebe o texto do currículo para análise quando configurado. | [Configuração do currículo](../../README.md#análise-opcional-de-currículo) |

## Por que esta arquitetura

Arquitetura não é uma ferramenta que se instala: é a divisão de responsabilidades e de comunicação entre as peças. O Lume é uma aplicação de três camadas e dois serviços de aplicação independentes:

- **Frontend:** a tela Next.js que a pessoa usa para explorar oportunidades, perfil e currículo.
- **Backend:** as rotas de API do Next.js validam pedidos, criam execuções e aplicam regras de catálogo.
- **Banco de dados:** o PostgreSQL conserva oportunidades, contas e histórico de execuções mesmo depois de reiniciar os contêineres.
- **Serviço de coleta:** o worker é outro processo e outro contêiner. Ele pode ser reiniciado ou ganhar réplicas sem interromper a interface.

O Redis com BullMQ fica entre a API e o worker porque uma fonte externa pode estar lenta ou indisponível. Em vez de deixar a página esperando, a API registra o pedido, coloca uma tarefa na fila e responde. O worker executa depois, com até três tentativas e espera exponencial entre elas. Redis é usado aqui como fila rápida; PostgreSQL continua sendo a fonte durável dos dados do produto.

Essa separação é o começo de uma arquitetura de microsserviços: `web`/API e `worker` têm responsabilidades, processos e ciclos de escala próprios. Não afirmamos ter uma plataforma distribuída completa; no protótipo ambos rodam em uma máquina via Compose.

## Caminho de uma busca

1. Na interface, a pessoa solicita uma busca da fonte HackHQ ou de demonstração. A API registra uma execução no PostgreSQL e envia a tarefa para a fila do Redis.
2. O worker consome a tarefa, consulta a fonte escolhida e envia os resultados pela API interna. A demonstração usa dados fictícios.
3. A API grava as oportunidades e o resultado da execução no PostgreSQL. A combinação de fonte e identificador evita duplicar um registro da mesma fonte quando a busca é repetida.
4. A interface consulta o catálogo. O Prometheus consulta `/api/metrics` na web; o Grafana usa os dados do Prometheus para mostrar o painel. O worker registra logs com ID da execução.

O quiz mantém preferências no navegador. A análise de currículo é um caminho separado: depois do consentimento, a API envia o texto ao Ollama configurado; ela não participa da fila de coleta.

## Limites e evolução

- A coleta é manual; agendamento e novas fontes estão no plano. Data do evento e prazo de inscrição são informações diferentes; dados ausentes permanecem desconhecidos.
- Gravar uma execução no banco e colocá-la na fila são operações separadas; uma falha entre elas pode deixar uma execução pendente. Também falta reconciliar falhas na última comunicação do worker com a API. Outbox e reconciliação estão planejados, mas ainda não implementados.
- O Prometheus coleta quantidade de tarefas e execuções por estado e total de oportunidades. Métricas de duração e de itens novos ou repetidos ainda faltam.
- O Compose atual roda em uma máquina e **não oferece alta disponibilidade**. Ele é o ambiente demonstrável; não deve ser apresentado como produção.

## Alta disponibilidade e escalabilidade — proposta

```mermaid
flowchart TB
  U[Usuários] --> LB[Load balancer + HTTPS]
  LB --> W1[Web/API — réplica 1]
  LB --> W2[Web/API — réplica 2]
  W1 & W2 --> PG[(PostgreSQL gerenciado: primário + standby + backup)]
  W1 & W2 --> R[Redis gerenciado / Sentinel]
  R --> C1[Worker — réplica 1]
  R --> C2[Worker — réplica 2]
  W1 & W2 --> P[Prometheus + alertas]
  C1 & C2 --> P
  P --> G[Grafana]
```

| Risco | Medida proposta | Como escala ou recupera |
| --- | --- | --- |
| Uma instância web cai | Duas ou mais réplicas sem estado atrás de balanceador | O balanceador retira instância não saudável; novas réplicas atendem requisições. |
| Coletas aumentam ou uma fonte fica lenta | Vários workers consumindo a mesma fila | Acrescentar workers aumenta o paralelismo sem alterar a interface. |
| Falha de banco | PostgreSQL gerenciado com standby, backup e teste de restauração | Failover para a réplica; backup protege contra perda lógica. |
| Falha da fila | Redis com replicação/Sentinel ou serviço gerenciado | Promove réplica; tarefas precisam de política de reentrega e monitoramento. |
| Erros silenciosos | Métricas, logs estruturados e alertas | Alertar fila parada, falhas de coleta, indisponibilidade e aumento de latência. |

No ambiente atual já existem métricas e logs; réplicas, failover, backup externo e alertas são a evolução arquitetural. O Terraform provisiona uma VM de protótipo, não toda essa topologia de HA.

O [plano de desenvolvimento](../planejamento/plano-desenvolvimento.md) e o [quadro do projeto](https://github.com/users/Wolsadek/projects/1) detalham as próximas entregas.
