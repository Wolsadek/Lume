# SDLC — contas e isolamento local

## Requisitos e desenho

Permitir criar conta, entrar e sair. Acompanhamentos, preferências da conta e avaliações de vagas pertencem a cada pessoa; vagas coletadas continuam compartilhadas. Avaliações aceitam motivo e podem ser removidas. Elas são registradas para uso futuro e não alteram recomendações nesta fase.

O PostgreSQL guarda usuários, hashes de senha gerados com scrypt, sessões com hash do token e validade de sete dias, preferências e feedback. Cookie HttpOnly e SameSite=Lax identifica a sessão. Operações autenticadas de alteração exigem origem igual ao host. Consultas e alterações de empresas, programas e edições restringem o proprietário no banco. Scripts de migração preservam registros antigos sem dono, que não são atribuídos automaticamente.

## Verificação e limites

Build e testes existentes passaram. O teste de integração cria duas contas em ambiente descartável, verifica isolamento de preferências, empresas, programas, edições e feedback, rejeição de origem divergente, logout e remoção de avaliação. Foram também verificados login com senha correta e incorreta e preservação de registro antigo sem proprietário. A migração pode ser reaplicada.

É um protótipo local, não uma solução pronta para uso público. Ainda faltam recuperação de senha, proteção contra tentativas de login, HTTPS e revisão de segurança. O ambiente Compose permanece disponível apenas em localhost; `SESSION_COOKIE_SECURE=true` exige HTTPS. Preferências sem conta continuam no navegador e não são migradas automaticamente.
