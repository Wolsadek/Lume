# Radar de oportunidades — pesquisa e proposta inicial

Ideia em discussão para substituir o tema Apaga a Luz no trabalho; sem implementação ou mudança no toolkit original. Equipe: Lorenzo, outro Lorenzo e Eduardo.

## Mapa do que já existe

O repositório local `lorenzo-dev-toolkit` contém `opportunity-intel/`, descrito como radar de hackathons, conferências, vagas, bolsas e programas. O foco declarado inclui oportunidades internacionais, ajuda de custo, passagens e programas menos conhecidos. É um catálogo de referências em Markdown, não um produto de busca implementado.

| Material | Conteúdo encontrado | Papel no radar |
| --- | --- | --- |
| `opportunity-intel/sources/badgeup.md` | Referência ao [BadgeUp](https://github.com/Jose-Gael-Cruz-Lopez/BadgeUp), catálogo de conferências acessíveis a estudantes. | Possível fonte inicial de descoberta; verificar modalidade, elegibilidade, prazo e organizador. |
| `opportunity-intel/sources/hackhq.md` | Referência ao [HackHQ](https://github.com/Hack-HQ/hackhq), lista comunitária de hackathons. | Possível fonte inicial estruturada; validar licença, acesso e atualidade antes de integrar. |
| `opportunity-intel/sources/underclassmen-opportunities.md` | Referência a [programas para estudantes no início da graduação](https://github.com/Jose-Gael-Cruz-Lopez/underclassmen-opportunities). | Fonte de descoberta; critérios voltados a estudantes dos EUA podem não se aplicar a brasileiros. |
| `opportunity-intel/tools/career-ops.md` | Referência ao [Career-Ops](https://github.com/career-ops-hq/career-ops), ferramenta de busca e avaliação de vagas com IA. | Inspiração para pesquisa e triagem; não assume integração. |

As pastas `conferences/`, `hackathons/`, `internships/` e `scoring/` existem localmente, mas não contêm arquivos. Os quatro itens acima estão marcados como Inbox; os próximos passos descritos são investigar oportunidades ou testar a ferramenta, e não evidência de que já foram testados. O restante do toolkit contém recursos de carreira e agentes, sem um catálogo adicional de oportunidades encontrado na busca textual. Não reorganizamos o repositório de origem.

## Problema e público

Estudantes brasileiros de tecnologia podem não encontrar oportunidades internacionais ou nichadas a tempo, e anúncios dispersos nem sempre deixam claros elegibilidade, custos e financiamento. Hipótese a validar com o grupo: reunir fontes, apresentar dados e origem, e priorizar oportunidades compatíveis e conferíveis.

Exemplo de pergunta: “Quais conferências ou hackathons aceitam estudantes internacionais e mencionam bolsa ou auxílio de viagem?” Ausência de informação não é evidência de elegibilidade nem de financiamento.

## Fluxo proposto

1. Buscar periodicamente em uma ou duas fontes inicialmente selecionadas e acessíveis, usando adaptadores separados. Um botão também dispara uma coleta sob demanda.
2. Registrar execução, horário, fonte e resultados. Extrair campos e preservar URL, trechos/evidências quando disponíveis e data da última verificação.
3. Normalizar registros, identificar duplicatas evidentes e guardar informações desconhecidas como desconhecidas. Datas de evento e de inscrição são campos diferentes; preservar o texto e fuso quando não for possível interpretá-los com segurança.
4. Priorizar e filtrar por categoria, modalidade, localização, prazo, elegibilidade e menção a apoio financeiro. Uma lista pode descobrir uma oportunidade, mas suas informações devem ser verificadas no site oficial quando acessível.
5. Reconsultar fontes, sinalizar alterações e dados antigos. Uma falha de acesso não significa que a oportunidade encerrou; avisar que não foi possível verificar.

IA pode ajudar a extrair e resumir texto heterogêneo, ou sugerir termos e fontes para revisão, sempre exibindo evidências e dados incertos. A busca automática e as integrações precisam funcionar mesmo sem IA no MVP. Autonomia ampla, respostas sem fonte e classificação definitiva de elegibilidade ficam fora do compromisso inicial.

## Arquitetura candidata para a disciplina

Frontend → API de oportunidades → PostgreSQL; solicitação/agendamento de coleta → RabbitMQ → trabalhador de coleta e normalização → API/banco de oportunidades. Serviços devem ter limites e armazenamento definidos no desenho final. Prometheus/Grafana medem fila, duração, falhas e resultados novos/alterados/duplicados. Guardar logs com identificador da execução e da fonte.

Uma coleta pode ser repetida após falha: chave estável por fonte e identificador/URL normalizada, operações idempotentes e confirmação da mensagem após gravação. URL normalizada resolve duplicatas evidentes dentro da fonte, mas não garante detectar o mesmo evento anunciado em fontes diferentes: nesses casos sugerir correspondências para revisão, sem fusão automática arriscada. Falha de fonte não deve apagar resultados anteriores.

## MVP a confirmar

- Público inicial: estudantes de tecnologia interessados em oportunidades internacionais, incluindo elegibilidade e apoio financeiro.
- Uma fonte real validada e dados de demonstração controlados; investigar uma segunda se houver tempo. Prova de conceito de extração deve confirmar acesso, formato, limitações e termos.
- Execução de coleta sob demanda, atualização periódica simples, histórico/resultado e painel pesquisável.
- Evidência da fonte e última consulta; estados de informação desconhecida e verificação falha.
- Teste de repetição de coleta sem duplicata evidente; fila e falha visíveis no dashboard.
- Demonstração reproduzível com snapshot local, além de uma coleta real quando a fonte e a rede estiverem disponíveis. O snapshot deve estar identificado e não ser apresentado como dado ao vivo.

## Perguntas abertas

- Priorizar conferências com apoio financeiro, hackathons, programas early-career ou uma combinação?
- Que limitações e características do perfil importam primeiro: nacionalidade, localização, graduação, idioma, custo ou formato?
- O trabalho acontece neste repositório, que ainda leva o nome Apaga-Luz, ou terá outro repositório/nome?
- Quem são os dois Lorenzos na RACI e como o trio quer repartir as etapas?
- O professor aceita Docker Compose como IaC? Como será demonstrada HA e o que ficará documentado como proposta?
