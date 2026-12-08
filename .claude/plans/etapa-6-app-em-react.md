# Plano: etapa 6 do cronograma — o app inteiro em React

Plano escrito em 2026-12-03, com as decisões do dev tomadas no mesmo dia.

## Objetivo

Converter o resto do app para páginas Inertia em React: layout e menu, home, login, registro,
lista e exclusão de locais e a tela "Céu agora", montada com os componentes `ScoreCard`,
`MoonPhase` e `CloudCover`. Os componentes ganham testes com Vitest e Testing Library, e o app
fica usável no celular.

Pronto quando:
- só o e-mail do alerta continua em Blade, além da casca `app.blade.php` que o Inertia exige;
- o menu e a faixa verde são React;
- a tela "Céu agora" troca de local sem recarregar a página;
- `ScoreCard`, `MoonPhase` e `CloudCover` têm testes no Vitest, que roda no CI;
- as telas funcionam numa largura de celular (375 px);
- Pint, Larastan, Pest e Vitest verdes.

Sessões do cronograma:

| Sessão | Tempo | Etapas |
|---|---|---|
| 1. Layout e menu em React | 1h30 | 1 |
| 2. Login, registro e lista de locais | 2h | 2a e 2b |
| 3. Componente ScoreCard | 1h | 3 |
| 4. Componente MoonPhase | 1h | 4 |
| 5. Vitest e Testing Library | 1h30 | 5 |
| 6. Componente CloudCover | 1h30 | 6 |
| 7. Seletor de local com o router do Inertia | 1h | 7 |
| 8. Montar a página "Céu agora" | 1h | 8 |
| 9. Deixar bom no celular | 2h | 9 |

## Ponto de partida

- **Inertia v3 + React 19** instalados na etapa 5. `app.jsx` só com `createInertiaApp()`.
- **Páginas React:** `Locations/Create` e `Locations/Edit`, com o `LocationForm`.
- **Ainda em Blade** (todas com `<x-layout>`): `home`, `auth/login`, `auth/register`,
  `locations/index` e `sky`. O e-mail `mail/good-sky-alert` não usa o layout.
- **View raiz:** `app.blade.php` usa o `<x-layout>`, de onde vêm o menu e a faixa verde.
- **`HandleInertiaRequests`** sem `share()` próprio; só os `errors` do `parent::share()`.
- **`store` e `update`** saem para a lista Blade com `Inertia::location()`.
- **`SkyController`** devolve `view('sky')`:
  - com `score` e `cloudCover` nulos quando o Open-Meteo falha;
  - com a nota formatada no Blade (`number_format`).
- **Testes que leem HTML e vão mudar:** `HomeTest`, `TrustProxiesTest`, `SkyTest`,
  `SkyForecastFailureTest`, e o `assertSee` da lista e do menu no `LocationTest`.
- **CI:** job `tests` (Pint, Larastan, Pest) e job `assets` (Node 24, `npm ci`, `npm run build`).
- **Branch:** `feature/react`.

## A tela "Céu agora" em componentes

Divisão aprovada pelo dev com o Thinking in React:

```
Layout                      menu + faixa verde          ← props compartilhadas
└─ Pages/Sky.jsx            a página                    ← locations, location, score,
   │                                                       cloudCover, moon, skyUrl,
   │                                                       createLocationUrl
   ├─ (sem locais) aviso + link "Cadastrar um local"
   ├─ LocationPicker        o <select> de local         ← locations, selectedId, skyUrl
   ├─ ScoreCard             a nota de 0 a 10            ← score
   ├─ CloudCover            a cobertura de nuvens       ← cloudCover
   └─ MoonPhase             fase e iluminação           ← name, illumination
```

**Estado:**
- a página não tem `useState`;
- o local escolhido mora na URL (`/sky?location=3`), e o servidor é a fonte da verdade;
- nota, nuvens e lua são calculadas no servidor; a nota não é recalculada em JS;
- "7,3" e "63% iluminada" são calculados no componente, ao desenhar.

**`LocationPicker`:** usa um `<select>` não controlado (`defaultValue`). Ao trocar, chama
`router.get(skyUrl, { location: id })`. Controlado pela prop, ele voltaria por um instante ao
local antigo até a resposta chegar.

## Versões

- **Já instalados:** Inertia v3 (`inertiajs/inertia-laravel` 3.8, `@inertiajs/react` 3.11),
  React 19.3 e Vite 8.
- **Novos na etapa 5:** `vitest`, `@testing-library/react`, `@testing-library/jest-dom` e
  `jsdom`. Os quatro entram como dependências de desenvolvimento, e a versão é conferida na
  instalação: o Vitest precisa ser compatível com o Vite 8.
- **Recursos do Inertia v3 usados**, conferidos em `node_modules` em 2026-12-03:
  - o `createInertiaApp` aceita a opção `layout`, um layout padrão para todas as páginas;
  - `<Link>`, `router.get`, `router.delete` e `usePage` vêm do `@inertiajs/react`.

## O que muda por ser tudo Inertia

- **Layout persistente:**
  - O `Layout.jsx` é aplicado a todas as páginas pela opção `layout` do `createInertiaApp`.
  - Ao navegar, só o conteúdo da página troca, e o menu não é redesenhado do zero.
  - Os links do menu usam `<Link>` e fazem visitas Inertia, sem recarregar a página.
- **Casca `app.blade.php`:** o Inertia precisa de uma view Blade raiz. Ela deixa de usar o
  `<x-layout>` e passa a ter o próprio `<html>`, com:
  - `@fonts`;
  - `@viteReactRefresh` e `@vite` do CSS e do `app.jsx`;
  - `<x-inertia::head />` e `<x-inertia::app />`.

  O `components/layout.blade.php` sai quando a última tela Blade sair (etapa 3).
- **Sem `Inertia::location()`:** com a lista em React (etapa 2b), `store` e `update` voltam ao
  `redirect()->route(...)->with('status', ...)` comum. O Inertia segue o redirect e recebe a
  lista como página.
- **Faixa verde:** o `share()` lê `session('status')` em cada resposta. O flash continua
  durando uma requisição.
- **Testes de tela:** o texto das telas passa a estar no JSX.
  - O Pest confere o componente e as props com `assertInertia`.
  - O Vitest confere o que os componentes desenham.

## Decisões do dev (2026-12-03)

1. **Divisão da tela "Céu agora"** como na seção acima. O local fica na URL, sem `useState` na
   página.
2. **Props compartilhadas** (`share()`), lidas no React com `usePage().props`:
   - `auth.user`: só o `name`, ou `null`;
   - `flash.status`;
   - `urls`: as URLs do menu (`home`, `sky`, `locations`, `login`, `register`, `logout`),
     montadas com `route()`.
3. **Logout e exclusão pelo router do Inertia:**
   - logout com `<Link href={urls.logout} method="post" as="button">`;
   - exclusão com `router.delete(location.destroyUrl)` depois de um `window.confirm()` nativo;
   - cada local da lista chega com `editUrl` e `destroyUrl`.

   Sem modal próprio: seria visual novo.
4. **"Previsão indisponível":**
   - o controller manda `score` e `cloudCover` como `null`, como hoje;
   - a página `Sky.jsx` mostra o aviso no lugar do `ScoreCard` e esconde o `CloudCover`;
   - os cards só recebem números.
5. **Vitest no CI desde a etapa 5:** um passo `npm test` no job `assets`, antes do build.
6. **Herdadas da etapa 5:** JSX, sem SSR, URLs como props, sem Ziggy nem Wayfinder.
7. **Visual mínimo:** o Tailwind de hoje, só o suficiente para ficar apresentável. A etapa 8 do
   cronograma aplica um visual novo no app inteiro.
8. **Sem deploy até o fim da etapa 8 do cronograma:** tudo na `feature/react`, sem PR para a
   `master`. Registrado no `CLAUDE.md`.

### Propostas do plano (aprovadas pelo dev em 2026-12-03)

9. **Layout padrão pela opção `layout` do `createInertiaApp`**, em vez de declarar o layout em
   cada página.
10. **Sessão 2 em duas etapas:**
    - 2a: home, login e registro;
    - 2b: lista e exclusão de locais.

    São quatro telas, grande demais para uma conferência só.
11. **"Céu agora" vira Inertia já na etapa 3.** O `ScoreCard` precisa de uma página de verdade
    para ser conferido no navegador. Até a etapa 8:
    - lua e nuvens ficam escritas direto na `Sky.jsx`, e cada etapa extrai o seu componente;
    - o seletor continua um `<form method="GET">` comum, que recarrega a página, até a etapa 7.

    A etapa 8 fecha a página: estado vazio, aviso, revisão das props e testes completos.
12. **Números formatados no componente**, com `toLocaleString('pt-BR')`:
    - "7,3" no `ScoreCard`;
    - "63%" no `MoonPhase`.

    O servidor manda números crus.

13. **Links para telas Blade com `<a>` (etapa 1, 2026-12-03).** Um `<Link>` do Inertia para uma
    tela Blade recebe HTML e o mostra numa janela modal.
    - Enquanto o destino for Blade, o menu usa `<a>` comum. Cada link vira `<Link>` quando a
      tela é convertida (2a, 2b e 3).
    - Pelo mesmo motivo, o `LogoutController` responde `Inertia::location()` até a home virar
      React (2a), e depois volta ao redirect comum.

14. **Login e registro na etapa 2a (aprovada pelo dev em 2026-12-08).**
    - `/login` e `/register` com controllers invocáveis (`LoginPageController` e
      `RegisterPageController`), o plano B da 2a. Uma closure nas props do `Route::inertia()`
      fica nos `defaults` da rota e quebra o `route:cache` do `php artisan optimize` no deploy.
    - `LoginController` e `RegisterController` respondem `Inertia::location()` até a 2b, pelo
      mesmo motivo da decisão 13: o destino, a lista de locais, ainda é Blade. Na 2b voltam ao
      redirect comum.

15. **`CloudCover` só com a porcentagem (2026-12-08).** Sem texto derivado ("Céu limpo",
    "Nublado"): a nota já diz se o céu está bom, e as faixas seriam escolha nossa. Se fizer falta,
    entra no visual novo da etapa 8 do cronograma.

16. **`vitest.config.js` separado (2026-12-08).** O CI falhou no `npm test`: lendo o
    `vite.config.js`, o Vitest carregava o plugin `laravel()`, que aborta fora do `build` quando
    existe a variável `CI`. A configuração de teste saiu do `vite.config.js` para um arquivo
    próprio, só com o plugin do React.

## Regras de sempre

- Sem starter kit; nenhuma biblioteca JS além das listadas em "Versões".
- `npm` e `composer` só pelo `just`. Cada `make:*` e cada instalação vai para o relatório.
- Views Blade que saem vão para o dev como `! rm`.
- Cada etapa termina com Pint, Larastan e Pest verdes, e com o Vitest a partir da etapa 5.
  O `.claude/arch-explain/` é atualizado quando a etapa invalidar o que está escrito.

## Etapas de implementação

### Sessão 1: layout e menu em React

1. **Layout e menu em React.**
   - **`HandleInertiaRequests::share()`:** `auth.user`, `flash.status` e `urls` (decisão 2).
   - **`resources/js/Components/Layout.jsx`:**
     - o menu, com `<Link>`, mostrando "Entrar" e "Criar conta" para visitante e "Céu agora",
       "Meus locais" e "Sair" para quem está logado;
     - o "Sair" como `<Link method="post" as="button">`;
     - a faixa verde a partir de `flash.status`;
     - o `<main>` com a página.
   - **`app.jsx`:** `createInertiaApp({ layout: () => Layout })`.
   - **`app.blade.php`** vira a casca própria, sem `<x-layout>` (seção acima).
   - As telas Blade continuam com o `<x-layout>` até serem convertidas. Até lá o menu existe em
     dois lugares, e os dois precisam bater.
   - **Testes:** a página de criar local recebe `auth.user.name`, `flash.status` e `urls`
     (`assertInertia`).

   Conferência no navegador, em "Novo local" e "Editar":
   - o menu React igual ao Blade;
   - "Sair" funciona;
   - a faixa verde aparece depois de salvar.

### Sessão 2: login, registro e lista de locais

2a. **Home, login e registro.**
   - **Rotas:** `Route::inertia()` para `/`, `/login` e `/register`. A URL de envio vai como prop
     numa closure (`fn () => route('login.store')`), resolvida na hora de desenhar. Se a closure
     não for aceita, um controller invocável.
   - **Páginas:**
     - `Pages/Home.jsx`;
     - `Pages/Auth/Login.jsx` e `Pages/Auth/Register.jsx`, com `useForm` e os mesmos campos e
       mensagens de hoje.
   - **Controllers:** `LoginController` e `RegisterController` não mudam. Conferir que o erro de
     login chega ao `useForm`, e que o redirect depois do login e do registro abre a página
     certa.
   - **Testes:**
     - `HomeTest`: o menu é React, então confere `auth.user` nulo ou com o nome;
     - `TrustProxiesTest`: confere a URL na prop do formulário, não o `action=""` do HTML;
     - `LoginTest` e `RegisterTest` conferem as páginas Inertia.
   - **Saem** (`! rm`): `home.blade.php`, `auth/login.blade.php` e `auth/register.blade.php`.

   Conferência: entrar, sair, criar conta, erro de senha e e-mail repetido no navegador.
2b. **Lista e exclusão de locais.**
   - **`LocationController::index`:** `Inertia::render('Locations/Index')`, com:
     - os locais (`id`, `name`, `latitude`, `longitude`, `timezone`, `editUrl`, `destroyUrl`);
     - `createUrl`.
   - **`Pages/Locations/Index.jsx`:**
     - a lista e o estado vazio;
     - "Editar" com `<Link>`;
     - "Excluir" com `confirm()` e `router.delete` (decisão 3).
   - **`store` e `update`** voltam ao `redirect()->with()` comum; sai o `Inertia::location()`.
     O mesmo vale para `LoginController` e `RegisterController` (decisão 14).
   - **Testes:**
     - a lista mostra só os locais do usuário (`assertInertia`);
     - os dois testes de `409` viram testes de redirect com o flash;
     - Policy e exclusão continuam cobertas.
   - **Sai** (`! rm`): `locations/index.blade.php`.

   Conferência: listar, editar, excluir (aceitando e cancelando o `confirm()`), e a faixa verde
   depois de cada ação.

### Sessão 3: ScoreCard

3. **"Céu agora" em Inertia e o `ScoreCard`.**
   - **`SkyController`:** `Inertia::render('Sky')`, com as props da divisão:
     - `locations` só com `id` e `name`;
     - `location`, `score`, `cloudCover`;
     - `moon` com `name` e `illumination`;
     - `skyUrl` e `createLocationUrl`.
   - **`Pages/Sky.jsx`:**
     - o seletor como `<form method="GET">` provisório;
     - o aviso de previsão indisponível;
     - lua e nuvens escritas direto na página (proposta 11).
   - **`Components/ScoreCard.jsx`** recebe `score` (número) e mostra a nota formatada ("7,3")
     e "de 0 a 10".
   - **Testes:** `SkyTest` e `SkyForecastFailureTest` com `assertInertia`:
     - props certas;
     - `score` e `cloudCover` nulos quando o Open-Meteo falha;
     - local de outro usuário dá 404.
   - **Saem** (`! rm`): `sky.blade.php` e `components/layout.blade.php`, a última tela que usava
     o layout Blade.

   Conferência: a tela com o Open-Meteo de verdade, troca de local pelo formulário e o estado
   sem locais.

### Sessão 4: MoonPhase

4. **`Components/MoonPhase.jsx`.**
   - Recebe `name` e `illumination` (0 a 1) e mostra "Crescente" e "63% iluminada".
   - Sai da `Sky.jsx` o trecho escrito direto.

   Conferência no navegador: nenhuma mudança visível.

### Sessão 5: Vitest e Testing Library

5. **Testes de componente.**
   - **Instalação:** `just npm install -D vitest @testing-library/react @testing-library/jest-dom
     jsdom`.
   - **Configuração:** `vite.config.js` ganha a seção `test` (`environment: 'jsdom'` e um
     arquivo de setup que importa o `jest-dom`); o `package.json` ganha
     `"test": "vitest run"`.
   - **Testes ao lado do componente:** `Components/ScoreCard.test.jsx` e
     `Components/MoonPhase.test.jsx`, cobrindo:
     - a nota com vírgula e uma casa ("5,0", "7,3");
     - nota 0 e 10;
     - o nome da fase;
     - a porcentagem arredondada (0, 0,634 e 1).
   - **CI:** o job `assets` ganha `npm test` antes do build (decisão 5).
   - **Documentação:** seção Vitest no `testing.md`.

   Conferência: `just npm test` verde; mudar um texto do componente e ver o teste falhar; CI
   verde no push.

### Sessão 6: CloudCover

6. **`Components/CloudCover.jsx`.**
   - Recebe `cloudCover` (0 a 100) e mostra só a porcentagem (decisão 15).
   - Sai da `Sky.jsx` o trecho escrito direto.
   - **Teste:** `CloudCover.test.jsx` com 0, 100 e um valor do meio.

### Sessão 7: seletor de local

7. **`Components/LocationPicker.jsx`.**
   - `<select>` não controlado (`defaultValue={selectedId}`).
   - No `onChange`, chama `router.get(skyUrl, { location: id }, { preserveScroll: true })`.
   - Sai o `<form method="GET">` provisório.

   Conferência no navegador:
   - trocar de local sem recarregar, observando na aba Rede do F12 que a resposta é JSON;
   - a URL muda;
   - o botão voltar volta ao local anterior.

### Sessão 8: montar a página

8. **Fechar a "Céu agora".**
   - **`Sky.jsx`** só compõe: estado vazio, `LocationPicker`, aviso ou `ScoreCard`,
     `CloudCover` e `MoonPhase`.
   - **Revisão pelo Thinking in React:** nenhum `useState` na página, e props mínimas (nada de
     model inteiro).
   - **Testes Pest** do `SkyController` completos: dados, falha da previsão, local alheio e sem
     locais.
   - **Documentação:**
     - `inertia.md`: `share()`, layout, `<Link>` e `router`, e o `Inertia::location()` que saiu;
     - `react.md`: `usePage`, componentes de apresentação e estado na URL;
     - `locations.md` e `sky-score.md` com as telas novas;
     - `CLAUDE.md`, `docs/PROJETO.md` e `rules/code-style.md`: só o e-mail em Blade.

### Sessão 9: celular

9. **Deixar bom no celular.** Só layout responsivo, com os breakpoints do Tailwind (`sm:`);
   nada de cor, fonte ou componente visual novo. Alvo: 375 px, o modo de dispositivo do F12.
   - O menu quebra linha sem estourar a largura.
   - Formulários com campos em largura total. O par latitude/longitude vira uma coluna em tela
     pequena.
   - A lista de locais com as ações embaixo do nome.
   - Os cards da "Céu agora" em uma coluna.
   - Alvos de toque com tamanho suficiente.

   Conferência: as telas no modo celular do F12. No celular de verdade, pela rede local
   (`http://<ip-do-mac>`), o botão de localização não funciona, porque a API exige HTTPS fora do
   `localhost`. É esperado.

### Sessão 10: documentação mais clara

10. **Revisar a documentação.** Reescrever os documentos de `.claude/arch-explain/` com o app já
    todo em React. É uma etapa só de texto, sem mudar código.
    - **Português simples:** frases curtas, um assunto por item e nada de jargão sem explicação.
    - **Uma analogia clara por documento**, ligada ao dia a dia ou ao que o dev já conhece (PHP,
      Blade, Laminas).
    - **React primeiro:** `react.md`, `inertia.md`, `vite.md` e `geolocation.md`, com uma ponte
      para PHP ou Blade em cada conceito. Incluir o que surgiu nas conversas: o `&&` lido como
      "então" e o `children` como o `{{ $slot }}`.
    - **Documentos curtos:** cortar detalhe interno que não ajuda no dia a dia (por exemplo, as
      chaves do Redis por dentro e a comparação longa com o PHP-DI).
    - **Atualizar o que a etapa 6 mudou:** menu em React, telas convertidas e a regra de não
      fazer deploy até a etapa 8.
    - **`README.md` da pasta** como índice: assunto → documento.

    Conferência: o dev lê `react.md` e `inertia.md` e diz se ficou claro. O que não ficar, a gente
    reescreve antes de fechar.

    Dividida em três subetapas (decisão do dev em 2026-12-08):
    - **10a. React:** `react.md`, `inertia.md`, `vite.md`, `geolocation.md` e o `README.md` da
      pasta como índice.
    - **10b. Laravel:** `auth.md`, `authorization.md`, `route-model-binding.md`, `locations.md`,
      `sky-score.md`, `http-client.md`, `queues-and-mail.md` e `testing.md`.
    - **10c. Infra:** `infra.md`, `just.md`, `ci.md` e `deploy.md`.

Ao fim de cada etapa, o dev faz commit. Sem PR para a `master` até o fim da etapa 8 do
cronograma.

## Fora deste plano

- Visual novo (cores, tipografia, componentes estilizados): etapa 8 do cronograma.
- Planetas visíveis e `useVisiblePlanets`: etapa 7 do cronograma.
- Modal de confirmação, SSR, TypeScript, Ziggy e Wayfinder.
- `<Head title>` por página: o `<title>` fixo da casca continua.
- Testes de ponta a ponta no navegador (Playwright, Dusk).

## Progresso

- [x] 1. Layout e menu em React — confirmada em 2026-12-08 (commit c6ec255)
- [x] 2a. Home, login e registro — confirmada em 2026-12-08
- [x] 2b. Lista e exclusão de locais — confirmada em 2026-12-08
- [x] 3. "Céu agora" em Inertia e o ScoreCard — confirmada em 2026-12-08
- [x] 4. MoonPhase — confirmada em 2026-12-08
- [x] 5. Vitest e Testing Library — confirmada em 2026-12-08
- [x] 6. CloudCover — confirmada em 2026-12-08
- [x] 7. Seletor de local — confirmada em 2026-12-08
- [x] 8. Fechar a "Céu agora" — confirmada em 2026-12-08
- [x] 9. Deixar bom no celular — confirmada em 2026-12-08
- [x] 10a. Documentação mais clara: React — confirmada em 2026-12-08
- [x] 10b. Documentação mais clara: Laravel — confirmada em 2026-12-08
- [x] 10c. Documentação mais clara: infra — confirmada em 2026-12-08
