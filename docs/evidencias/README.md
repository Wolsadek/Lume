# Evidências da demonstração

Antes da submissão, esta pasta deve conter registros gerados na mesma execução da demonstração:

- `logs-coleta-demo.txt`: saída de `docker compose logs web worker` após uma coleta de demonstração;
- `dashboard-grafana.png`: captura do dashboard **Lume — Coletas** com métricas reais;
- `catalogo-lume.png`: captura do catálogo após a coleta;
- `fila-aguardando.png`: captura opcional com o worker parado e a coleta aguardando.

## Roteiro reprodutível

1. Suba a stack com `docker compose up -d --build`.
2. Abra Grafana e o Lume.
3. Pare apenas o worker: `docker compose stop worker`.
4. Na aplicação, escolha a fonte **Demonstração** e solicite atualização.
5. Espere o Prometheus consultar as métricas e capture a fila aguardando.
6. Rode `docker compose start worker` e aguarde os dois itens fictícios aparecerem no catálogo.
7. Capture o dashboard e salve os logs com o comando abaixo:

```sh
docker compose logs --no-color web worker > docs/evidencias/logs-coleta-demo.txt
```

Não registre senhas, tokens, cookies ou conteúdo de currículos nas evidências.
