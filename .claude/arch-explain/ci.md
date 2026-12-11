# CI (GitHub Actions) e Larastan

## O que é

A cada push e pull request, o GitHub roda o `.github/workflows/ci.yml`. São dois jobs, em
paralelo:

| Job | Passos | Pega |
|---|---|---|
| `tests` | Pint, Larastan, Pest | estilo, erro de tipo, teste quebrado no PHP |
| `assets` | `npm ci`, `npm test` (Vitest), `npm run build` | componente quebrado, JSX que não compila |

**Larastan** é o PHPStan com as regras do Laravel: entende facades, models e relações. A
configuração fica no `phpstan.neon`, no nível 5.

## Analogia

O **controle de qualidade na saída da fábrica**. Toda peça (commit) passa pelas bancadas antes de
seguir. Se uma reprova, o GitHub mostra qual, e o lote fica parado.

## Como funciona aqui

### Job `tests`

- **Sem Docker.** O runner instala o PHP 8.5 com o `shivammathur/setup-php`, com as mesmas
  extensões da imagem. É mais rápido que construir a imagem a cada push.
- **Sem MySQL nem Redis.** O `phpunit.xml` já troca para SQLite em memória e drivers `array`
  (`testing.md`).
- **O `.env` do CI** é o `.env.example` com uma `APP_KEY` nova, só para os cookies e a sessão
  funcionarem.
- **Sem Node.** O `TestCase` chama `withoutVite()`, então o `@vite` não procura o `public/build`.
- **O Larastan olha `app/`, `routes/` e `database/`.** Os testes ficam de fora: o Pest liga o
  `$this` ao `TestCase` só na hora de rodar, e o PHPStan não enxerga isso.

### Job `assets`

- **Node 24,** a mesma versão da imagem de produção, com cache do npm.
- **Só confere.** O build de produção acontece de novo dentro da imagem (`deploy.md`).
- **O Vitest tem configuração própria** (`vitest.config.js`). O `vite.config.js` carrega o plugin
  do Laravel, que se recusa a rodar no CI (`testing.md`).

### CI barra o deploy

O `deploy.yml` chama o `ci.yml` inteiro antes de construir as imagens. Se um job falha, nada vai
para produção.

## Pegadinhas

- **Rode `just cs`, `just stan`, `just test` e `just npm test` antes do push.** São os mesmos
  comandos do CI.
- **Passo `Pint` falhou?** `just cs-fix` corrige. Depois é só commitar.
- **Larastan reclama de propriedade de model** (`$user->name` "não existe")? Resolva com
  `@property` no PHPDoc do model, não baixando o nível.
- **Job `assets` falhou?** Rode `just npm test` e `just npm run build` na sua máquina. O erro
  aparece igual. Se só falhar no CI, simule com
  `docker compose run --rm -e CI=true node npm test`.
- **`npm ci` falhou com "lock file out of sync"?** O `package.json` mudou sem o
  `package-lock.json`. Rode `just npm install` e commite os dois.
- **Um run aparece como "cancelled" no PR?** É esperado. Um push numa branch com PR aberto
  dispara dois runs (`push` e `pull_request`). O grupo de `concurrency` do `ci.yml` deixa só o
  mais novo e cancela o outro. Na `master` nada é cancelado, porque o run é de um deploy.
- **Maiúsculas no nome de arquivo:** o Linux do CI diferencia `Pages` de `pages`. Um disco que não
  diferencia (o padrão no Mac e no Windows) esconde o erro.

## Comandos úteis

```bash
just cs                               # o job tests, na sua máquina:
just stan                             #   Pint, Larastan
just test                             #   e Pest
just npm test                         # o Vitest do job assets
just composer audit                   # vulnerabilidades conhecidas no PHP
just npm audit                        # vulnerabilidades conhecidas no JS
```
