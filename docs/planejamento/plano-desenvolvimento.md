# Plano de desenvolvimento — Lume

> A evolução mais recente para o agente de vagas de tecnologia está registrada em [agente-vagas.md](agente-vagas.md). Este plano preserva o escopo e as pendências originais da disciplina; a conciliação com a equipe ainda está em aberto.

Equipe: Lorenzo, outro Lorenzo e Eduardo. Atribuições individuais ainda precisam ser combinadas; não há RACI definitiva. Objetivo: construir e apresentar, em até 20 minutos, um radar de oportunidades para estudantes, com descoberta em fontes específicas e infraestrutura observável.

## Fase 1 — Fundamentos e migração (iniciada)

- Preservar o diretório `knowledge/` do Horizon, com suas fontes e ressalvas; manter a origem intacta.
- Criar aplicação Next.js, serviço de coleta separado, PostgreSQL, Redis com BullMQ, Compose, Prometheus e Grafana.
- Criar coleta sob demanda de dados fictícios e de uma fonte real selecionada (HackHQ). Identificar dados fictícios na interface e guardar identificação de origem.
- Aceite: ambiente reproduzível sobe; coleta cria registros persistidos; repetir a coleta não duplica IDs da mesma fonte; demonstrar fila e painel real.

## Fase 2 — Qualidade dos dados e descoberta

- Validar acesso, licença, termos e qualidade das fontes antes de adoção sistemática; definir uma segunda fonte conforme o recorte do grupo.
- Guardar prazo de inscrição separadamente de data do evento, evidências, última verificação e estado desconhecido de elegibilidade/bolsa; não inferir elegibilidade brasileira.
- Permitir filtros úteis por modalidade, tipo, prazo e financiamento onde houver informação; histórico de mudanças e revisão dos candidatos.
- Criar agendamento periódico e política de atualização, com limites de requisição. Falha de fonte não apaga registros existentes. Avaliar IA para extração com evidências e sem fabricar campos.
- Aceite: dados desconhecidos são explicitados; teste com fontes reais comprova o caminho e falhas ficam visíveis.

## Fase 3 — Confiabilidade e observabilidade

- Atualizar e validar dependências com avisos de segurança encontrados no `npm audit`.
- Resolver atomicidade entre gravação da execução no PostgreSQL e envio à fila (outbox e retransmissão); conciliar execução após falha na API interna. Garantir idempotência e testar reentrega.
- Complementar métricas de duração, novos, alterados, repetidos, erros e idade da fila; logs correlacionados, painéis e evidências reais.
- Testar parada/retomada do consumidor, reenvio, indisponibilidade de fonte e persistência; registrar limites de Redis AOF e ausência de HA no ambiente local.
- Aceite: os cenários têm resultados reproduzíveis, sem perda silenciosa; captura do dashboard e registros reais ficam no repositório.

## Fase 4 — Entrega da disciplina

- RACI com nomes diferenciados e responsabilidade final por etapa; arquitetura, fluxos e requisitos no README.
- Confirmar se Compose satisfaz o requisito de IaC e se um coletor independente é aceito como segundo microsserviço; complementar IaC/serviço de catálogo se necessário.
- Documentar proposta técnica de HA, escalabilidade, backups e monitoramento, distinguindo do que foi implementado e testado.
- Preparar apresentação de até 20 minutos e demo ensaiada ou gravada; guardar prints e logs reais.

## Ideias posteriores

Preferências e candidaturas, múltiplas fontes nichadas, busca aberta assistida por IA, comparação explicada com perfil e notificações. Não fazem parte da primeira entrega sem priorização do grupo.
