# Horizon — ideia e arquitetura em discussão

Proposta inicial para o trabalho da disciplina. Nada aqui está implementado neste repositório. O Horizon existente está em `../Horizon`; o `opportunity-intel` do toolkit é uma fonte complementar, não o projeto principal. A proposta anterior sobre o toolkit errou ao identificá-lo como projeto central.

## Ideia

Ajudar estudantes brasileiros a descobrir oportunidades acadêmicas e profissionais, especialmente programas internacionais, conferências, bolsas e hackathons difíceis de encontrar. Exibir origem, prazo, dados de elegibilidade e financiamento com indicação de desconhecido e última verificação. O protótipo propõe buscar em fontes selecionadas, e não promete cobrir toda a internet nem garantir elegibilidade.

## O que existe no Horizon

- Next.js/React/TypeScript, Drizzle e SQLite local; página principal, detalhes e submissão de oportunidade.
- Modelo de oportunidades e seed, incluindo programas acadêmicos; esses dados e o campo `verified` precisam de revisão antes de representar atualidade.
- Endpoint que salva uma submissão e solicita extração a um modelo de IA. Hoje ele passa texto ou URL como entrada, sem baixar o conteúdo da página; uma mensagem de revisão não significa que existe um fluxo completo de aprovação/publicação.
- `knowledge/` reúne listas, buscas e referências de carreira internacional ainda não importadas. As listas são pistas históricas, não vagas atuais ou prova de visto/sponsorship.
- O modelo atual usa padrões como `openToBrazilians=true`: antes de reutilizar, distinguir sim, não e desconhecido, inclusive nos dados extraídos, e preservar a evidência. Mês de prazo não equivale a data confirmada do ciclo atual.

## Arquitetura candidata

O enunciado exige arquitetura de microsserviços. Um único monólito Next.js, ainda que em vários contêineres, não satisfaz claramente essa exigência. Proposta de compromisso: aplicação web com frontend e backend juntos **mais** um serviço de coleta independente. Ambos no mesmo repositório, com imagens, ciclos de execução e responsabilidades separadas.

```mermaid
flowchart LR
  U[Usuário] --> W[Horizon Web: Next.js + API de catálogo]
  W --> DB[(PostgreSQL: catálogo e execuções)]
  W -->|enfileira coleta| R[Redis + fila BullMQ]
  R --> C[Serviço coletor: worker independente]
  C --> S[Fontes selecionadas]
  C -->|envia resultados por API interna| W
  P[Prometheus] --> W
  P --> C
  G[Grafana] --> P
```

- **Web/catálogo:** apresenta resultados, recebe pedidos de coleta e é dono do catálogo e do banco. Expõe contrato interno para receber resultados. A API interna precisa de autenticação entre serviços, limites e validação.
- **Coletor:** consome tarefas, consulta fontes selecionadas e envia candidatos com origem e metadados. Pode ser reiniciado e escalado separadamente; não acessa diretamente as tabelas do catálogo.
- **PostgreSQL:** persistência principal. Migrar o esquema SQLite/Drizzle existente exigirá adaptação, migrações e revisão dos dados, não simples troca de configuração.
- **Redis + BullMQ:** fila de tarefas e tentativas, com persistência configurada. Não depender apenas do cache para manter o catálogo. Aceitar reentregas e projetar operações idempotentes. Uma falha entre registrar execução no PostgreSQL e enfileirar no Redis precisa de solução: outbox com retransmissão e ID de job estável, ou outro mecanismo explicitamente implementado e testado.
- **IA opcional:** auxiliar na extração de páginas quando necessário; apresentar evidências, dados ausentes e revisão. A demo precisa ter caminho reproduzível sem chave de IA.
- **Docker Compose:** ambiente reproduzível; Prometheus e Grafana para métricas. Confirmar com o professor se Compose satisfaz o requisito de IaC; caso não, usar Terraform/Vagrant para provisionar o ambiente escolhido.

Um worker independente de coleta tem domínio e implantação próprios, mas a interpretação acadêmica de se isso atende à exigência de microsserviços deve ser confirmada com o professor. Caso exija APIs e serviços de negócio adicionais, separar o catálogo em serviço próprio e deixar Next.js como frontend/BFF, mantendo o coletor independente.

## Experiência mínima e demo

Cadastro de fontes pré-configuradas; buscar agora; visualizar execução e descobertas em revisão com fonte e instante da consulta; filtrar por tipo, prazo e modalidade. Adicionar preferências e informações como elegibilidade para brasileiros e auxílio financeiro quando houver evidência. Desconhecido permanece desconhecido.

Demo: parar coletor, solicitar busca, visualizar fila no Grafana; retornar coletor e acompanhar resultados. Repetir a mesma coleta: IDs por fonte e identificação normalizada permitem deduplicar registros evidentes, mas não provam que resultados de fontes diferentes sejam distintos. Mostrar falha de uma fonte sem apagar dados anteriores. Usar um snapshot local controlado com identificação clara para demonstração independente de rede, além de pelo menos uma coleta real validada se viável.

Fontes, frequência e termos de acesso precisam ser testados antes de prometer integração. Limitar requisições e respeitar condições de cada fonte.

## Observabilidade, HA e escopo

Métricas: coletas solicitadas/concluídas/falhas, duração, fila, itens novos/atualizados/repetidos; logs estruturados com ID da execução e fonte. Métricas devem ser coletadas e dashboard real registrado. Uma única máquina com Compose não é HA. Evolução: réplicas web e de coleta, banco e Redis com configuração de alta disponibilidade e backups, sem afirmar que foi implementada antes de provar. Monitorar o publicador de outbox e a antiguidade da fila.

Primeiro testar o produto com estudantes e verificar se uma fonte acessível tem dados úteis; depois decidir se vale IA e busca aberta. Questões para o grupo: foco acadêmico ou também profissional, serviços aceitos pelo professor, fonte inicial e onde manter o repositório. Equipe: Lorenzo, outro Lorenzo e Eduardo; responsabilidades ainda não atribuídas.

Referências técnicas: [BullMQ — persistência em produção](https://docs.bullmq.io/guide/going-to-production); [Next.js — backend para frontend](https://nextjs.org/docs/app/guides/backend-for-frontend).
