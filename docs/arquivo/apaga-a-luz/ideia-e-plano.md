# Apaga a Luz — proposta inicial

> Documento para discussão do grupo. As escolhas de tecnologia e a divisão de trabalho são propostas, não decisões fechadas. Nenhuma funcionalidade descrita aqui está implementada ainda.

## Problema e proposta

Luzes artificiais podem atrair aves durante a migração noturna, aproximando-as de edifícios e vidros. O BirdCast incentiva o desligamento de luzes não essenciais para reduzir esse risco. O Apaga a Luz transforma um alerta em tarefas para a equipe predial de um campus fictício e acompanha as confirmações.

O alerta, a região e os prédios serão fictícios. O sistema não prevê migração, não está conectado ao BirdCast e não controla lâmpadas: registra a confirmação de uma pessoa. Apenas luzes previamente classificadas pelo campus como não essenciais entram nas tarefas; iluminação de segurança e emergência fica fora.

## Experiência mínima

1. Um operador registra um alerta simulado com região do campus, data da noite e intensidade.
2. A operação gera uma tarefa para cada prédio elegível: biblioteca, ginásio e administração. Cada tarefa apresenta a lista de luzes não essenciais daquele prédio.
3. O painel da noite mostra alerta, tarefas pendentes e confirmadas e o total confirmado. O responsável confirma uma tarefa, informando seu nome; o servidor registra data e hora.
4. Reenvios ou alertas adicionais para a mesma região e noite não criam outra tarefa para o mesmo prédio. Confirmações repetidas preservam a primeira confirmação.

A data da noite é uma data civil definida no fuso do campus; horários são armazenados em UTC e exibidos no fuso configurado. O protótipo usa dados fixos de prédios e luzes, sem cadastro ou autenticação. Confirmação é autodeclarada, não uma medição física.

## Arquitetura proposta

```mermaid
flowchart LR
  U[Operador] --> F[Frontend web]
  F --> A[Serviço de alertas]
  F --> O[Serviço de operação]
  A --> AD[(PostgreSQL: alertas e outbox)]
  A -->|publicação confirmada| Q[RabbitMQ]
  Q -->|evento de alerta| O
  O --> OD[(PostgreSQL: prédios e tarefas)]
  P[Prometheus] -->|coleta métricas| A
  P -->|coleta métricas| O
  P -->|coleta métricas| Q
  G[Grafana] --> P
```

Dois serviços independentes e frontend em contêineres, com um PostgreSQL local contendo bancos separados por serviço. Alertas grava alerta e evento pendente na mesma transação (outbox); um publicador tenta novamente e marca como publicado após confirmação do broker. A fila e as mensagens são duráveis. Operação confirma a entrega ao RabbitMQ apenas após gravar as tarefas em transação. A restrição única `(predio_id, data_noite)` evita duplicatas inclusive em concorrência. O evento contém ID estável, região, data da noite, intensidade e instante de emissão; a região seleciona os prédios elegíveis. Repetições podem ocorrer e são esperadas.

O objetivo é entrega ao menos uma vez com processamento idempotente, não entrega exatamente uma vez. Validar dados, usar tentativas limitadas e encaminhar mensagens inválidas para fila de erro; falhas transitórias precisam de reprocessamento sem loop acelerado. A outbox fecha a lacuna entre salvar alerta e publicar; uma falha após publicação pode causar repetição, que a operação deve tolerar.

## Tecnologias candidatas

- **Frontend:** React com TypeScript e Vite, para um painel simples.
- **Serviços:** Node.js e TypeScript, por compartilhar linguagem com o frontend; framework HTTP leve a definir conforme familiaridade do grupo.
- **Dados e mensageria:** PostgreSQL e RabbitMQ.
- **Infraestrutura reproduzível:** Dockerfiles e Docker Compose versionados, incluindo redes, volumes, variáveis de exemplo e configuração de monitoramento. Confirmar com o professor se Compose é aceito como IaC para este trabalho; caso exija Terraform/Vagrant, acrescentar provisionamento adequado ao ambiente escolhido.
- **Observabilidade:** Prometheus, métricas da aplicação e RabbitMQ, Grafana e logs estruturados com ID do evento. Sem exigir tracing distribuído no MVP.
- **Referências do toolkit:** checklists locais de revisão de interface e segurança; Chrome DevTools para inspeção, se disponível. Validar existência e licença de qualquer starter antes de reutilizar. O catálogo do toolkit não determina a stack.

## Monitoramento e demonstração

Dashboard real, provisionado a partir de configuração versionada, com mensagens prontas e não confirmadas na fila, tempo entre recebimento do alerta e criação das tarefas, eventos duplicados e contagem de tarefas confirmadas. Definir os nomes, unidades e comportamento das métricas durante a implementação; a latência precisa sobreviver ao reinício ou ser interpretada como métrica de processo. Grafana consulta o Prometheus, não a fila diretamente. A coleta tem intervalo: aguardar atualização antes de mostrar o gráfico.

Roteiro: iniciar serviços, parar somente o consumidor, enviar alerta, observar fila com uma mensagem, reiniciar consumidor e mostrar três tarefas. Republicar o mesmo evento com mesmo ID e mostrar três tarefas e aumento de duplicados. Confirmar biblioteca e mostrar 1/3 e horário. Guardar prints reais, logs correlacionados por ID e uma gravação de reserva.

## Disponibilidade e escala

Compose em um único computador demonstra recuperação do consumidor e persistência configurada; não demonstra alta disponibilidade de infraestrutura. Como evolução, executar múltiplas réplicas sem estado e consumidores concorrentes atrás de balanceador, com banco e broker gerenciados ou replicados, backups, monitoramento e distribuição entre zonas. A unicidade no banco protege os consumidores concorrentes. Capacidade e failover dependeriam de testes e do ambiente adotado; não alegar HA como implementada sem evidência.

## SDLC e plano de entrega

Estrutura adaptada do plano em `Squad-Smart-Talent/docs/sdlc-issue-11.md`: planejamento, requisitos, desenho, implementação, verificação e entrega. O conteúdo foi reescrito para este projeto.

| Etapa | Resultado e critério de conclusão |
| --- | --- |
| Planejamento e requisitos | Grupo valida cenário, escopo, stack, integrantes, RACI e critérios de aceite. |
| Desenho | Diagrama, contratos HTTP/evento, modelos de dados, falhas, IaC e distinção entre HA proposta e demonstrada documentados. |
| Implementação vertical | Compose sobe, alerta produz evento, consumidor cria três tarefas e frontend confirma uma. |
| Resiliência e observabilidade | Reinício do consumidor, repetição, transação, métricas, logs e dashboard validados. |
| Entrega | README reproduzível, código e IaC versionados, prints e logs reais, apresentação até 20 minutos e demo ensaiada ou gravada. |

Sugestão de marcos, considerando 09/11/2026 e a primeira semana de apresentação em 30/11: até 15/11 fechar desenho e ambiente; até 22/11 concluir fluxo funcional; até 27/11 validar falhas, dashboard e evidências; até 29/11 ensaiar e gravar reserva. Ajustar à data real do grupo e à disponibilidade dos integrantes.

### Critérios de aceite

- Um alerta válido para o campus e noite cria exatamente uma tarefa por prédio elegível; a operação continua correta após repetição do evento e reinício do consumidor.
- Enquanto o consumidor estiver parado, o alerta publicado permanece na fila durável; ao retornar, as tarefas são criadas.
- Confirmação da biblioteca mostra 1/3 e horário persistido após atualização da página; nova confirmação não altera a primeira.
- O dashboard apresenta dados coletados da execução real, incluindo fila e duplicações; os logs permitem correlacionar alerta e tarefas.
- Uma pessoa consegue subir e demonstrar o projeto seguindo o README em ambiente limpo.

## RACI provisória

Preencher com nomes reais após conhecer a equipe. R = executa; A = responsável final; C = consultado; I = informado. Uma pessoa pode acumular funções; cada linha deve ter exatamente um A.

| Etapa | Pessoa 1 | Pessoa 2 | Pessoa 3 | Pessoa 4 |
| --- | --- | --- | --- | --- |
| Requisitos, integração e entrega | A/R | C | C | C |
| Frontend | C | A/R | I | I |
| Serviços e mensageria | C | I | A/R | C |
| Infra, observabilidade e evidências | C | I | C | A/R |
| Apresentação e demonstração | A | R | R | R |

## Questões para decidir com o grupo

- Quem são os integrantes, suas experiências e a data exata da apresentação?
- O professor aceita Docker Compose como IaC ou espera Terraform/Vagrant?
- TypeScript em todas as camadas é confortável para o grupo?
- Desejam manter o escopo de confirmação autodeclarada e prédios fixos para priorizar a demonstração?

## Fontes

- [BirdCast — Turn Lights Out](https://birdcast.org/lights-out/): relação entre iluminação, migração e edifícios; inspiração para o cenário.
- [Cornell Lab — Why Birds Hit Windows](https://www.allaboutbirds.org/news/why-birds-hit-windows-and-how-you-can-help-prevent-it/): atração pela luz, colisões e medidas preventivas.
- [Cornell Lab — Migration Basics](https://www.allaboutbirds.org/news/the-basics-how-why-and-where-of-bird-migration/): contexto da migração noturna e cobertura das previsões BirdCast nos EUA continentais.
- [Cornell Lab — estudo do Tribute in Light](https://www.allaboutbirds.org/news/9-11-tribute-in-light-birds-night-migration/): observação de mudança de comportamento após desligamento de feixes de luz intensos; não é uma estimativa de impacto deste sistema.

## Discussão posterior: adequação ao contexto brasileiro

Equipe informada: Lorenzo, outro Lorenzo e Eduardo. Os nomes precisam ser diferenciados antes de preencher a RACI; a tabela acima permanece apenas como modelo e não representa responsabilidades atribuídas.

O cenário original de campus está em revisão: aulas noturnas e necessidades de segurança podem impedir parte das ações. Uma alternativa a discutir é um programa voluntário fictício envolvendo prédios parceiros, com um biólogo ou equipe ambiental fictícia registrando manualmente uma recomendação e cada prédio podendo confirmar, informar impedimento ou cumprir parcialmente. Luzes essenciais ficam fora da operação. Não há parceria real ou integração com entidades brasileiras presumida.

O [CEMAVE/ICMBio](https://www.gov.br/icmbio/pt-br/assuntos/centros-de-pesquisa/aves-silvestres/noticias/cemave-publica-4a-edicao-do-relatorio-de-areas-de-concentracao-de-aves-migratorias-no-brasil) publica dados sobre áreas de concentração e rotas; o [WikiAves](https://www.wikiaves.com.br/) reúne registros de observação. Essas referências não demonstram a existência de alertas locais noturnos equivalentes ao BirdCast nem justificam inferir uma previsão a partir de um registro isolado. A origem, os critérios e a validação de recomendações reais precisariam de estudo com especialistas.
