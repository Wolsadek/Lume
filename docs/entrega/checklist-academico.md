# Checklist da entrega acadêmica

Este quadro separa o que está no repositório e foi demonstrado localmente do que é uma proposta de produção. Essa distinção é importante: não devemos apresentar como implementado algo que ainda é desenho.

| Exigência | Evidência no repositório | Situação | Ação antes da entrega |
| --- | --- | --- | --- |
| 0. RACI | [RACI](../team/raci.md) | Parcial | Trocar os dois nomes provisórios pelos nomes completos. Todos revisam e assumem as responsabilidades. |
| 1. Desenho, fluxos e ambiente | [Arquitetura](../arquitetura/README.md) e SVG | Feito | Ensaiar o fluxo de coleta e deixar claro: o desenho de HA é a evolução, não o ambiente atual. |
| 1. HA, monitoramento e observabilidade no README | [Arquitetura](../arquitetura/README.md) | Parcial | A estratégia de HA está documentada, mas ainda não foi implantada nem testada. Declarar isso na apresentação. |
| 2. Código das camadas | `apps/web`, `apps/worker`, `infra/postgres` | Feito para o protótipo | Executar a stack do zero em outra máquina, se possível, antes da banca. |
| 3. IaC | [`infra/terraform`](../../infra/terraform/) | Parcial | Preencher variáveis OCI, rodar `terraform init`, `fmt -check`, `validate` e `plan`; guardar uma captura do plano. Não executar `apply` sem conta, orçamento e revisão. |
| 4. Logs/eventos | [log de coleta](../evidencias/logs-coleta-demo.txt) | Feito | Gerar de novo no dia da demo se quiser uma evidência com data próxima. |
| 5. Dashboard real | [captura Grafana](../evidencias/dashboard-grafana.png) | Feito | Abrir o Grafana durante a demonstração e explicar as métricas mostradas. |
| 6. PPT ou PDF até 20 min | [`apresentacao-lume`](../../apresentacao-lume/) | Parcial | Exportar e versionar o PDF final; ensaiar para 15--17 min e manter margem para perguntas. |
| Demo ao vivo ou gravada | Roteiro no [README](../../README.md#demonstração-da-fila) | Parcial | Ter um vídeo de reserva curto (2--3 min) ou gravar a execução antes da aula. |

## Critério de honestidade técnica

**Implementado e demonstrável:** Docker Compose, interface/API, worker independente, PostgreSQL, Redis/BullMQ, coleta de demonstração, logs estruturados, Prometheus, Grafana e Terraform como código de provisionamento.

**Desenhado para produção, mas não implantado:** balanceador, réplicas em mais de uma máquina, PostgreSQL com réplica/failover, Redis HA, backups externos, alertas e execução do Terraform em uma conta Oracle.

Essa não é uma fraqueza se for dita corretamente: o protótipo prova o fluxo de ponta a ponta; a arquitetura alvo explica como ele evoluiria sem reescrever a aplicação.
