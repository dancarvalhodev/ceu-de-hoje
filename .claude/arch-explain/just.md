# just (o `justfile`)

## O que é

[just](https://just.systems) é um executor de comandos. Lê o `justfile` da raiz e roda receitas
pelo nome: `just up`, `just test`.

Aqui, ele esconde o `docker compose exec -u www-data php ...` de cada comando. É como um
`Makefile`, só que feito para isso.

## Analogia

O **cardápio de um restaurante**.

- Cada receita é um prato, com uma linha de descrição.
- `just` sozinho mostra o cardápio.
- As receitas que começam com `_` são a cozinha. Conferem se tem gás e ingrediente (`_docker`,
  `_env`, `_running`) antes de servir, e não aparecem no cardápio.

## Como funciona aqui

### As receitas

| Grupo | Receitas |
|---|---|
| ambiente | `install`, `setup`, `up`, `stop`, `status`, `logs`, `shell [serviço]` |
| Laravel | `artisan <args>`, `migrate`, `fresh` (pede confirmação), `tinker` |
| PHP | `composer <args>`, `test [filtro]`, `stan`, `cs`, `cs-fix` |
| front-end | `npm <args>`, `vite` |
| workers | `restart-workers` |
| limpeza | `reset` (pede confirmação) |

### O que cada uma faz por baixo

- **`test`, `stan` e `cs`** rodam `php artisan test` (Pest), `phpstan analyse` (Larastan) e
  `pint --test` (Pint). São os mesmos comandos do CI (`ci.md`).
- **`install`** é uma fila, em ordem: `setup` → `up` → `composer install` → gera a `APP_KEY` se
  estiver vazia → `migrate` → `npm install` → `npm run build`. Se um passo falha, o resto não roda.
- **A `APP_KEY` só é gerada se estiver vazia.** Trocar a chave derruba as sessões e invalida o que
  foi criptografado.

### PHP com `exec`, Node com `run`

- **O `php` fica sempre de pé.** As receitas entram nele com `exec`.
- **O `node` não sobe no `up`.** Cada `just npm` cria um container que some no fim (`run --rm`).
- **`just vite`** usa `--service-ports` para abrir a porta 5173.
- **Tudo como `www-data`,** com o seu uid, para os arquivos gerados serem seus (`infra.md`).

## Pegadinhas

- **`--yes` pula a confirmação.** `just --yes fresh` apaga o banco sem perguntar.
- **`reset` apaga os volumes deste projeto** (banco e Redis), não o Docker da máquina inteira.
- **Cada linha de uma receita é um shell novo.** Uma variável criada numa linha não existe na
  seguinte. Para isso, a receita usa o modo shebang, como a `setup`.

## Comandos úteis

```bash
just                       # o cardápio
just --show install        # o código de uma receita
just --dry-run install     # o que rodaria, sem rodar
just test Location         # só os testes com "Location" no nome
```
