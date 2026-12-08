# Inertia (React dentro do Laravel)

## O que é

[Inertia](https://inertiajs.com/docs/v3) liga o Laravel ao React **sem API**.

- O controller continua igual: rota, Form Request, Policy, sessão e redirect.
- Muda só a resposta. Em vez de `view('sky', [...])`, ele devolve `Inertia::render('Sky', [...])`:
  o nome de um componente React e os dados dele (as **props**).
- Quem desenha a tela é o React, no navegador (`react.md`).

No Laminas, o controller devolve um `ViewModel` com variáveis e um template `.phtml`. Aqui é a
mesma ideia: o template é um componente `.jsx`, e as variáveis chegam como props.

Versão: **v3** (`inertiajs/inertia-laravel` 3.x, `@inertiajs/react` 3.x).

## Analogia

**Folheto impresso × ficha preenchida.**

- **Com Blade,** o servidor é uma gráfica. Imprime a página inteira (o HTML) e a entrega pronta.
- **Com Inertia,** o servidor manda uma **ficha preenchida** (as props, em JSON) e o nome do
  **molde** (`'Sky'`). O navegador já tem os moldes (os componentes React) e monta a página.
- **Na primeira visita,** o navegador ainda não tem nada. Então o servidor manda também a capa
  (a view `app.blade.php`) e a caixa de moldes (o JS do React).

O controller continua preenchendo a ficha. Só deixou de imprimir.

## Como funciona aqui

### O caminho de uma página

```
GET /sky
  └─ SkyController
       └─ Inertia::render('Sky', ['score' => 5, ...])

primeira visita (sem o cabeçalho X-Inertia)
  → HTML da view app.blade.php, com as props em JSON dentro dele
  → o app.jsx lê o JSON e monta resources/js/Pages/Sky.jsx

visitas seguintes (<Link>, router, useForm, com X-Inertia: true)
  → só o JSON { component, props, url, version }
  → o React troca a página; o menu continua montado
```

- **Nome do componente = caminho do arquivo.** `'Locations/Create'` é
  `resources/js/Pages/Locations/Create.jsx`. Quem acha o arquivo é o plugin `@inertiajs/vite`.
- **Maiúsculas importam.** `Locations/Create` não acha `locations/create.jsx`.

### A view raiz

`resources/views/app.blade.php` é a única view Blade de tela. É só a casca HTML:

- no `<head>`: `@fonts`, `@viteReactRefresh`, `@vite` do CSS e do `app.jsx`, `<x-inertia::head />`;
- no `<body>`: só `<x-inertia::app />`, onde o React monta a página.

### O layout de todas as páginas

O `app.jsx` chama `createInertiaApp({ layout: () => Layout })`. Toda página é embrulhada no
`Components/Layout.jsx`, com o menu e a faixa verde. É como se toda view começasse com
`<x-layout>`, sem precisar escrever. Ao navegar, só a página troca.

### Dados de todas as páginas: `share()`

O middleware `HandleInertiaRequests` tem um método `share()`. O que ele devolve chega a **toda**
página ([shared data](https://inertiajs.com/docs/v3/data-props/shared-data)):

- `auth.user`: só o `name`, ou `null` para visitante;
- `flash.status`: a mensagem da faixa verde (`->with('status', ...)`);
- `urls`: os links do menu, montados com `route()`.

É o `View::share()` do Blade. No React, lê-se com `usePage().props` (`react.md`).

O middleware também:

- responde HTML ou JSON conforme o cabeçalho `X-Inertia`;
- entrega os erros de validação como a prop `errors`;
- calcula a versão dos assets (abaixo).

Ele foi gerado com `just artisan inertia:middleware` e está no grupo `web` em `bootstrap/app.php`.

### Props

- **Tudo que vai nas props vira JSON público.** Fica no HTML da página.
- **Mande só o necessário:** `$location->only('id', 'name')`, nunca o model inteiro. O model
  levaria colunas que a tela não usa.
- **Mande números crus.** O componente formata ("5,0", "63%").
- **URLs também são props.** A regra é "URL só por `route()`", então o controller manda
  `route('locations.store')` pronta. O JS nunca escreve uma URL à mão.

### Formulários e validação

- O `useForm` envia o formulário em segundo plano (`react.md`).
- **O Form Request não muda.** Se a validação falha, ele redireciona de volta, como sempre.
- O Inertia segue esse redirect e recebe a mesma página com a prop `errors`. O `useForm` põe as
  mensagens em `errors.latitude` e nos outros campos.
- É o `@error('latitude')` do Blade, sem recarregar a página.

### Redirect depois de salvar

O `store` responde `redirect()->route('locations.index')->with('status', ...)`, como no Blade:

1. O `useForm` envia `POST /locations` em segundo plano, com o cabeçalho `X-Inertia`.
2. O `store` salva e responde o redirect. O flash vai para a sessão.
3. O navegador segue o redirect e pede `GET /locations`, ainda com `X-Inertia`.
4. A lista responde com a ficha (JSON). O `share()` lê o flash, e o `Layout` mostra a faixa verde.
5. O Inertia troca a página e atualiza a URL. Nada recarrega.

Nos `PUT`, `PATCH` e `DELETE`, o middleware troca o `302` por `303`. Assim o navegador segue o
redirect com `GET`, e não repete o verbo.

### Visitas por código

- `<Link>` para links e `router.get` / `router.delete` para ações (`react.md`).
- Toda visita entra no histórico do navegador. O botão voltar funciona.
- O estado que cabe na URL fica na URL. O local da "Céu agora" é `?location=3`, não um `useState`.

### Página sem controller: `Route::inertia()`

- `Route::inertia('/', 'Home')` é o `Route::view()` do Inertia. Desenha uma página sem controller.
- **Só serve para props fixas.** Não passe closure nas props (`fn () => route(...)`).
- **Por quê:** a closure fica guardada na rota, e o `route:cache` do deploy (`php artisan
  optimize`) não sabe guardar closure.
- **Precisa de `route()`?** Use um controller invocável, como o `LoginPageController`.

### Versão dos assets

- O middleware calcula uma versão a partir do `public/build/manifest.json` e a manda em toda
  resposta.
- Depois de um deploy, a versão muda. Uma aba aberta com o JS antigo recebe **409** na próxima
  visita e recarrega a página inteira.
- Não precisa de configuração.

### Testes

O `assertInertia` confere o componente e as props, sem rodar o React
([testing](https://inertiajs.com/docs/v3/advanced/testing)):

```php
$response->assertInertia(fn (Assert $page) => $page
    ->component('Sky')
    ->where('score', 5)
    ->missing('location')
);
```

- **O teste falha se o `.jsx` da página não existir.** Ele confere o arquivo em
  `resources/js/Pages`, não o build. O CI não precisa de Node para isso.
- **`config/inertia.php` existe só para uma chave:** `pages` aponta para `js/Pages`. O padrão do
  pacote é `js/pages`, em minúsculas. Sem a chave, o teste passaria num disco que ignora
  maiúsculas e falharia no CI, que roda em Linux.

## Pegadinhas

- **Texto do React não aparece no `assertSee`.** O servidor só manda o JSON. Quem escreve o texto
  é o React, no navegador. Teste as props com `assertInertia` e o texto com o Vitest.
- **Tudo nas props é público.** Nada de senha, token ou model inteiro.
- **Página em branco e erro no console:** o nome do componente não bate com o caminho do arquivo,
  com diferença de maiúscula.
- **HTML numa janela modal:** um `<Link>` ou um redirect levou o Inertia a algo que não é página
  Inertia, como um download. Use `<a>` comum no link, ou `Inertia::location($url)` no
  controller, que faz o navegador abrir a URL inteira. Hoje todas as telas são Inertia, e nenhum
  controller precisa disso.
- **Mudou o JSX e nada aconteceu:** sem o `just vite` rodando, rode `just npm run build`.

## Comandos úteis

```bash
just artisan inertia:middleware      # gera o HandleInertiaRequests
just vite                            # hot reload do React
just npm run build                   # gera public/build
just test SkyTest                    # testes com assertInertia
```
