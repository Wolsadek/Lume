# SDLC — acompanhamento manual de empresas e programas

## Requisitos e desenho

Permitir guardar uma empresa sem vagas, programas vinculados, edições anteriores com data e fonte, e uma data editável para pesquisar novamente. Uma edição anterior ou lembrete não confirma uma próxima abertura. Adicionar filtros de modalidade e nível às vagas existentes, sem presumir dados ausentes.

O PostgreSQL guarda empresas, programas e edições em tabelas próprias. O serviço de migração reaplica os scripts de forma segura em bancos existentes. A interface lê e cadastra informações pela API de acompanhamento. Este ambiente ainda não tem autenticação: todos que o acessam compartilham os registros, por isso ele permanece restrito ao uso local.

## Implementação e verificação

A etapa oferece cadastro, alteração do lembrete e visualização da fonte de cada edição. Ela não executa pesquisas automáticas, não confirma vagas abertas e não envia notificações. A implementação de acompanhamento individual depende da etapa de contas.

Validação: build e testes do projeto passaram; em ambiente isolado foram verificados cadastro de empresa sem vaga, programa e edição, alteração de lembrete, rejeição de data impossível e URL inválida, reaplicação das migrações e persistência após reinício do serviço. A tela foi inspecionada no navegador com os registros de teste.
