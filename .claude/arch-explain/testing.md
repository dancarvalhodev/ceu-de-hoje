# Testes (Pest e Vitest)

## O que é

Dois testadores, um para cada lado do app:

- **[Pest](https://pestphp.com)** testa o PHP: rotas, controllers, serviços, Jobs. É uma camada
  sobre o PHPUnit, com o mesmo `phpunit.xml`.
- **[Vitest](https://vitest.dev)** testa os componentes React: o que eles desenham com cada prop.

## Analogia

O PHPUnit é um **formulário com campos fixos**: classe, método `test_...`, `$this->assert...`. O
Pest é o **mesmo formulário preenchido por voz**: você diz "o dono vê a nota do seu local", e o
Pest monta a classe por trás.

O Vitest é o mesmo formulário, falado em JavaScript.

## Como funciona aqui

### Pest

```php
test('a location of another user returns 404', function () {
    $user = User::factory()->create();
    $neighbor = Location::factory()->create();

    $this->actingAs($user)->get(route('sky', ['location' => $neighbor->id]))->assertNotFound();
});
```

- **Teste é uma função** (`test()`), não um método de classe.
- **`tests/Feature`:** sobem o Laravel. Têm `$this->get()`, `actingAs()` e banco limpo a cada
  teste. Para rotas, controllers e Jobs.
- **`tests/Unit`:** não sobem o Laravel. Rápidos, para classes de `app/Services/` sem
  dependências, como o `SkyScore`.
- **Quem liga isso** é o `tests/Pest.php`. Para todo teste de `tests/Feature`, ele aplica o
  `TestCase`, o `RefreshDatabase` e um `beforeEach` com `Http::preventStrayRequests()`: uma
  chamada HTTP sem `Http::fake()` derruba o teste, em vez de ir para a internet.
- **`->with([...])` (dataset):** o mesmo teste roda para cada linha. O `SkyScoreTest` usa para a
  tabela de notas.

### O ambiente dos testes

O `phpunit.xml` troca os serviços de dev por versões em memória:

| Serviço | Em dev | Nos testes |
|---|---|---|
| Banco | MySQL | SQLite em memória |
| Sessão e cache | Redis | `array` |
| Fila | Redis | `sync` (o Job roda na hora) |
| E-mail | Mailpit | `array` |
| Log | `storage/logs` | `null` (descartado) |

- **Os testes não precisam do MySQL nem do Redis,** e não mexem nos dados de dev.
- **`RefreshDatabase`:** cada teste começa com o banco vazio
  ([docs](https://laravel.com/docs/13.x/database-testing#resetting-the-database-after-each-test)).
- **Nada de rede:** `Http::fake()`, `Mail::fake()`, `Queue::fake()` (`http-client.md`,
  `queues-and-mail.md`).
- **Dados de teste** vêm das factories: `Location::factory()->for($user)->create()`.
- **Log descartado não impede conferir o log.** O `Log::spy()` troca o logger inteiro, então o
  `SkyForecastFailureTest` confere o `Log::warning` mesmo com o canal `null`.

### Dados de demonstração: o seeder

O `DatabaseSeeder` ([docs](https://laravel.com/docs/13.x/seeding)) cria o usuário demo
(`demo@example.com`, senha `password`) com três locais públicos: São Paulo, San Pedro de Atacama
(céu quase sempre limpo) e Londres (muitas vezes nublada).

- **Seeder é o `INSERT` de dados iniciais**, só que em PHP e com os models: `just artisan db:seed`
  roda o `run()`.
- **Roda de novo sem duplicar:** `firstOrCreate()` procura pelo e-mail (e pelo nome do local) e só
  cria o que falta.
- **Grava no banco de dev**, não no de teste. O `DatabaseSeederTest` chama `$this->seed()`, que
  roda o mesmo seeder no SQLite em memória.

### Páginas React no Pest: `assertInertia`

O servidor não desenha o HTML das páginas React. Ele só manda as props em JSON. Por isso o
`assertSee('Usar minha localização')` não acha o texto: ele está no JSX.

Para essas páginas, confira o componente e as props
([docs](https://inertiajs.com/docs/v3/advanced/testing)):

```php
$response->assertInertia(fn (Assert $page) => $page
    ->component('Locations/Edit')
    ->where('location.name', 'Sítio em Cunha')
    ->missing('score')
);
```

- **`component()`** confere o nome da página e se o arquivo `.jsx` existe.
- **`where('location.name', ...)`** entra nas props com notação de ponto.
- **`missing('score')`** confere que a prop não foi mandada.
- **Para simular um envio feito pelo React,** use `withHeader('X-Inertia', 'true')`.

### Componentes React: Vitest

```jsx
test.each([
    [5, '5,0'],
    [7.3, '7,3'],
])('shows %s as %s', (score, expected) => {
    render(<ScoreCard score={score} />);

    expect(screen.getByText(expected)).toBeInTheDocument();
});
```

- **`render()`** desenha o componente num navegador de mentira (o jsdom).
- **`screen.getByText()`** acha o elemento pelo texto, como o usuário o veria. Falha se não achar.
- **`toBeInTheDocument()`** vem do pacote `jest-dom`.
- **`test.each`** é o `->with([...])` do Pest.
- **`within(elemento)`** procura só dentro daquele elemento. O `PlanetList.test.jsx` usa para
  conferir que "a olho nu" está no item de Júpiter, e não em outro.
- **O teste fica ao lado do componente:** `ScoreCard.jsx` e `ScoreCard.test.jsx`.
- **Menos o teste de página.** O plugin do Inertia (`@inertiajs/vite`) acha as páginas por um
  glob em `resources/js/Pages/**/*.jsx`, e um `Index.test.jsx` ali entraria no build como se fosse
  uma página, com a Testing Library junto. Por isso os testes de página ficam em
  `resources/js/tests/Pages/` (`tests/Pages/Locations/Index.test.jsx`).

**Pest × Vitest:** o Pest confere o que o servidor manda (as props). O Vitest confere o que o
componente desenha com elas ("5,0", "63% iluminada").

### Hooks e contas com data: `renderHook` e `vi.setSystemTime`

```js
vi.useFakeTimers({ toFake: ['Date'] });
vi.setSystemTime(new Date('2025-01-13T18:00:00Z'));

const { result } = renderHook(() => useVisiblePlanets(-23.55, -46.63));
```

- **`vi.setSystemTime()`** para o relógio numa data fixa: `new Date()` passa a devolver essa data.
  É o `$this->travelTo()` do Laravel. Precisa do `vi.useFakeTimers()` antes e do
  `vi.useRealTimers()` no `afterEach`.
- **`renderHook()`** roda o hook dentro de um componente de mentira. Hook não pode ser chamado
  solto, fora de um componente. O valor devolvido fica em `result.current`.
- **Valores de referência com tolerância.** `lib/visiblePlanets.test.js` compara o resultado com o
  JPL Horizons da NASA, aceitando uma diferença pequena (0,5° na altura). Duas fontes nunca dão
  o mesmo número até a última casa.

### Componente que usa o Inertia: `vi.mock`

O `Layout` chama `usePage()` e desenha `<Link>`, que só funcionam dentro de um app Inertia de
verdade. O `Layout.test.jsx` troca o pacote inteiro por uma versão de mentira:

```js
vi.mock('@inertiajs/react', () => ({
    usePage: vi.fn(),
    Link: ({ href, className, children }) => <a href={href} className={className}>{children}</a>,
}));

usePage.mockReturnValue({ url: '/sky', props: { score: 8.4, ... } });
```

- **`vi.mock`** é o `Http::fake()` do Vitest, só que para um módulo JS: todo `import` daquele
  pacote recebe a versão do teste.
- **`vi.fn()` + `mockReturnValue`** define o que o `usePage()` devolve em cada teste, como um
  `Http::fake([...])` com a resposta de cada cenário.

### Clique, troca e espera: `fireEvent` e `waitFor`

- **`fireEvent.click(botão)` e `fireEvent.change(select, { target: { value: '2' } })`** disparam
  o evento como se o usuário clicasse ou escolhesse. É o `$this->post(...)` do lado do React.
- **`waitFor(() => expect(...))`** repete a conferência até ela passar (ou o tempo acabar). Serve
  quando o componente espera uma `Promise`, como a confirmação do SweetAlert2 no
  `Locations/Index.test.jsx`.
- **Um `useForm` de mentira:** o `LocationForm.test.jsx` troca o `useForm` do Inertia por uma
  versão mínima com `useState`, só para ver os campos mudarem. Como o `vi.mock` roda antes dos
  `import`, o React entra por `await import('react')` dentro da fábrica.
- **Geolocalização de mentira:** o jsdom não tem `navigator.geolocation`. O teste o cria com
  `Object.defineProperty` e escolhe se a posição chega ou se a permissão é negada.

### Configuração do Vitest

- **`vitest.config.js`:** o plugin do React, o ambiente `jsdom` e só os arquivos
  `resources/js/**/*.test.jsx` e `*.test.js` (testes sem JSX, como os do hook e da `lib/`).
- **`resources/js/test-setup.js`:** carrega o `jest-dom` e desmonta o componente depois de cada
  teste (`cleanup()`).
- **Por que não usar o `vite.config.js`:** ele carrega o plugin `laravel()`, que se recusa a rodar
  quando a variável `CI` existe. O GitHub Actions sempre a define, e o erro é "You should not run
  the Vite HMR server in CI environments". Para reproduzir aqui:
  `docker compose run --rm -e CI=true node npm test`.

## Pegadinhas

- **O `phpunit.xml` vence o `.env`.** Teste se comporta diferente do navegador? Confira ali.
- **SQLite não é MySQL.** Pode haver diferenças pequenas de tipos. Até aqui não fizeram falta.
- **`getByText` falha com dois elementos iguais na tela** ("Found multiple elements"). Se isso
  aparecer entre testes, o `cleanup()` do setup não rodou.

## Comandos úteis

```bash
just test                                          # Pest, tudo
just test SkyTest                                  # só os testes com esse nome
just npm test                                      # Vitest
just artisan make:test LocationTest --pest         # feature test
just artisan make:test SkyScoreTest --unit --pest  # unit test
```
