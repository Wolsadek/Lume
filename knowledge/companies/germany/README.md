# Empresas — Alemanha

Lista recuperada da aba **Companies** da planilha **Alemanha.xlsx**, compartilhada pelo usuário.

- [Empresas em CSV](companies.csv): 259 empresas, com as 10 colunas preenchidas da fonte.
- [Registro da extração](source.json): URLs, momento da coleta, contagem e checksum do CSV.
- [Planilha original](https://docs.google.com/spreadsheets/d/1lxucImOXZO6Pp9MDmq_i9hdI2lmvBO--/edit?gid=1398006448#gid=1398006448).

## Conteúdo

Nome, setor, cidade/localidade, marcação de suporte a visto ou relocação, página de carreira, LinkedIn, Glassdoor, Kununu e datas de inclusão e atualização.

Os valores e a ordem foram preservados, incluindo `x`, `not available`, grafias originais e as datas formatadas pela planilha. As 19 colunas finais retornadas pela consulta estavam vazias e foram omitidas.

## Cobertura e verificação

A página HTML inicial continha 99 registros de empresas recuperáveis, além dos cabeçalhos e de uma linha vazia. A interface de consulta de dados do Google retornou 259 registros com status `ok`; os primeiros 99 foram comparados com a página e coincidiram em todas as 10 colunas. O arquivo cobre os registros retornados para a aba indicada, de ABOUT YOU até zooplus SE. Não foi recuperado o arquivo Excel original, sua formatação ou eventuais outras abas.

A coluna `Updated` indica novembro de 2024 para todos os registros. A coleta desta cópia não significa que as informações das empresas foram atualizadas ou verificadas.

`Visa / Relocation Support = x` é uma marcação da fonte que combina visto e relocação. Não confirma sponsorship atual, trabalho remoto do Brasil ou elegibilidade para uma vaga específica. As políticas e os links precisam de verificação posterior.

Esta lista permanece como material de referência; ainda não foi importada no banco da aplicação.
