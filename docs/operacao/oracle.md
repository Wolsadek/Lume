# Operação no Oracle Cloud

## Antes de publicar

1. Aponte um domínio para o IP público da instância e abra somente TCP 80, 443 e SSH na lista de segurança da Oracle e no firewall do sistema.
2. Copie `.env.oracle.example` para `.env`, gere senhas e token diferentes, e não deixe esse arquivo no Git.
3. Revise a capacidade da VM antes de instalar Ollama. O Lume funciona sem IA; um modelo local pode consumir mais memória que a aplicação inteira.
4. Faça o primeiro backup e teste uma restauração em um volume descartável antes de liberar contas de colegas.

## Subida

No diretório do projeto:

```sh
docker compose -f compose.yaml -f compose.oracle.yaml up -d --build
docker compose -f compose.yaml -f compose.oracle.yaml ps
```

O Caddy recebe HTTP/HTTPS e encaminha para o `web` na rede Docker. PostgreSQL, Redis e a porta do Next continuam sem acesso direto pela internet. O Caddy obtém e renova o certificado quando DNS e portas estiverem corretos.

## Agendamento e e-mail

Defina intervalos no `.env` somente depois de uma coleta manual bem-sucedida. A agenda mínima é 60 minutos. O digest é preparado apenas para quem ativou o consentimento; a entrega exige `SMTP_URL` e `SMTP_FROM`. Comece com uma caixa de e-mail controlada e confira o histórico da conta. Falhas ficam em `failed` e recebem no máximo três tentativas.

## Backup e restauração

Rode diariamente, por exemplo com cron, guardando os arquivos fora da VM:

```sh
./scripts/backup-postgres.sh /var/backups/lume
```

Para testar restauração, use uma instância PostgreSQL descartável. A restauração no banco de produção sobrescreve dados e só deve ser feita após parar os serviços, verificar o arquivo e ter um backup atual.

## Verificações recorrentes

Use `docker compose ... logs -f web worker`, confira disco/uso de memória, atualize imagens e dependências com validação em ambiente separado e rode `npm audit --omit=dev`. Os alertas e certificados dependem da disponibilidade de DNS, SMTP e fontes externas; uma falha não confirma que uma vaga fechou.
