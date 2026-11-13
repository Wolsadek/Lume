# Organizações e modalidades de visto — Reino Unido

Dados recuperados da aba **UK.xlsx** da planilha **UK.xlsx**, compartilhada pelo usuário.

- [Lista em CSV](sponsors.csv): 123.795 registros nas 5 colunas da fonte.
- [Registro da extração](source.json): URLs, momento da coleta, contagens por modalidade, validação e checksum do CSV.
- [Planilha original](https://docs.google.com/spreadsheets/d/1N5uK5t9ps0sSqQ_qI0NkWm5m4McXxz5p/edit?gid=800060537#gid=800060537).

## Conteúdo

| Coluna original | Conteúdo |
| --- | --- |
| Organisation Name | Nome da organização |
| Town/City | Cidade |
| County | Condado/localidade |
| Type & Rating | Tipo e classificação indicados na fonte |
| Route | Modalidade de visto indicada na fonte |

Foram preservados ordem, grafias, espaços nos valores, campos vazios e registros repetidos. Uma organização pode aparecer em diferentes modalidades; não foi feita deduplicação.

Existem 109.954 nomes distintos quando se ignoram apenas os espaços nas extremidades. Essa contagem não identifica empresas por registro legal: grafias diferentes podem representar a mesma organização. Há 105.329 registros com `Route = Skilled Worker`; as contagens de todas as modalidades estão em `source.json`.

## Cobertura e verificação

A consulta de dados do Google retornou 123.795 registros com status `ok`, de ` McMullan Shellfish` até `Zzoomm Plc`. Foi solicitado explicitamente um único cabeçalho (`headers=1`), pois a detecção automática absorvia milhares de registros no cabeçalho.

Os 99 registros de empresas recuperáveis da página HTML inicial foram comparados com o início da consulta nas 5 colunas e coincidiram, desconsiderando espaços nas extremidades apenas na comparação. O CSV foi relido e comparado integralmente com os dados recebidos.

O arquivo cobre os registros retornados para a aba indicada. Não foi recuperado o Excel original, sua formatação ou eventuais outras abas. Não foi identificada uma data de atualização da fonte nas colunas extraídas; a data da coleta não é uma data de verificação das organizações.

A lista é uma referência do material compartilhado, não uma confirmação de licença vigente, vagas abertas, contratação de brasileiros ou disponibilidade atual de sponsorship. Esses dados ainda precisam de verificação posterior.

Os dados permanecem como material de referência e não foram importados no banco da aplicação.
