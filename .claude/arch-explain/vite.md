# Vite (CSS e JS)

## O que é

[Vite](https://vite.dev) é a ferramenta que **transforma o CSS e o JS de `resources/` nos arquivos
que o navegador carrega**. O Laravel já vem integrado a ele pelo `laravel-vite-plugin` e pela
diretiva `@vite` do Blade ([docs](https://laravel.com/docs/13.x/vite)).

No Laminas você provavelmente punha um `style.css` pronto em `public/` e um `<link>` no layout.
Funciona enquanto o CSS é escrito à mão. Aqui o CSS é gerado: o Tailwind lê as classes usadas nas
views e produz só o CSS delas. Os arquivos `.jsx` do React também precisam ser compilados para JS.
Alguém tem de fazer essa tradução: é o Vite.

## Analogia

Uma **cozinha de restaurante com dois modos**:

- **Durante o preparo (`just vite`):** o cozinheiro fica ao lado da mesa. Você muda um tempero
  (edita uma view ou o CSS) e o prato é ajustado na hora, sem trazer outro: a página se atualiza
  sozinha (*hot reload*).
- **Para o serviço (`npm run build`):** os pratos saem prontos e embalados em `public/build`,
  com uma etiqueta (o `manifest.json`) dizendo qual embalagem é qual. Não precisa de cozinheiro
  ligado.

## Como funciona aqui

- **Entradas** (o `input` do `vite.config.js`):
  - `resources/css/app.css`, com o Tailwind 4;
  - `resources/js/app.jsx`, que liga o React pelo Inertia (`inertia.md`).

  Os dois são carregados pelo `@vite` da view raiz `app.blade.php`, a única view de tela que
  sobrou. O e-mail do alerta não usa o Vite.
- **Plugins:**
  - `laravel()`: integra com o Blade;
  - `tailwindcss()`: gera o CSS;
  - `react()`, do `@vitejs/plugin-react`: traduz o JSX e faz o hot reload que preserva o estado
    dos componentes;
  - `inertia({ ssr: false })`, do `@inertiajs/vite`: faz o `createInertiaApp()` achar as
    páginas em `resources/js/Pages` sem configuração. O SSR fica desligado (decisão 4 da etapa 5).
- **`@viteReactRefresh`** vem antes do `@vite('resources/js/app.jsx')` na view raiz. Ele injeta o
  código do hot reload do React; sem o `just vite` rodando, não imprime nada.
- **A diretiva `@vite`** decide sozinha de onde carregar:
  - se existe `public/hot` (criado enquanto o `just vite` roda), aponta para
    `http://localhost:5173`, o servidor de desenvolvimento;
  - senão, lê o `public/build/manifest.json` e aponta para os arquivos compilados, com nomes como
    `app-3f2a9c.css` (o hash muda a cada build, então o navegador nunca usa um cache velho).
- **Em container:** o Vite roda no serviço `node`. O `vite.config.js` escuta em `0.0.0.0:5173`
  para ser alcançado de fora do container e anuncia `localhost` ao navegador (`hmr.host`).
- **`refresh: true`:** recarrega a página quando uma view Blade muda, não só o CSS ou o JS.
- **Celular primeiro:** no Tailwind, a classe sem prefixo vale para toda largura, e `sm:` só a
  partir de 640 px ([responsive design](https://tailwindcss.com/docs/responsive-design)). É um
  `@media (min-width: 640px)` escrito na própria classe. Então `grid-cols-1 sm:grid-cols-2` é
  uma coluna no celular e duas no computador. O alvo do projeto é 375 px, no modo de
  dispositivo do F12. Botões de enviar ocupam a largura toda no celular (`w-full sm:w-auto`), e
  links soltos ganham `py-2` para ficar fácil acertar com o dedo.
- **Quando usar cada um:**
  - mexendo em tela: `just vite` aberto num terminal;
  - só no PHP, sem mudar classes: o build do `just install` basta;
  - mudou classes do Tailwind e não quer o `just vite`: `just npm run build`.

## Pegadinhas

- **Classe do Tailwind nova sem efeito?** Sem o `just vite` rodando, o CSS só é gerado de novo com
  `just npm run build`.
- **Página sem estilo e erros para `localhost:5173`:** o `just vite` foi encerrado de forma
  abrupta e deixou o `public/hot` para trás. Apague o arquivo ou rode `just vite` de novo.
- **Testes não precisam do Vite.** O `TestCase` chama `withoutVite()`, que troca o `@vite` e o
  `@viteReactRefresh` por nada, para não depender do `public/build`. Quem confere se o JSX
  compila é o job `assets` do CI (`ci.md`).
- **Mudou o JSX e nada aconteceu:** sem o `just vite` rodando, gere de novo com
  `just npm run build`.
- **Aviso do `fontaine` ao subir:** o plugin de fontes do skeleton sugere um pacote opcional.
  Não afeta nada.

## Comandos úteis

```bash
just vite              # servidor de desenvolvimento com hot reload (Ctrl+C para parar)
just npm run build     # gera public/build
just npm install       # depois de mudar o package.json
```
