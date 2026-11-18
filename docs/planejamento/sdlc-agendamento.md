# SDLC — agendamento e digest

## Entrega atual

O worker aceita dois agendamentos opcionais, ambos desligados por padrão:

- `SCHEDULED_FREEHIRE_INTERVAL_MINUTES`: cria uma coleta FreeHire normal.
- `DIGEST_PREVIEW_INTERVAL_MINUTES`: prepara o conteúdo do resumo para cada pessoa que deu consentimento.

Os valores precisam ser inteiros de ao menos 60 minutos. Cada tarefa registra uma execução em `scheduler_runs`; a chave por hora evita uma repetição quando o worker reinicia. A coleta conserva a mesma fila, tentativas e registro de execução da atualização manual.

Uma conta pode habilitar “resumo semanal”. O consentimento fica em `notification_preferences`. Quando o gerador roda, salva até 12 vagas ordenadas pelas preferências no `digest_deliveries`, com status `pending_delivery` e unicidade por usuário/período. Nenhum provedor SMTP foi adicionado e nenhum e-mail é enviado nesta entrega.

## Entrega de e-mail

O worker pode chamar a entrega em intervalos configuráveis. A API usa `SMTP_URL` e `SMTP_FROM`, ambos somente no ambiente do servidor. Sem os dois valores, a execução é registrada como ignorada e nenhuma mensagem sai. Com SMTP configurado, cada digest pendente é enviado para o e-mail da própria conta, marcado `sent` somente depois da resposta do transporte e registrado como `failed` em caso de erro. Há até três tentativas. A conta mostra o histórico e as vagas do digest.

O transporte SMTP não foi conectado a uma caixa externa neste repositório: a primeira configuração precisa usar endereço de teste controlado. O HTML do digest escapa valores que vieram das fontes.

## Limites

O resumo contém resultados que estavam no catálogo quando foi gerado. Não garante que continuem abertos, que aceitem a localização da pessoa ou que sejam uma recomendação de contratação.
