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
- O Compose atual roda em uma máquina e **não oferece alta disponibilidade**. Réplicas, failover, backups e seus testes são uma evolução para documentar e implementar conforme o escopo do grupo.
- Confirmar com o professor se Compose atende ao requisito de IaC e se a divisão web + worker satisfaz a exigência de microsserviços da disciplina.

O [plano de desenvolvimento](../planejamento/plano-desenvolvimento.md) e o [quadro do projeto](https://github.com/users/Wolsadek/projects/1) detalham as próximas entregas.
