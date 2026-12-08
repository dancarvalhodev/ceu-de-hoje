# Inertia (React dentro do Laravel)

## O que é

[Inertia](https://inertiajs.com/docs/v3) liga o Laravel ao React **sem API**. O controller continua
igual: rota, Form Request, Policy, sessão e redirect. Muda só a resposta: em vez de
`view('locations.create', [...])`, ele devolve `Inertia::render('Locations/Create', [...])`, ou
seja, o nome de um componente React e os dados que ele precisa (as **props**). Quem desenha a
tela é o React, no navegador.

No Laminas, o controller devolve um `ViewModel` com variáveis e um template `.phtml`. Aqui a ideia
é a mesma, mas o "template" é um componente `.jsx`, e as variáveis chegam a ele como props.

Versão usada: **v3** (`inertiajs/inertia-laravel` 3.x, `@inertiajs/react` 3.x, React 19).

## Analogia

**Folheto impresso × ficha preenchida.**

- **Com Blade,** o servidor é uma gráfica: monta e imprime a página inteira (o HTML) e a entrega
  pronta.
- **Com Inertia,** o servidor manda uma **ficha preenchida** (as props, em JSON) com o nome do
  **molde** que deve ser usado (`'Locations/Create'`). O navegador tem os moldes, que são os
  componentes React, e monta a página com eles.
- **Na primeira visita,** o navegador ainda não tem nada. Então o servidor manda também a capa
  (a view raiz `app.blade.php`) e a caixa de moldes (o JS do React, com o menu).

O controller continua sendo quem preenche a ficha. Ele só deixou de imprimir.

## Como funciona aqui

### O caminho de uma página

```
GET /locations/create
  └─ LocationController::create()
       └─ Inertia::render('Locations/Create', ['timezones' => [...], ...])

primeira visita (sem cabeçalho X-Inertia)
  → HTML da view raiz resources/views/app.blade.php, com as props em JSON dentro do <x-inertia::app />
  → o app.jsx lê o JSON e monta resources/js/Pages/Locations/Create.jsx

visitas feitas pelo Inertia (com X-Inertia: true)
  → só o JSON { component, props, url, version }
```

- **Nome do componente = caminho do arquivo.** `'Locations/Create'` vira
  `resources/js/Pages/Locations/Create.jsx`. Quem faz essa busca é o plugin `@inertiajs/vite`, e
  por isso o `app.jsx` só precisa de `createInertiaApp()` sem argumentos
  ([client-side setup](https://inertiajs.com/docs/v3/installation/client-side-setup)).
- **View raiz:** `resources/views/app.blade.php` (nome padrão `app`). É só a casca HTML:
  - `<head>` com `@fonts`, `@viteReactRefresh`, `@vite` do CSS e do `app.jsx` e
    `<x-inertia::head />`;
  - `<body>` só com `<x-inertia::app />`.

  Desde a etapa 6, o menu e a faixa verde são React (`Components/Layout.jsx`), e não mais o
  `<x-layout>` ([server-side setup](https://inertiajs.com/docs/v3/installation/server-side-setup)).
- **Layout padrão:** o `app.jsx` chama `createInertiaApp({ layout: () => Layout })`, que embrulha
  toda página no `Layout`. Ao navegar entre páginas Inertia, só o `children` troca; o menu
  continua montado.
- **Middleware `HandleInertiaRequests`** (gerado por `artisan inertia:middleware`, registrado no
  grupo `web` em `bootstrap/app.php`). Ele:
  - responde com HTML ou com JSON conforme o cabeçalho `X-Inertia`;
  - compartilha com todas as páginas o que estiver no método `share()`
    ([shared data](https://inertiajs.com/docs/v3/data-props/shared-data)). Aqui:
    - `auth.user`, só com o `name`, ou `null`;
    - `flash.status`, a faixa verde;
    - `urls`, os links do menu.

    É o `View::share()` do Inertia, e o React lê com `usePage().props`;
  - entrega os erros de validação da sessão como a prop `errors`;
  - calcula a versão dos assets (abaixo).

### Props

- Tudo que o controller passa vira JSON e chega ao componente: `export default function
  Create({ timezones, location })`.
- **Passe só o necessário.** O model inteiro iria para o HTML da página, inclusive colunas que a
  tela não usa. Por isso o controller usa `$location->only('name', 'latitude', ...)`.
- **URLs também são props.** A regra do projeto é "URL só por `route()`", então o controller manda
  `route('locations.store')` pronto (decisão 6). Pacotes como Wayfinder e Ziggy fazem isso no JS,
  mas não entram nesta etapa.

### Formulários e validação

- O hook `useForm` do `@inertiajs/react` guarda os campos (`data`, `setData`), envia
  (`submit(method, url)`, ou `post(url)` e `put(url)`) e devolve `errors` e `processing`. Mais
  detalhes em `react.md`
  ([forms](https://inertiajs.com/docs/v3/the-basics/forms)).
- **O Form Request não muda.** Se a validação falha, ele redireciona de volta como sempre. O
  Inertia segue o redirect, recebe a mesma página com a prop `errors`, e o `useForm` preenche
  `errors.latitude` e os outros campos. É o que o `@error('latitude')` faz no Blade, só que sem
  recarregar a página.

### Redirect depois de salvar

O `store` responde `redirect()->route('locations.index')->with('status', ...)`, como no Blade:

1. O `useForm` envia `POST /locations` em segundo plano (XHR, como um `fetch()`), com o
   cabeçalho `X-Inertia`.
2. O `store` salva e responde o redirect. O flash é gravado na sessão.
3. O XHR segue o redirect sozinho e pede `GET /locations`, ainda com `X-Inertia`.
4. A lista é uma página Inertia e responde com a ficha (JSON). O `share()` lê o flash, e o
   `Layout` mostra a faixa verde.
5. O Inertia troca só o conteúdo e atualiza a URL. A página não recarrega.

O middleware também troca o `302` por `303` nos `PUT`, `PATCH` e `DELETE`, para que o navegador
siga o redirect com `GET` e não repita o verbo.

**Destino que não é Inertia.** Se o redirect cair numa tela Blade, o passo 4 devolve HTML, e o
Inertia o mostra numa janela modal, como se fosse um erro. A saída é
`Inertia::location($redirect)` ([redirects](https://inertiajs.com/docs/v3/the-basics/redirects)):
responde **409** com o cabeçalho `X-Inertia-Location`, e o Inertia faz `window.location = ...`,
abrindo a tela inteira. O projeto usou isso da etapa 5 até a 2b da etapa 6, enquanto a lista era
Blade. Hoje nenhum controller precisa dele.

### Página sem controller: `Route::inertia()`

`Route::inertia('/', 'Home')` é o `Route::view()` do Inertia: desenha uma página sem controller.
Serve só para props fixas. **Não passe closure nas props** (`fn () => route(...)`): elas ficam nos
`defaults` da rota, e o `route:cache` (que o `php artisan optimize` do deploy roda) não sabe
serializar closure ali. Página que precisa de uma URL montada com `route()`, como o login, ganha
um controller invocável (`LoginPageController`).

### Versão dos assets

O middleware calcula uma versão a partir do `public/build/manifest.json` e a envia em toda
resposta. Depois de um deploy, a versão muda, e uma aba aberta com o JS antigo recebe **409** na
próxima visita do Inertia e recarrega a página inteira. Isso não precisa de configuração.

### Testes

O `assertInertia` confere o componente e as props sem rodar o React
([testing](https://inertiajs.com/docs/v3/advanced/testing)):

```php
$response->assertInertia(fn (Assert $page) => $page
    ->component('Locations/Create')
    ->where('location.timezone', 'America/Sao_Paulo')
);
```

Por padrão, `testing.ensure_pages_exist` falha o teste se o arquivo `.jsx` do componente não
existir. Ele confere o arquivo em `resources/js/Pages`, não o build, então o CI não precisa de
Node para isso. O padrão do pacote é `js/pages`, em minúsculas. Por isso o `config/inertia.php`
existe, só com a chave `pages` apontando para `js/Pages`: sem ele, o teste passaria no Mac (disco
sem distinção de maiúsculas) e falharia no CI (Linux).

## Pegadinhas

- **HTML numa janela modal:** um `<Link>` ou um redirect levou o Inertia a algo que não é página
  Inertia (uma tela Blade, um download). Use `<a>` no link, ou `Inertia::location()` no
  controller. Desde a etapa 6 não há tela Blade, então hoje isso não acontece.
- **Texto do React não aparece no `assertSee`.** O servidor só manda o JSON das props, e quem
  escreve o texto do botão é o React, no navegador. Teste com `assertInertia`.
- **Tudo nas props é público.** Vai no HTML da página. Nada de senha, token ou model inteiro.
- **Página em branco e erro no console do navegador:** nome do componente diferente do caminho do
  arquivo, com diferença de maiúscula e minúscula (`Pages/locations/create.jsx` ≠
  `Locations/Create`).
- **Sem o `just vite` rodando, mudou o JSX e nada aconteceu:** rode `just npm run build`.

## Comandos úteis

```bash
just artisan inertia:middleware      # gera app/Http/Middleware/HandleInertiaRequests.php
just vite                            # hot reload do React
just npm run build                   # gera public/build
just test LocationTest               # testes com assertInertia
```
