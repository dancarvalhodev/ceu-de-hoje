# Vite (CSS e JS)

## O que é

[Vite](https://vite.dev) transforma o CSS e o JS de `resources/` nos arquivos que o navegador
carrega. O Laravel já vem integrado a ele ([docs](https://laravel.com/docs/13.x/vite)).

Por que precisa disso:

- **O CSS é gerado.** O Tailwind lê as classes usadas nos `.jsx` e produz só o CSS delas.
- **O JSX não roda no navegador.** Precisa ser traduzido para JS comum.

No Laminas, você punha um `style.css` pronto em `public/`. Aqui, alguém precisa montar esse
arquivo: é o Vite.

## Analogia

Uma **cozinha de restaurante com dois modos**:

- **Durante o preparo (`just vite`):** o cozinheiro fica ao lado da mesa. Você muda um tempero
  (salva um `.jsx` ou o CSS) e o prato é ajustado na hora, sem trazer outro. A página se
  atualiza sozinha (*hot reload*).
- **Para o serviço (`just npm run build`):** os pratos saem prontos e embalados em
  `public/build`. Uma etiqueta (o `manifest.json`) diz qual embalagem é qual. Não precisa de
  cozinheiro ligado.

## Como funciona aqui

### Entradas e plugins

O `vite.config.js` tem duas entradas:

- `resources/css/app.css`, com o Tailwind 4;
- `resources/js/app.jsx`, que liga o React pelo Inertia (`inertia.md`).

E quatro plugins:

| Plugin | O que faz |
|---|---|
| `laravel()` | integra com o `@vite` do Blade e carrega as fontes |
| `inertia({ ssr: false })` | faz o Inertia achar as páginas em `resources/js/Pages` |
| `react()` | traduz o JSX e faz o hot reload sem perder o estado |
| `tailwindcss()` | gera o CSS |

A fonte do app, a **Plus Jakarta Sans** (pesos 400, 500, 600 e 800), entra pela opção `fonts` do
`laravel()`, com `bunny('Plus Jakarta Sans', { weights: [...] })`. No build, o plugin baixa os
arquivos da fonte do Bunny Fonts e os copia para `public/build`; a casca os carrega com `@fonts`.
O navegador do usuário só fala com o próprio app (detalhes em `visual.md`). O
`optimizedFallbacks: false` desliga o ajuste da fonte reserva, que exigiria o pacote `fontaine`;
sem ele, o build avisa a cada execução.

### De onde a página carrega

A view raiz `app.blade.php` tem `@viteReactRefresh` e `@vite(...)`. O `@vite` decide sozinho:

- **`just vite` rodando** (existe o arquivo `public/hot`): carrega de `http://localhost:5173`, o
  servidor de desenvolvimento.
- **Sem ele:** lê o `public/build/manifest.json` e carrega os arquivos compilados. Os nomes têm um
  hash (`app-3f2a9c.css`) que muda a cada build, então o navegador nunca usa um cache velho.

O `@viteReactRefresh` liga o hot reload do React. Sem o `just vite`, não imprime nada.

### No container

- O Vite roda no serviço `node`.
- Escuta em `0.0.0.0:5173`, para ser alcançado de fora do container.
- Avisa ao navegador que o endereço é `localhost` (`hmr.host`).

### Celular primeiro

- **No Tailwind, a classe sem prefixo vale para toda largura.** `sm:` só vale a partir de 640 px
  ([responsive design](https://tailwindcss.com/docs/responsive-design)).
- **É um `@media (min-width: 640px)` escrito na própria classe.** `grid-cols-1 sm:grid-cols-2` é
  uma coluna no celular e duas no computador.
- **Alvo:** 375 px, no modo de dispositivo do F12.
- **Padrões do projeto:** botão de enviar na largura toda no celular (`w-full sm:w-auto`) e
  `py-2` em links soltos, para acertar com o dedo.

### Testes

- O Vitest tem configuração própria, o `vitest.config.js` (`testing.md`). Ele não lê o
  `vite.config.js`, porque o plugin `laravel()` se recusa a rodar no CI.
- O Pest não precisa do Vite. O `TestCase` chama `withoutVite()`, que desliga o `@vite`.
- Quem confere se o JSX compila é o job `assets` do CI (`ci.md`).

### Quando usar cada comando

- **Mexendo em tela:** `just vite` aberto num terminal.
- **Mudou o JSX ou uma classe e não quer o `just vite`:** `just npm run build`.
- **Só mexeu no PHP:** nada a fazer.

## Pegadinhas

- **Mudou o JSX ou uma classe do Tailwind e nada aconteceu:** sem o `just vite`, o build não é
  refeito sozinho. Rode `just npm run build`.
- **Página sem estilo e erros para `localhost:5173`:** o `just vite` foi encerrado de forma
  abrupta e deixou o `public/hot` para trás. Apague o arquivo ou rode `just vite` de novo.
- **Aviso do `fontaine` ao subir:** o plugin de fontes sugere um pacote opcional. Não afeta nada.

## Comandos úteis

```bash
just vite              # servidor de desenvolvimento com hot reload (Ctrl+C para parar)
just npm run build     # gera public/build
just npm install       # depois de mudar o package.json
```
