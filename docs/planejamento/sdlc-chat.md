# SDLC — primeira conversa sobre dados do Lume

## Requisitos e desenho

Uma pessoa autenticada pode pesquisar termos no FreeHire e conversar sobre os resultados, vagas já coletadas, preferências, avaliações, empresas e programas da sua conta. O chat apresenta os links dos dados usados e permite apagar seu histórico. Dados não confirmados continuam desconhecidos; não há ações de cadastro pelo chat nesta etapa.

O servidor seleciona dados limitados do catálogo e da conta autenticada, envia contexto e mensagens recentes ao Ollama configurado e grava a pergunta e a resposta em transação após sucesso. A pesquisa explícita por termos consulta diretamente o FreeHire, armazena até 20 resultados e pode fornecer essa seleção ao chat; ela funciona sem o Ollama. Apenas os termos digitados são enviados ao FreeHire, e os resultados são adicionados ao catálogo compartilhado. Falhas de acesso ao modelo não salvam a pergunta como respondida. As respostas são geradas por IA e precisam de conferência. O contexto externo é tratado como dado não confiável; esta instrução reduz riscos, mas não elimina erros ou injeções.

## Verificação e limites

O build, testes existentes e teste de integração com Ollama simulado verificam a resposta, fontes, histórico, isolamento por conta, exclusão e indisponibilidade. A interface foi conferida no navegador com o serviço simulado. Não havia modelo Ollama real neste ambiente; sua qualidade, desempenho e comportamento ainda precisam ser testados com o modelo escolhido.

Na etapa de pesquisa explícita, foram testadas consultas reais ao FreeHire, persistência e repetição, passagem dos resultados para o chat, falha de IA e uso por contas isoladas. A busca também foi executada pela interface, retornando uma amostra real. A avaliação da qualidade dos resultados e do modelo real continua pendente.

Mensagens e contexto pessoal são enviados ao Ollama configurado, que pode ser um servidor externo. O chat persiste as mensagens no banco; a pessoa pode apagá-las. A aplicação ainda precisa de revisão e reforço de segurança antes de acesso remoto, conforme o SDLC de contas.
