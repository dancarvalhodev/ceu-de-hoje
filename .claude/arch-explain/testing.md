# Testes (Pest e Vitest)

## O que é

[Pest](https://pestphp.com) é uma camada sobre o PHPUnit: os testes viram funções (`it()`,
`test()`) em vez de métodos de classe, e as asserções podem ser escritas com `expect()`. Por baixo
continua sendo PHPUnit, com o mesmo `phpunit.xml`.

## Analogia

O PHPUnit é um **formulário com campos fixos** (classe, método `test_...`, `$this->assert...`).
O Pest é o **mesmo formulário preenchido por voz**: você diz "ele retorna sucesso" e o Pest monta a
classe por trás.

## Como funciona aqui

- **`tests/Pest.php`** liga todo teste de `tests/Feature` ao `Tests\TestCase` do Laravel (que
  sobe a aplicação e dá `$this->get()`, `actingAs()`...) e ao trait `RefreshDatabase`. Os de
  `tests/Unit` ficam com o TestCase puro, sem Laravel: rápidos, para classes de `app/Services/`.
- **Banco dos testes:** o `phpunit.xml` troca o MySQL por SQLite em memória, sessão, cache e
  e-mail por drivers `array` e a fila por `sync` (o Job roda na hora). O `.env` de dev não é tocado; os testes não precisam do MySQL.
- **`RefreshDatabase`** roda as migrations uma vez e envolve cada teste numa transação desfeita
  no fim: cada teste começa com o banco vazio
  ([docs](https://laravel.com/docs/13.x/database-testing#resetting-the-database-after-each-test)).
- **`php artisan test`** detecta o Pest e o executa; é o que o `just test` roda.

### Páginas React (Inertia)

O servidor não desenha o HTML das páginas React, só manda as props em JSON. Por isso um
`assertSee('Usar minha localização')` não acha o texto: ele está no JSX. Para essas páginas,
use o `assertInertia`, que confere o componente e as props sem rodar o React
([docs](https://inertiajs.com/docs/v3/advanced/testing)):

```php
use Inertia\Testing\AssertableInertia as Assert;

$response->assertInertia(fn (Assert $page) => $page
    ->component('Locations/Edit')
    ->where('location.name', 'Sítio em Cunha')
    ->where('action', route('locations.update', $location))
);
```

- **`component()`** confere o nome da página e também se o arquivo
  `resources/js/Pages/Locations/Edit.jsx` existe. O caminho procurado vem do
  `config/inertia.php`.
- **`where('location.name', ...)`** entra no array das props com notação de ponto.
- **Para simular um envio feito pelo React**, use `withHeader('X-Inertia', 'true')`, como nos
  testes de redirect do `LocationTest`.
- **O que acontece no navegador** não é coberto pelo Pest. O que os componentes desenham fica com
  o Vitest (abaixo).

### Componentes React (Vitest)

[Vitest](https://vitest.dev) é o "Pest do JavaScript": roda testes em Node, com `test()` e
`expect()`. A [Testing Library](https://testing-library.com/docs/react-testing-library/intro)
desenha o componente num navegador de mentira (o **jsdom**) e procura o texto como o usuário o
veria.

```jsx
test.each([
    [5, '5,0'],
    [7.3, '7,3'],
])('shows %s as %s', (score, expected) => {
    render(<ScoreCard score={score} />);

    expect(screen.getByText(expected)).toBeInTheDocument();
});
```

- **Pest × Vitest:** o Pest confere o que o servidor manda (`assertInertia`, props); o Vitest
  confere o que o componente desenha com essas props ("5,0", "63% iluminada").
- **`test.each`** é o `->with([...])` (dataset) do Pest: o mesmo teste para cada linha.
- **`render()`** desenha o componente; **`screen.getByText()`** acha o elemento pelo texto e
  falha se não achar. **`toBeInTheDocument()`** vem do `jest-dom`, carregado no setup.
- **Teste ao lado do componente:** `Components/ScoreCard.jsx` e `Components/ScoreCard.test.jsx`.
- **Configuração:** o `vitest.config.js` (só o plugin do React, `environment: 'jsdom'` e só os
  `resources/js/**/*.test.jsx`) e o `resources/js/test-setup.js`, que carrega o `jest-dom` e
  desmonta o componente depois de cada teste (`cleanup()`).
- **Por que um arquivo separado do `vite.config.js`:** o Vitest procura o `vitest.config.js`
  primeiro. Se lesse o `vite.config.js`, carregaria o plugin `laravel()`, que se recusa a rodar
  fora do `build` quando a variável `CI` existe, e o GitHub Actions sempre a define. O erro é
  "You should not run the Vite HMR server in CI environments". Para reproduzir aqui:
  `docker compose run --rm -e CI=true node npm test`.
- **Pacotes** (só de desenvolvimento): `vitest`, `@testing-library/react`,
  `@testing-library/jest-dom` e `jsdom`.

## Pegadinhas

- **Variáveis do `phpunit.xml` vencem o `.env`.** Se um teste se comporta diferente do navegador,
  confira ali.
- **SQLite não é MySQL.** Diferenças pequenas (tipos, `ALTER`) podem aparecer; até aqui não
  importam para o CRUD do projeto.
- **`getByText` com dois elementos iguais na tela falha** ("Found multiple elements"). Se isso
  aparecer entre testes, o `cleanup()` do setup não rodou.

## Ideias em aberto (não decididas)

- `Http::preventStrayRequests()` para todos os testes, em `tests/Pest.php`.
- `LOG_CHANNEL=null` no `phpunit.xml`, para os testes não gravarem em `storage/logs`.

## Comandos úteis

```bash
just test                   # tudo
just test "returns a"       # só os testes cujo nome contém o filtro
just npm test               # Vitest: testes dos componentes React
just artisan make:test LocationTest --pest           # feature test
just artisan make:test SkyScoreTest --unit --pest  # unit test
```
