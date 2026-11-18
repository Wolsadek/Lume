# SDLC — primeira integração FreeHire

## Planejamento e requisitos

Entregar uma amostra de vagas de tecnologia coletada sob demanda do FreeHire, persistida no Lume e acessível na interface. A coleta deve suportar repetição sem duplicar a mesma vaga da mesma fonte, manter os resultados anteriores quando a fonte falha e identificar informações desconhecidas. Busca personalizada, verificação no site oficial, programas recorrentes, chat, contas, agendamento e e-mail permanecem em etapas posteriores.

## Desenho

O usuário solicita uma coleta FreeHire pela interface; a API registra uma execução e a coloca na fila BullMQ. O worker consulta duas pesquisas limitadas da API FreeHire e envia os resultados à API interna. Uma transação atualiza `jobs` por `(source, source_id)` e conclui a execução. A listagem de vagas consulta o PostgreSQL. O serviço `migrate` aplica a tabela a bancos novos e existentes, sem apagar dados.

O coletor usa a API pública do agregador e não verifica diretamente o site do empregador. Localização, remuneração, nível e situação podem estar incompletos ou desatualizados. Ausência de vaga numa coleta ou falha de fonte não altera registros anteriores. A identidade por fonte não resolve duplicatas entre fontes. A entrega da fila mantém as limitações de atomicidade e reconciliação descritas no README.

## Implementação e verificação

- Criar migração reaplicável, coletor com limite de volume e timeout, persistência idempotente e interface para consultar vagas.
- Verificar normalização de campos ausentes, erro da fonte, repetição, build e fluxo integrado usando banco isolado.
- Registrar resultado e limitações no README e no plano de desenvolvimento; não expor dados pessoais ou serviços de desenvolvimento publicamente.

Validação em 14/11/2026: testes unitários e build passaram. Em ambiente Compose isolado, duas coletas reais concluíram com 100 vagas persistidas sem duplicação; a migração reaplicada preservou a tabela, e a listagem e o filtro por texto foram conferidos no navegador. A amostra continha vagas antigas e fora do perfil; relevância e vigência não foram verificadas automaticamente. O ambiente isolado não é a implantação de produção.
