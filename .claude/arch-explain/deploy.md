# Deploy (produção na Oracle)

## O que é

Como um push na `master` vira o app no ar:

1. O CI passa (`ci.md`).
2. As imagens de produção são construídas e vão para o GHCR, o registro de imagens do GitHub.
3. O GitHub Actions entra na VM por `ssh` e sobe a versão nova.

A VM é uma máquina ARM "Always Free" da Oracle, só deste app. O Caddy do próprio app atende as
portas 80 e 443 e cuida do HTTPS.

## Analogia

**Marmitas congeladas.**

- **Dev é a cozinha de testes,** com tudo solto na bancada.
- **A imagem de produção é a marmita lacrada,** com o número do lote (o SHA do commit).
- **O GHCR é o frigorífico.**
- **O Actions é o caminhão** que confere, leva e troca a vitrine.
- **A VM é a loja de rua,** com a porta (o Caddy) dando direto para a calçada.
- **Rollback é pôr de volta o lote anterior.**

## Como funciona aqui

### O caminho

```
push na master → deploy.yml
  ├─ testes   → ci.yml (Pint, Larastan, Pest, Vitest e build)
  ├─ imagens  → build alvo prod, push: ghcr.io/dancarvalhodev/ceu-de-hoje-{php,caddy}:<sha>
  └─ publicar → copia o compose.prod.yaml; na VM: pull, up -d --wait, prune

internet → caddy (80/443, HTTPS automático) → php-fpm
```

### A VM

- **Criada com** `infra/cloud-init.yaml`: Docker, usuário `deploy`, portas 80 e 443 abertas e a
  pasta `/srv/ceu-de-hoje`. O roteiro está em `docs/deploy.md`.
- **Projeto Compose `ceu-prod`,** com `caddy`, `php`, `queue`, `scheduler`, `mysql` e `redis`. Só
  o `caddy` abre portas para fora.
- **`.env` do servidor:** `/srv/ceu-de-hoje/.env`, criado à mão. Leva `APP_KEY`, `APP_URL` com
  `https://`, senhas do MySQL e `RESEND_API_KEY`.

### Dev × produção

O mesmo `Dockerfile` tem dois alvos, `dev` e `prod`:

| | Dev | Produção |
|---|---|---|
| Código | montado da sua máquina | dentro da imagem |
| Composer | com pacotes de dev | `--no-dev --optimize-autoloader` |
| Assets | `just vite` ou `just npm run build` | gerados na imagem, por um estágio Node 24 |
| Xdebug | sim | não |
| HTTPS | não | sim, pelo Caddy |
| E-mail | Mailpit | Resend |

### Um Caddyfile para os dois

- **O endereço do site vem de `SITE_ADDRESS`.** Em dev é `:80`, HTTP puro. Em produção é o
  domínio.
- **Com um domínio, o Caddy pede e renova o certificado** na Let's Encrypt sozinho.
- **O healthcheck chama `/up`,** a rota de saúde do Laravel. Assim testa o PHP junto.
- **`encode zstd gzip`:** o Caddy comprime as respostas para quem aceita. O `app.js` cai de
  360 KB para cerca de 112 KB na rede.
- **Cabeçalhos de segurança** (bloco `header`): HSTS (o navegador só volta por HTTPS),
  `nosniff`, `Referrer-Policy` e `frame-ancestors 'self'` (outro site não põe o app num
  `iframe`). Em dev, sem HTTPS, o navegador ignora o HSTS.

### A subida de cada container PHP

1. `php artisan optimize`: config, rotas e views em cache
   ([docs](https://laravel.com/docs/13.x/deployment#optimization)).
2. Só no `php`: `migrate --force`. O `--force` responde ao "tem certeza?" que o Laravel faz em
   produção.
3. O processo: php-fpm, `queue:work` ou `schedule:work`.

- **A migração falhou?** O `php` não sobe, o `up --wait` falha, e o erro fica em `logs php`.
- **Cada deploy cria containers novos.** O worker já sobe com o código novo.

### Laravel em produção

- `APP_ENV=production`, `APP_DEBUG=false` e `LOG_CHANNEL=stderr`. O log aparece no
  `docker compose logs`.
- **`SESSION_SECURE_COOKIE=true`:** o cookie de sessão ganha a marca `Secure` e só viaja por
  HTTPS, nunca numa primeira visita por `http://`.
- **HTTPS sem `trustProxies`:** quem fala com o PHP é o próprio Caddy, e ele já avisa que a
  conexão é `https`. O `trustProxies`
  ([docs](https://laravel.com/docs/13.x/requests#configuring-trusted-proxies)) só seria preciso
  com outro proxy na frente, como um load balancer. Confiar em qualquer um deixaria o cliente
  forjar IP e protocolo pelos cabeçalhos `X-Forwarded-*`.
- **Os links do e-mail saem do `APP_URL`,** porque o Job roda na fila, sem requisição.
- **E-mail pelo Resend** (`MAIL_MAILER=resend`). O Mailable não muda, só o carteiro.

### React depois de um deploy

- **O JSX é compilado duas vezes:** no CI, só para conferir, e na imagem, para valer.
- **Quem estava com a página aberta** fica com o JS antigo. Na próxima navegação, o Inertia vê
  que a versão dos assets mudou e recarrega a página com o JS novo (`inertia.md`).

## Pegadinhas

- **`env()` fora de `config/` devolve `null`** com a config em cache. Use `config()`.
- **Nunca `down --volumes`.** O volume `caddy-data` guarda os certificados, e a Let's Encrypt
  limita quantos emite por semana. O mesmo comando apagaria o banco.
- **DNS antes do primeiro deploy.** O Caddy pede o certificado assim que sobe. Se o domínio ainda
  não aponta para a VM, o pedido falha.
- **Trocar a `APP_KEY` desloga todo mundo.** Gere uma vez e guarde.
- **Mudou o `.env` do servidor?** Recrie os containers (`up -d --force-recreate`).
- **Rollback não desfaz migração.** A imagem volta, o banco não.
- **A primeira imagem no GHCR nasce privada.** A VM não consegue baixá-la até ela ficar pública.

## Comandos úteis (na VM, como `deploy`)

```bash
cd /srv/ceu-de-hoje
docker compose -p ceu-prod -f compose.prod.yaml ps
docker compose -p ceu-prod -f compose.prod.yaml logs -f caddy
docker compose -p ceu-prod -f compose.prod.yaml exec php php artisan about
IMAGE_TAG=<sha-anterior> docker compose -p ceu-prod -f compose.prod.yaml up -d --wait   # rollback
```
