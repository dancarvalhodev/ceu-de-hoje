# Plano: etapa 5 do cronograma — React do zero

Plano escrito em 2026-12-01, com as decisões do dev tomadas no mesmo dia.

## Objetivo

Instalar Inertia com React no projeto, sem starter kit, e converter o formulário de local
("Novo local" e "Editar local") para React. O botão "Usar minha localização" vira parte do
componente e passa a preencher também o fuso horário, detectado pelo navegador. O resto do app
continua em Blade.

Pronto quando: as telas de criar e editar local são páginas Inertia em React, dentro do mesmo
menu Blade das outras telas; o botão preenche latitude, longitude e fuso; erros de validação
aparecem nos campos; depois de salvar, a lista (Blade) mostra "Local cadastrado."; o
`geolocation.js` saiu; o CI compila o JSX; Pint, Larastan e Pest verdes.

O cronograma divide a etapa em duas sessões:

- **Sessão 1 (1h30), instalar Inertia com React:** etapas 1 a 3.
- **Sessão 2 (2h), converter o formulário e ajustar os testes:** etapas 4 a 6.

## Ponto de partida

- Tudo em Blade com `<x-layout>` (menu, faixa de `session('status')` e `@vite` do CSS e do
  `app.js`).
- Formulário em `locations/_form.blade.php`, incluído por `create` e `edit`; lista de fusos
  montada no Blade com `DateTimeZone::listIdentifiers()`; padrão `America/Sao_Paulo` definido no
  `LocationController::create()`.
- Botão em JS puro (`resources/js/geolocation.js`, importado pelo `app.js`), procurando os
  elementos por `data-geolocation`.
- `store` e `update` fazem `redirect()->route('locations.index')->with('status', ...)`.
- `LocationTest` testa criar, validar, listar, editar, excluir, a Policy e que o formulário
  mostra o texto "Usar minha localização".
- `TestCase` chama `withoutVite()`, porque o CI não tem Node.
- `package.json` com Vite 8, `laravel-vite-plugin` 3 e Tailwind 4; serviço `node` no
  `compose.yaml` (perfil `tools`).
- Produção: o estágio `assets` do `docker/php/Dockerfile` (Node 24) copia `package*.json`,
  `vite.config.js` e `resources/` e roda `npm run build`; a imagem do Caddy copia o `public/` da
  imagem `php`.
- Alteração não commitada no `docker/php/Dockerfile` (PHP pelo `packages.sury.org`). É do dev e
  fica fora deste plano.

## Versões (conferidas na documentação em 2026-12-01)

- **Inertia v3**, lançado em 26/03/2026. O v2 só recebe correções até 26/09/2026.
- **`inertiajs/inertia-laravel` 3.8.0** (22/11/2026), que exige `laravel/framework`
  `^11.35|^12.0|^13.0`. Laravel 13 é compatível.
- **Pacotes npm:** `@inertiajs/react` e `@inertiajs/vite` (v3, compatíveis com Vite 7 e 8),
  `react` e `react-dom` (o v3 exige React 19+) e `@vitejs/plugin-react`.
- **O que muda no v3:**
  - o plugin `@inertiajs/vite` encontra as páginas em `resources/js/Pages`, então o `app.jsx`
    fica só com `createInertiaApp()`;
  - a view raiz usa os componentes `<x-inertia::head />` e `<x-inertia::app />`;
  - o Axios saiu e as requisições usam um cliente HTTP interno;
  - o middleware entra sozinho na lista de prioridade.
- Documentação: https://inertiajs.com/docs/v3. A versão exata de cada pacote é conferida na
  instalação (etapas 2 e 3).

## O que muda por ser Inertia

- **Página Inertia:** o controller devolve `Inertia::render('Locations/Create', [props])` em vez de
  `view(...)`. Na primeira visita, o Laravel devolve a view raiz (`app.blade.php`) com as props em
  JSON, e o React monta a página `resources/js/Pages/Locations/Create.jsx`. Nas visitas feitas pelo
  próprio Inertia, que levam o cabeçalho `X-Inertia`, a resposta é só o JSON.
- **Erros de validação:** o Form Request não muda. Quando a validação falha, ele redireciona de
  volta, e o middleware `HandleInertiaRequests` entrega os erros da sessão ao `useForm` como
  `errors.name`, `errors.latitude` etc.
- **Redirecionar para uma tela Blade:** o `useForm` envia o formulário por XHR. Se o `store`
  redireciona para a lista, que é Blade, o Inertia recebe HTML no lugar de JSON e mostra um erro em
  janela modal. Para evitar isso, `store` e `update` passam a devolver
  `Inertia::location(route('locations.index'))`, que faz o navegador carregar a lista inteira.
  Numa requisição sem `X-Inertia`, como as dos testes atuais, continua um redirect comum. Como
  `Inertia::location()` não tem `->with()`, o flash é gravado por `session()->flash('status', ...)`.
  O comportamento exato no v3 é conferido na etapa 4.
- **Assets:** o `@vite` da view raiz carrega o `app.jsx`. O middleware calcula a versão dos assets
  a partir do `manifest.json`. Depois de um deploy, quem estiver com o JS antigo aberto recebe uma
  recarga completa da página.

## Decisões do dev (2026-12-01)

1. **JSX, não TypeScript.** Segue o `rules/code-style.md`, uma coisa nova por vez.
2. **Menu e faixa de status continuam em Blade.** A view raiz `resources/views/app.blade.php` usa
   o próprio `<x-layout>`, que ganha um slot opcional `head` para o `@viteReactRefresh`, o `@vite`
   do `app.jsx` e o `<x-inertia::head />`. O React desenha só o conteúdo do `<main>`. O layout em
   React fica para a etapa 6.
3. **Testes de componente (Vitest + Testing Library) na etapa 6.** Nesta etapa, só feature tests
   do Pest com `assertInertia`. O botão e o fuso são testados à mão no navegador.
4. **Build sem SSR.** O estágio `assets` já compila o JSX. O CI ganha um passo com Node que roda
   `npm run build`, para que JSX quebrado não chegue ao deploy.
5. **Criar e editar viram React**, com um componente `LocationForm.jsx` usado pelas duas páginas.
   Lista e exclusão continuam em Blade. Saem `_form.blade.php`, `create.blade.php`,
   `edit.blade.php`, `geolocation.js` e `app.js`.
6. **As URLs vão como props.** O controller passa `route('locations.store')` ou
   `route('locations.update', $location)`. Sem Wayfinder nem Ziggy.
7. **Fuso detectado pelo navegador**
   (`Intl.DateTimeFormat().resolvedOptions().timeZone`):
   - em "Novo local", vem preenchido ao abrir a página, com `America/Sao_Paulo` como reserva se o
     fuso do navegador não estiver na lista do PHP;
   - o botão "Usar minha localização" também preenche o fuso, inclusive no editar;
   - a lista de fusos vem do controller (`DateTimeZone::listIdentifiers()`), a mesma usada pela
     regra `timezone` do Form Request.
8. **Fuso inicial sem `useEffect` (2026-12-02).** O `Intl` responde na hora, então o Create passa
   a prop `detectTimezone` e o `LocationForm` já começa o `useForm` com o fuso detectado. Evita
   um render a mais e o pai mexendo no estado do filho. O `useEffect` fica para quando houver
   dado a buscar (etapas 6 e 7).
9. **Flash pelo `RedirectResponse` (2026-12-02).** O `Inertia::location()` do v3 aceita um
   `RedirectResponse`: `store` e `update` montam `redirect()->route(...)->with('status', ...)`
   (que grava o flash na hora) e o passam para `Inertia::location()`. Sem `X-Inertia`, o próprio
   redirect volta, e os testes atuais continuam valendo.
10. **`config/inertia.php` só com `pages` (2026-12-02).** O padrão do pacote procura as páginas
    em `resources/js/pages`, em minúsculas. No Mac o `assertInertia` passaria, mas no CI (Linux)
    não acharia `Pages/`. O config foi publicado e reduzido à chave `pages`
    (`paths` = `js/Pages`, `extensions` = `jsx`); o pacote mescla o resto com `mergeConfigFrom`.

## Regras de sempre

- Sem starter kit. Inertia e React instalados à mão, seguindo a documentação.
- Nada de React fora do formulário de local. Nenhuma biblioteca JS além das listadas em
  "Versões".
- `npm` e `composer` só pelo `just`. Cada `make:*` e cada `inertia:*` usado vai para o relatório.

## Etapas de implementação

### Sessão 1: instalar Inertia com React

1. **Estudar e documentar o Inertia.** Criar `.claude/arch-explain/inertia.md`, com uma
   comparação para quem conhece o Laminas: um controller que devolve "dados + nome da tela" em vez
   de HTML. O arquivo cobre:
   - a ida e volta da primeira visita (HTML) e das seguintes (JSON);
   - a view raiz e o `<x-layout>` (decisão 2);
   - props e props compartilhadas;
   - erros de validação;
   - `Inertia::location()` para sair para uma tela Blade;
   - versão de assets e `assertInertia`.

   Incluir o link de cada seção da documentação. Atualizar o `README.md` da pasta. Sem código.
2. **Lado do servidor.**
   - `just composer require inertiajs/inertia-laravel:^3.0`.
   - `just artisan inertia:middleware`, que gera o `HandleInertiaRequests`, registrado em
     `bootstrap/app.php` com `$middleware->web(append: [...])`.
   - Publicar o `config/inertia.php` (`vendor:publish`) só se for preciso ajustar o caminho das
     páginas para o `testing.ensure_pages_exist`.
   - `<x-layout>` ganha o slot opcional `head`.
   - Criar `resources/views/app.blade.php` com `<x-layout>`, o slot `head` e `<x-inertia::app />`.

   Conferência: `just test`, `just stan` e `just cs` verdes; as telas Blade não mudam.
3. **Lado do navegador.**
   - `just npm install react react-dom @inertiajs/react` e
     `just npm install -D @vitejs/plugin-react @inertiajs/vite`.
   - No `vite.config.js`, entram `react()` e `inertia()`, e o `input` ganha
     `resources/js/app.jsx`.
   - Criar `resources/js/app.jsx` com `createInertiaApp()`.
   - Confirmar que o `withoutVite()` dos testes cobre o `@viteReactRefresh`.

   Conferência:
   - página temporária `Pages/InertiaCheck.jsx` numa rota `Route::inertia()` temporária (o
     recurso das "páginas sem controller", parecido com o `Route::view`);
   - `just vite` e a página aberta no navegador, dentro do menu Blade;
   - o hot reload funciona ao editar o JSX;
   - `just npm run build` sem erros.

   A rota e a página saem na etapa 4 (`! rm` para o dev).

### Sessão 2: converter o formulário e ajustar os testes

4. **Formulário de local em React.**
   - **`LocationController`:**
     - `create` e `edit` devolvem `Inertia::render('Locations/Create' | 'Locations/Edit')` com
       os campos do local (`only('name', 'latitude', 'longitude', 'timezone')`), a lista de
       fusos e a URL de envio;
     - `store` e `update` gravam o flash e devolvem `Inertia::location(...)`;
     - a Policy e os Form Requests não mudam.
   - **`resources/js/Components/LocationForm.jsx`:**
     - `useForm` com os quatro campos e inputs controlados (o botão precisa escrever neles);
     - `errors` embaixo de cada campo;
     - botão desabilitado durante o envio (`processing`);
     - botão "Usar minha localização", que preenche latitude e longitude (6 casas) e o fuso;
     - mensagens em português;
     - mesmas classes do Tailwind de hoje.
   - **`Pages/Locations/Create.jsx` e `Edit.jsx`:** título e o `LocationForm`. O Create detecta o
     fuso ao montar a página, com `useEffect` (decisão 7).
   - **Arquivos que saem** (`! rm` para o dev): `geolocation.js`, `app.js`, `_form.blade.php`,
     `create.blade.php`, `edit.blade.php` e os temporários da etapa 3. Depois disso, o `@vite`
     do `<x-layout>` carrega só o CSS.
   - Fica de fora o `<Head title>`: o `<title>` continua no `<x-layout>`.

   Conferência no navegador, com `just vite` rodando:
   - criar e editar um local;
   - erro de validação aparecendo no campo;
   - botão negado e permitido;
   - fuso detectado;
   - faixa verde na lista depois de salvar.
5. **Testes.** Ajustar o `LocationTest`:
   - `create` e `edit` devolvem as páginas `Locations/Create` e `Locations/Edit` com as props
     certas (`assertInertia`: fusos, URL de envio, valores do local);
   - a página de criar ainda mostra o menu Blade, o que prova que convive com o `<x-layout>`;
   - `store` e `update` com o cabeçalho `X-Inertia` devolvem `409` e o `X-Inertia-Location` da
     lista, e a sessão tem o `status`;
   - sem o cabeçalho, os testes atuais de redirect continuam passando;
   - o teste "Usar minha localização" (`assertSee`) sai, porque o texto agora está no JSX e não
     no HTML do servidor.

   Policy, validação e visitante continuam cobertos. Conferência: `just test`, `just stan` e
   `just cs` verdes.
6. **Build, CI e documentação.**
   - **CI:** o `ci.yml` ganha `actions/setup-node` (Node 24), `npm ci` e `npm run build`.
   - **Imagem de produção:** confirmar que o estágio `assets` não muda (o JSX está em
     `resources/`) com `docker compose -f compose.prod.yaml build`, e que o `public/build` da
     imagem tem o `app.jsx` compilado.
   - **Documentação:**
     - `vite.md`: JSX, `@vitejs/plugin-react`, `@viteReactRefresh` e as entradas;
     - `geolocation.md`: agora no `LocationForm.jsx`, com o fuso;
     - `locations.md`: formulário em React, URLs como props, `Inertia::location`;
     - `testing.md`: `assertInertia`;
     - `deploy.md`: build no CI e versão de assets;
     - `CLAUDE.md` e `docs/PROJETO.md`: a exceção do `geolocation.js` acaba, e o React convive
       com o Blade até a etapa 6;
     - `rules/code-style.md`: menu no `<x-layout>` até a etapa 6.

   Conferência: CI verde no push da branch. O deploy acontece no merge na `master`, pelo dev.

Ao fim de cada etapa, o dev faz commit.

## Fora deste plano

- Layout e menu em React, testes de componente (Vitest) e a tela "Céu agora" em React: etapa 6.
- SSR, TypeScript, Wayfinder e Ziggy.
- Lista e exclusão de locais em React.
- Mapa para escolher o ponto e busca por endereço.

## Progresso

- [x] 1. Estudar e documentar o Inertia — confirmada em 2026-12-02
- [x] 2. Lado do servidor — confirmada em 2026-12-02
- [x] 3. Lado do navegador — confirmada em 2026-12-02
- [x] 4. Formulário de local em React — confirmada em 2026-12-02
- [x] 5. Testes — confirmada em 2026-12-02
- [x] 6. Build, CI e documentação — confirmada em 2026-12-02 (CI verde na `feature/react`)
