# Lume — propósito e mapa inicial de fontes

## O que queremos transmitir

O Lume é um ponto de partida para quem quer ampliar horizontes e ainda não conhece todas as possibilidades. Reunimos pistas para estudantes e pessoas no início da carreira descobrirem oportunidades, entenderem o que falta confirmar e se prepararem para participar.

A promessa é **ajudar a descobrir e conferir**, não declarar que alguém foi aceito, que uma bolsa está aberta ou que uma pessoa é elegível. O Lume deve valorizar informação verificável, deixar a incerteza clara e conduzir ao responsável oficial pela oportunidade.

## Jornada proposta

1. **Descobrir interesses:** um quiz opcional registra objetivos, momento de vida e preferência de localidade.
2. **Explorar possibilidades:** encontrar bolsas, intercâmbios, eventos, programas, hackathons e oportunidades de carreira. O catálogo atual só contém hackathons da fonte HackHQ.
3. **Entender antes de candidatar:** indicar prazo, público, formato, custo, apoio financeiro, link oficial, fonte e data de verificação, quando confirmados.
4. **Preparar-se:** analisar currículo com consentimento e registrar orientações úteis para apresentar experiência verdadeira.
5. **Acompanhar:** no futuro, salvar oportunidades, registrar próximo passo e receber lembretes.

O quiz atual guarda respostas apenas neste navegador; por enquanto aplica somente o tipo hackathon e preferência online. As demais respostas ainda não determinam elegibilidade.

## Pesquisa de fontes — 10/11/2026

| Fonte | O que oferece | Situação para o Lume |
| --- | --- | --- |
| [Partiu Intercâmbio](https://partiuintercambio.org/bolsas-por-tipo/mobilidade-academica/) | Curadoria brasileira de bolsas, mobilidade, pesquisa e outras experiências. | Referência excelente para conhecer programas. A API WordPress respondeu tecnicamente a uma consulta pontual, mas os [termos de uso](https://partiuintercambio.org/termos-de-uso/) restringem coleta automatizada sistemática e reprodução. Não integrar nem republicar automaticamente sem acordo adequado. Um link para a fonte e pesquisa junto aos organizadores são alternativas. |
| [Erasmus Mundus](https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters) | Catálogo oficial de mestrados internacionais; requisitos e inscrições variam por programa. | Boa fonte oficial para pesquisa; viabilidade técnica e termos de acesso ainda não verificados. Não é uma API confirmada. |
| [EducationUSA Brasil](https://educationusa.org.br/institucional/oportunidades-academicas/) | Orientações e oportunidades voltadas a estudos nos EUA. | Referência oficial relevante; verificar acesso e termos antes de automatizar. Não afirmar que há API pública. |
| [HackHQ](https://github.com/Hack-HQ/hackhq) | Lista comunitária de hackathons com dados estruturados. | Adaptador implementado para prova de conceito. O repositório informa [licença MIT](https://github.com/Hack-HQ/hackhq/blob/main/LICENSE); preservar os avisos exigidos quando aplicáveis e confirmar informações com organizadores. |
| [BadgeUp](https://github.com/Jose-Gael-Cruz-Lopez/BadgeUp) | Catálogo de conferências e caminhos de acesso para estudantes. | Candidata a fonte; conferir condições, formato, elegibilidade e datas. |
| [Greenhouse Job Board API](https://docs.greenhouse.io/job-board.html) | API de vagas por quadro de empresa. | A documentação informa que consultas GET são públicas e não exigem autenticação. Boa candidata para testar vagas de empresas selecionadas; avaliar condições de uso, frequência de acesso e localização. Não é catálogo universal de vagas. |
| [EducationUSA — oportunidades e auxílio financeiro](https://educationusa.state.gov/find-financial-aid) | Lista de bolsas e apoio financeiro para estudos nos EUA. | Fonte para curadoria manual e conferência no organizador; API e condições para coleta automática ainda não verificadas. |

A verificação pontual da resposta da API do Partiu foi feita para avaliar viabilidade técnica; não foi implementada coleta, armazenamento ou reprodução de seus resultados no produto. `robots.txt` permissivo, por si só, não altera os termos da fonte.

## Estratégia para ampliar o radar

Começar com poucas fontes cujas regras de acesso sejam compreendidas. Cada adaptador deve registrar sua origem e última consulta, limitar requisições, preservar dados não informados e relatar falhas sem excluir conteúdo anterior. Para curadorias, armazenar o mínimo autorizado e levar a pessoa ao artigo; sempre que possível conferir critérios diretamente com o organizador. Agente com IA pode sugerir fontes e extrair informações com evidências, mas não substitui permissão de uso ou validação.

Próximo experimento sugerido: selecionar um quadro de empresa na Greenhouse, consultar apenas as vagas publicadas e avaliar quantas são relevantes para estudantes brasileiros. Guardar o link oficial e a data de atualização, e deixar elegibilidade e possibilidade de trabalhar do Brasil como desconhecidas quando a vaga não as explicitar. Para bolsas, começar pela pesquisa manual de programas oficiais e avaliar uma integração separadamente; nenhuma API de bolsas foi confirmada aqui.

## Pendências de produto

- Decidir o recorte para a entrega: oportunidades de graduação e início de carreira, com foco no Brasil e exterior, é uma hipótese inicial.
- Escolher uma fonte de bolsas ou programas que autorize a integração e uma de carreira, além do HackHQ.
- Desenhar como mostrar financiamento, datas e elegibilidade sem transformar ausência de dado em resposta negativa.
- Validar com o grupo o tom de voz, as perguntas do quiz e o valor de sugestões de currículo.
