# Terraform — infraestrutura do Lume na Oracle Cloud

Esta pasta descreve a infraestrutura de uma VM na Oracle Cloud para executar o Lume com Docker Compose. O Terraform cria a rede, o gateway de internet, a rota pública, a lista de segurança, a sub-rede e a instância. Ele **não** publica o código da aplicação nem executa o Compose: depois da criação da VM, essa etapa segue o guia [de operação](../../docs/operacao/oracle.md).

## O que será criado

```text
Internet
  └─ Internet Gateway
      └─ VCN 10.42.0.0/16
          └─ Sub-rede pública 10.42.1.0/24
              └─ VM Oracle Linux
                  └─ Docker Compose: Caddy, web, worker, PostgreSQL,
                     Redis, Prometheus e Grafana
```

As regras expõem somente HTTP (80), HTTPS (443) e SSH (22). Restrinja `admin_cidr` ao IP ou à rede usada pela equipe antes de aplicar.

## Pré-requisitos

1. Conta Oracle Cloud e um compartment disponível.
2. [Terraform](https://developer.hashicorp.com/terraform/install) instalado localmente.
3. Credenciais da API da Oracle configuradas como variáveis de ambiente ou em `~/.oci/config`.
4. Chave SSH pública para acessar a VM.
5. Uma imagem Oracle Linux compatível com a região escolhida.

## Configuração

```sh
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars
# preencha os OCIDs, a região, a imagem e a chave SSH no arquivo criado
terraform init
terraform fmt -check
terraform validate
terraform plan
```

Depois de revisar o plano, aplique manualmente:

```sh
terraform apply
```

O `terraform.tfvars` contém dados da conta e nunca deve ser enviado ao Git. Após o `apply`, use o IP exibido em `public_ip`, conecte por SSH, clone o repositório e siga [docs/operacao/oracle.md](../../docs/operacao/oracle.md).

## Alta disponibilidade e escala

Este código provisiona uma VM para o protótipo e não configura alta disponibilidade. A evolução proposta é executar web e worker como réplicas sem estado atrás de um balanceador, usar PostgreSQL e Redis gerenciados com failover, manter backups externos e monitorar métricas e alertas. A apresentação deve diferenciar essa proposta do ambiente efetivamente demonstrado.
