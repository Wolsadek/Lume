# Empresas — casos de sucesso

Dados recuperados da aba **Página1** da planilha **Empresas que casos de sucesso trabalham**.

- [Lista em CSV](companies.csv): 103 registros nas 3 colunas da fonte.
- [Registro da extração](source.json): URLs, contagens, data da coleta e checksum.
- [Planilha original](https://docs.google.com/spreadsheets/d/1yeQgNUbwGz2LjOTTNRHCrX9-JKFopx006Gg2p8CEXrw/edit?gid=0#gid=0).

As colunas são `EMPRESA`, `REMOTO/MIGROU` e `PAÍS`. Existem 69 registros marcados como `Remoto` e 34 como `Migrou`; 63 não têm país preenchido. Existem 96 nomes distintos na fonte, incluindo entradas como `Desconhecido`. Repetições, grafias e países ausentes foram mantidos, sem completar informações por inferência.

A consulta do Google retornou 103 registros com status `ok`. Os 98 registros recuperáveis da página HTML inicial coincidiram com o início da consulta nas 3 colunas. O CSV foi relido integralmente e comparado com os dados recebidos. A cobertura vai de Hybrid Interaction até Stealth; linhas inteiramente vazias da planilha não foram reconstruídas.

Esses são relatos classificados na fonte, não políticas atuais de remoto ou sponsorship. `Migrou` não confirma quem financiou ou patrocinou o visto, e `Remoto` não confirma elegibilidade atual para trabalhar do Brasil. Não há data de atualização nas colunas extraídas; os relatos e as políticas atuais ainda não foram verificados.

Esta planilha também está na pasta **Extra** compartilhada pelo usuário; foi salva uma única cópia dos dados. Não houve importação no banco da aplicação.
