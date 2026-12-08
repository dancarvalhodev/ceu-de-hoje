# Infraestrutura (Docker Compose)

## O que é

O app roda em containers descritos no `compose.yaml` da raiz, sem Sail. `just up` sobe tudo.

| Serviço | Papel |
|---|---|
| `caddy` | servidor web |
| `php` | php-fpm com o código, Artisan e Composer |
| `queue` | worker da fila |
| `scheduler` | agendamento |
| `mysql` | banco |
| `redis` | sessão, cache e fila |
| `mailpit` | caixa de e-mail falsa |
| `node` | só para `just npm` e `just vite` |

## Analogia

Um **restaurante**.

- **O Caddy é o garçom.** Entrega na hora o que já está pronto no balcão (`public/`: CSS, JS,
  favicon) e leva o resto à **cozinha** (o php-fpm).
- **MySQL e Redis são o estoque** nos fundos, sem porta para a rua.
- **O Mailpit é uma caixa de correio falsa.** Tudo que o app "envia" cai ali, e nada sai de
  verdade.

## Como funciona aqui

### Os serviços

| Serviço | Imagem | Porta na sua máquina | Monta |
|---|---|---|---|
| `caddy` | `caddy:2.11.7-alpine` | `APP_PORT` (80) | `public/` (só leitura) e o `Caddyfile` |
| `php` | `docker/php/Dockerfile` (Ubuntu 24.04, PHP 8.5) | nenhuma | o projeto inteiro e o `php.ini` |
| `queue` | a do `php` | nenhuma | igual ao `php` |
| `scheduler` | a do `php` | nenhuma | igual ao `php` |
| `mysql` | `mysql:8.4` | nenhuma | volume `mysql-data` |
| `redis` | `redis:8.4-alpine` | nenhuma | volume `redis-data` |
| `mailpit` | `axllent/mailpit` | 8025 | — |
| `node` | `node:24-alpine` | 5173 | o projeto inteiro |

- **`queue` e `scheduler` usam `extends: php`.** Mesma imagem e volumes, outro comando. É um
  container por processo (`queues-and-mail.md`).
- **O `node` não sobe no `just up`.** Está no profile `tools` e só roda quando você chama
  `just npm` ou `just vite`.

### Como eles se falam

- **O nome do serviço é o endereço.** `DB_HOST=mysql`, `REDIS_HOST=redis`, `MAIL_HOST=mailpit`. A
  rede interna do Compose resolve pelo nome.
- **Um `.env` só.** O Laravel lê o `.env` pelos arquivos de `config/`. O Compose lê o mesmo
  arquivo para preencher `${DB_*}` e `${APP_PORT}`.
- **O `php` espera o banco.** Com `depends_on` e `service_healthy`, ele só sobe quando o MySQL e
  o Redis respondem. Nenhuma receita precisa esperar o banco antes de migrar.
- **Caddy → php-fpm.** O Caddy manda ao fpm o caminho `/var/www/html/public/index.php`. Esse
  caminho precisa existir no container `php`, por isso os dois usam o mesmo.

### Vite no container

O Vite escuta em `0.0.0.0:5173`, para ser alcançado de fora do container, e avisa ao navegador
que o endereço é `localhost` (`vite.md`).

### Dono dos arquivos

- **O problema:** o projeto é montado dentro do container. O usuário que grava um arquivo lá
  dentro vira o dono dele na sua máquina.
- **A solução:** o usuário `www-data` da imagem `php` é criado com o seu uid e gid. O `justfile`
  passa esses números (`HOST_UID` e `HOST_GID`), e o `node` roda com o mesmo uid.
- **Por isso as receitas usam `exec -u www-data`.** Sem isso, o php-fpm não grava em `storage/`
  (erro 500), e o que o Artisan gera fica com dono root.

## Pegadinhas

- **`docker compose exec php ...` à mão entra como root.** Evite para comandos que criam
  arquivos. Use as receitas do `just`.
- **Os containers não sobem sozinhos.** Depois de reiniciar a máquina, rode `just up`.
- **A senha do MySQL só vale na primeira subida.** O usuário é criado quando o volume nasce.
  Mudou `DB_*` no `.env`? `just reset` e `just install`.
- **Mudou o `.env`?** `just artisan config:clear`.
- **Mudou o `Dockerfile`?** `just up` reconstrói a imagem.
- **Mudou o `php.ini` ou o `Caddyfile`?** `docker compose up -d --force-recreate php` (ou `caddy`).
- **Mudou um Job ou o agendamento?** `just restart-workers`.
- **Xdebug não liga sozinho.** Está no modo `trigger`: ligue com o cookie ou o parâmetro
  `XDEBUG_TRIGGER`.
- **O Caddy só enxerga `public/`.** Se um dia houver `storage:link`, o link `public/storage`
  apontaria para o vazio. Será preciso montar mais pastas no Caddy.

## Comandos úteis

```bash
just up | stop | status | logs
just shell                 # sh no php, como www-data
just shell mysql           # sh no mysql (depois: mysql -u ceu_de_hoje -p)
docker compose exec php php -m        # extensões do PHP carregadas
```
