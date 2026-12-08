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
  (a view raiz, com o nosso menu Blade) e a caixa de moldes (o JS do React).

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

### Sair de uma página React para uma tela Blade

É o que acontece ao clicar em "Cadastrar" no formulário React, porque a lista de locais
continua em Blade. O login e o registro, também em React, caem na mesma lista e usam a mesma
saída.

**O jeito antigo (Blade):** o navegador envia o formulário e troca a página inteira pela
resposta. Se a resposta é um redirect para a lista, o navegador abre a lista. Tudo certo.

**Com o Inertia, a página não é trocada.** O `useForm` envia o formulário em segundo plano (XHR,
como um `fetch()` do JS), a página continua na tela, e o Inertia espera receber **outra ficha**
(JSON) para trocar só o conteúdo. Se o `store` continuar como está, acontece isto:

1. O `useForm` envia `POST /locations` em segundo plano, com o cabeçalho `X-Inertia`.
2. O `store` salva e responde `redirect()->route('locations.index')`.
3. O XHR segue o redirect sozinho e pede `GET /locations`.
4. A lista é Blade e responde com a **página impressa** (HTML), não com uma ficha (JSON).
5. O Inertia não sabe montar HTML e mostra a página numa janela modal por cima do formulário,
   como se fosse um erro.

**A saída é avisar o Inertia que o próximo destino não é uma página dele.** É o que faz o
`Inertia::location(url)` ([redirects](https://inertiajs.com/docs/v3/the-basics/redirects)):

1. O `store` salva e responde `Inertia::location($redirect)`, em que `$redirect` é o
   `redirect()->route('locations.index')` de sempre.
2. Como a requisição veio do Inertia, a resposta é **409** com o cabeçalho
   `X-Inertia-Location: /locations`. Quer dizer: "isto não é comigo, vá até lá você mesmo".
3. O Inertia faz `window.location = '/locations'`: o navegador abre a lista de verdade, como um
   clique num link comum, e a página Blade aparece inteira, com o menu.

Numa requisição sem o cabeçalho `X-Inertia`, como as dos testes atuais, o `Inertia::location()`
devolve o próprio `$redirect`.

**E a faixa verde?** O `->with('status', 'Local cadastrado.')` grava o flash na sessão no
momento em que é chamado, então ele continua no `$redirect` antes de passar pelo
`Inertia::location()`:

```php
$redirect = redirect()->route('locations.index')->with('status', 'Local cadastrado.');

return Inertia::location($redirect);
```

O flash vale para a próxima requisição, que é a lista, e o `<x-layout>` mostra a faixa como
sempre.

**Até quando?** Isso só é preciso enquanto a lista for Blade. Quando ela virar React, o `store`,
o `update`, o login e o registro voltam a usar um `redirect()` comum: o Inertia segue o redirect,
recebe a ficha da lista e troca só o conteúdo. O logout já voltou, porque a home virou React.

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

- **HTML numa janela modal depois de salvar:** um controller chamado pelo Inertia redirecionou
  para uma tela Blade. Use `Inertia::location()`.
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
