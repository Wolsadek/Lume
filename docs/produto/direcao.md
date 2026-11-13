# Horizon — proposta de direção

Status: **rascunho para discussão**, não implementação nem especificação aprovada. Prioridade inicial ainda pode ser ajustada pelo usuário.

## Problema e resultado pretendido

Lorenzo já organizou referências de carreira internacional e informou que melhorou o LinkedIn. O próximo problema concreto é transformar listas e dicas em rotina: selecionar empresas e vagas compatíveis, acompanhar contatos e saber a próxima ação.

O Horizon pode reunir uma base de referências e um espaço pessoal de acompanhamento. A unidade útil é uma ação com contexto — pesquisar uma empresa, conferir uma vaga ou retomar uma conversa — ligada a um objetivo profissional.

## Proposta de primeiro MVP

Um organizador de busca e networking, usado inicialmente por Lorenzo:

| Área | Primeiro comportamento útil |
| --- | --- |
| Hoje | Mostrar buscas escolhidas, ações planejadas e follow-ups vencidos; permitir registrar conclusão. |
| Empresas | Selecionar empresas das fontes, guardar evidências, página de carreira e última verificação. |
| Vagas | Guardar link e descrição, nível, países aceitos, remuneração, requisitos e próxima ação. |
| Networking | Guardar contato, motivo de interesse, ações e respostas; abrir o perfil para ação manual. |

O objetivo é poder revisar a semana sem depender da memória ou reler o workshop. A meta diária é configurável. Seguidores, conexões, convites e respostas são métricas separadas, atualizadas manualmente nesta versão. Uma meta de 1.500 pode ser registrada como preferência do usuário, sem condicionar candidaturas a ela.

Para o início da carreira, separar dois caminhos: remoto que aceita trabalho do Brasil e oportunidades que exigem migração/residência. Software/web e data/IA/automação são trilhas de busca, não provas de competências. A prioridade sugerida, enquanto não há resposta do usuário, é organização e networking com vagas compatíveis com o Brasil; migração permanece uma trilha opcional.

## Fluxo que merece ser validado

1. Abrir uma busca salva.
2. Escolher uma vaga e registrar informações essenciais ou dúvidas.
3. Relacionar empresa e contatos relevantes.
4. Decidir a próxima ação: perguntar sobre elegibilidade, estudar um requisito, preparar candidatura ou deixar para depois.
5. Registrar ação e data; revisar resultados na semana seguinte.

Uma candidatura entra como resultado desse fluxo. Um anúncio incompatível também produz aprendizado quando o motivo fica registrado.

## Reuso do repositório

Manter uma aplicação Next.js/React com Drizzle e SQLite no início. O catálogo acadêmico existente pode continuar como uma seção do radar. Carreira precisa de entidades próprias, com relações entre empresas, fontes, vagas, contatos e ações; não adaptar salário ou senioridade aos campos de custo e escolaridade do modelo acadêmico.

O material em `knowledge/` permanece como fonte. Importar primeiro uma seleção útil, sem transformar os 123.795 registros britânicos em empresas distintas. Manter marcas relacionadas, rotas de visto e evidências por fonte; não fundir organizações apenas por nome parecido.

Não é necessário mover a aplicação para `app/`, criar vários projetos ou migrar de banco para testar esse uso. Quando houver código do módulo, organizar por função dentro de `src/`, reutilizando as rotas e componentes existentes.

## Primeiro recorte para especificar

**Buscas salvas + contatos + próxima ação**, pois enfrenta a rotina que Lorenzo disse ainda não executar. Antes de implementar, escrever uma especificação limitada desse fluxo usando o Spec Kit já baixado. O checkout do toolkit não equivale à integração inicializada no projeto.

Critérios propostos para essa primeira entrega:

- As buscas guardadas podem ser selecionadas e abertas.
- Um contato pode ser cadastrado, editado e arquivado, com URL e motivo.
- Uma ação tem data, estado e relação com contato ou busca; ações vencidas aparecem na revisão do dia.
- Concluir uma ação preserva o histórico e permite planejar outra.
- Métricas desconhecidas continuam desconhecidas; nenhum contato ou resultado é inventado.
- Seguidores e conexões não são somados. Convites enviados não contam como aceitos.
- Os dados persistem entre reinícios e podem ser exportados.

## Evolução depois de usar

Adicionar vagas e candidaturas ao fluxo, com distinção entre restrição explícita e informação desconhecida. Depois, considerar extração de descrições, comparação com habilidades comprovadas, preparação de CV e treino de entrevistas.

A IA deve apoiar uma decisão explicada, sem confundir match com probabilidade de contratação. A integração inicial pode analisar texto colado; o endpoint atual apenas envia URLs como texto e ainda não busca seu conteúdo. Importação por link exigirá uma etapa própria de leitura.

Envio de convites, mensagens e candidaturas não faz parte da primeira proposta. O aplicativo organiza as ações, e Lorenzo executa e registra. Coleta periódica de vagas pode ser pensada depois, começando por fontes que ofereçam dados acessíveis ou feeds.

## Decisões ainda abertas

Prioridade entre remoto do Brasil e migração; trilha profissional principal; momento de começar candidaturas; dados do perfil que podem entrar nas comparações; contagens atuais da rede. Essas respostas refinam o rascunho, sem impedir a organização das referências que já foi feita.
