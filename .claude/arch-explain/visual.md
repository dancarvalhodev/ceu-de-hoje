# Visual "Crepúsculo em gradiente"

## O que é

O visual do app inteiro desde a etapa 8 do cronograma:

- fundo em gradiente de crepúsculo, que na "Céu agora" muda de cor conforme a nota;
- cartões de vidro fosco;
- fonte Plus Jakarta Sans;
- ícones de traço fino, em SVG próprio.

Tudo sai do Tailwind 4: as cores, a fonte e os raios viram **tokens** no `resources/css/app.css`.

## Analogia

**As variáveis de um template de e-mail marketing.** Você define uma vez `{cor_primaria}` e
`{raio}` e usa o nome em todo lugar. Trocar o tom do laranja é mudar uma linha, não caçar
`#C2552E` em quarenta arquivos. No Tailwind 4, o `@theme` é essa lista de variáveis, e cada uma
vira uma classe pronta (`bg-dusk-night`, `rounded-card`).

## Como funciona aqui

### Tokens (`@theme` no `app.css`)

| Token | Valor | Classe gerada |
|---|---|---|
| `--color-dusk-orange` | `#C2552E` | `bg-dusk-orange`, `text-dusk-orange`... |
| `--color-dusk-plum` | `#8A3A7E` | `bg-dusk-plum`... |
| `--color-dusk-indigo` | `#3B2A78` | `bg-dusk-indigo`... |
| `--color-dusk-night` | `#141A40` | `bg-dusk-night`... |
| `--color-mist` | `#F3E8FF` | `text-mist` (texto secundário, só dentro do vidro) |
| `--color-haze` | `#E4E1F5` | `text-haze` (texto secundário, só dentro do vidro) |
| `--radius-card` | 24 px | `rounded-card` |
| `--radius-field` | 12 px | `rounded-field` |
| `--font-sans` | Plus Jakarta Sans + fontes do sistema | `font-sans` (padrão do `<body>`) |

O `@theme` é do Tailwind 4 ([docs](https://tailwindcss.com/docs/theme)): cada variável com o
prefixo certo (`--color-`, `--radius-`, `--font-`) gera as classes sozinha. No Tailwind 3 isso
ficava no `tailwind.config.js`.

### A fonte

- `bunny('Plus Jakarta Sans', { weights: [400, 500, 600, 800] })` no `vite.config.js`.
- O plugin de fontes do `laravel-vite-plugin` **baixa a fonte no build** e a coloca em
  `public/build`, com hash no nome. A casca carrega com `@fonts`.
- O navegador nunca fala com o Bunny nem com o Google: a fonte vem do próprio app.

### Vidro fosco (`@utility glass`)

```css
@utility glass {
    border: 1px solid rgb(255 255 255 / 0.18);
    background-color: rgb(20 16 48 / 0.75);

    @supports (backdrop-filter: blur(14px)) or (-webkit-backdrop-filter: blur(14px)) {
        background-color: rgb(20 16 48 / 0.42);
        backdrop-filter: blur(14px);
    }
}
```

- `@utility` cria uma classe própria (`class="glass"`) que aceita as variantes do Tailwind
  (`sm:glass`, `hover:glass`) ([docs](https://tailwindcss.com/docs/adding-custom-styles#adding-custom-utilities)).
- **Fallback primeiro:** o fundo começa mais opaco (0,75). Só quando o navegador sabe desfocar, o
  `@supports` troca para o vidro claro do mockup (0,42) com o blur. Sem blur, o vidro claro
  deixaria o laranja passar e o texto perderia contraste.
- O Tailwind só coloca a classe no CSS final quando ela aparece em algum arquivo. Até a etapa 3,
  nenhum componente usa `glass`.

### O fundo pela nota

```
Layout.jsx
├─ <div aria-hidden fixed -z-10>   três camadas empilhadas, uma por faixa
│    sky-good | sky-fair | sky-poor   só a da faixa atual com opacity-100
├─ menu
└─ <main>

faixa = skyBand(usePage().props.score)   (resources/js/lib/skyBand.js)
```

| Faixa | Nota | Gradiente (`@utility` no `app.css`) |
|---|---|---|
| `good` | 7 ou mais, ou sem nota | `#C2552E` → `#8A3A7E` → `#3B2A78` → `#141A40` (o mockup) |
| `fair` | 4 a 6,9 | `#7A4A8E` → `#4F3A86` → `#2E2A6A` → `#141A40` |
| `poor` | abaixo de 4 | `#4B5568` → `#353D55` → `#1E2438` |

- **O `Layout` lê a nota das props da página.** O `usePage().props` traz as props da página
  atual, não só as compartilhadas. Só a "Céu agora" manda `score`; nas outras telas ele não
  existe e a faixa é `good`. Nenhum estado novo, nenhum evento entre página e layout.
- **Por que três camadas:** o CSS não anima a troca de um gradiente por outro. Com uma camada por
  faixa, trocar de faixa é trocar a `opacity`, que o navegador anima em 600 ms
  (`transition-opacity duration-600`).
- **"Reduzir movimento":** `motion-reduce:transition-none` desliga a animação quando o sistema
  pede `prefers-reduced-motion`. A troca fica instantânea.
- **O menu** marca a página atual com a pílula de vidro escuro e `aria-current="page"`. Quem
  decide é o `MenuLink`: compara o caminho do link com o `usePage().url`. "Meus locais" também
  fica ativo em `/locations/3/edit`.

### Os cartões da "Céu agora"

- **Todo cartão é `glass rounded-card`,** com título pequeno em `text-mist` ou `text-haze` e o
  valor em branco.
- **`ScoreCard`:** nota em `text-[104px] font-extrabold tracking-[-0.04em] leading-none`, "de 10"
  embaixo e o selo em pílula (`rounded-full bg-white/15`) com o texto da faixa, vindo da mesma
  `skyBand` do fundo.
- **`CloudCover` e `MoonPhase`:** ícone, rótulo, valor grande e uma linha de detalhe. Lado a lado
  (`grid-cols-2`) mesmo no celular, como no mockup.
- **`PlanetList`:** o aviso de estimativa num bloco `bg-white/10` dentro do vidro; os planetas não
  visíveis em `text-white/60`, que ainda passa no AA sobre o vidro escuro.
- **`LocationPicker`:** o `<select>` em `rounded-field` com fundo `bg-white/10`. As `<option>`
  levam `bg-dusk-night`, porque a lista aberta usa o fundo do sistema e o texto branco sumiria.

### Formulários e as outras telas

Home, login, registro, lista e formulário de local ficam num cartão `glass rounded-card`. Os
campos e botões usam três classes próprias do `app.css`, feitas com `@utility` + `@apply`:

| Classe | Para quê | Por dentro |
|---|---|---|
| `field` | `<input>` e `<select>` | `rounded-field`, borda `white/25`, fundo `white/10`, texto branco, placeholder `white/70` |
| `field-error` | mensagem de validação | `text-sm text-red-200` |
| `button-primary` | botão principal e "Novo local" | pílula branca com texto `dusk-indigo`, largura total no celular |

- **`@apply` dentro de `@utility`** junta classes do Tailwind numa só
  ([docs](https://tailwindcss.com/docs/functions-and-directives#apply-directive)). É como um
  componente Blade anônimo que só carrega classes: muda num lugar, vale em todos os campos.
- **Erro em `red-200`, não `red-400`:** sobre o vidro no topo laranja, o `red-400` fica perto de
  4:1 e reprova no AA. O `red-200` passa de 6:1.
- **Botão branco com texto índigo:** `#3B2A78` sobre branco dá 11,7:1.
- **A faixa de status** (`flash.status`) é um cartão de vidro com uma borda verde à esquerda e
  `role="status"`, para o leitor de tela anunciar a mensagem. A mensagem do botão "Usar minha
  localização", no `LocationForm`, usa o mesmo `role="status"`.

### Ícones (`Components/icons/`)

- SVG escrito à mão, `viewBox="0 0 24 24"`, `stroke="currentColor"`, `strokeWidth="1.5"` e
  `fill="none"`: o traço segue a cor do texto em volta.
- Todos com `aria-hidden="true"`: são decoração, o texto ao lado já diz o que é.
- Nada de emoji.

### Favicon

`public/favicon.svg`: quadrado de cantos arredondados com o gradiente da faixa boa, lua crescente
e uma estrela em branco, preenchidas (um traço fino sumiria em 16 px). A casca `app.blade.php` o
liga com `<link rel="icon" type="image/svg+xml">`. Como está em `public/`, o Caddy serve direto,
em dev e em produção.

### Caixa de confirmação (SweetAlert2)

- `lib/confirmDelete.js` abre a caixa "Excluir este local?" com `buttonsStyling: false` e
  `customClass`: os botões e o título usam classes do Tailwind, e o fundo e o véu vêm das opções
  `background` e `backdrop` com as cores do tema. Os nomes das classes estão escritos por inteiro
  no arquivo, então o Tailwind os acha.
- "Excluir" em `bg-red-200` com texto `#141A40`, "Cancelar" em texto branco. O foco começa em
  "Cancelar" (`focusCancel`), para um Enter distraído não apagar nada.
- O CSS do SweetAlert2 vem dentro do próprio JS (`import Swal from 'sweetalert2'`) e só é baixado
  na lista de locais (~21 kB gzip no chunk `Index`).

### Acessibilidade e celular

- **Foco visível:** um `:focus-visible` no `@layer base` do `app.css` desenha um anel branco de
  2 px em volta de link, botão ou campo focado pelo teclado. O anel azul padrão do navegador some
  no fundo escuro. O `:focus-visible` só aparece na navegação por teclado, não no clique.
- **Alvos de toque de 44 px:** itens do menu, "Sair", "Editar", "Excluir" e "Usar minha
  localização" com `py-3` (12 + 20 + 12 px). Os campos e o `button-primary` já passavam de 44 px.
- **Cor nunca é o único sinal:** o selo da nota e o estado de cada planeta são texto; os ícones são
  decoração (`aria-hidden`).
- **375 px:** a nota de 104 px cabe com folga ("10,0" ocupa ~250 px), Lua e Nuvens ficam lado a
  lado e quebram o texto em duas linhas, e o menu quebra para uma segunda linha quando não cabe.

### O e-mail (tema "crepúsculo")

O e-mail não usa Tailwind nem o `app.css`: tem um CSS próprio, o tema do Markdown mail em
`resources/views/vendor/mail/html/themes/crepusculo.css` (como funciona: `queues-and-mail.md`).
Clientes de e-mail ignoram gradiente, `backdrop-filter` e fontes baixadas, então o tema usa só
blocos de cor sólida:

| Parte | Cor | Contraste |
|---|---|---|
| Fundo e cabeçalho | `#3B2A78`, nome do app em branco | 11,74 ✓ |
| Rodapé | texto `#E4E1F5` sobre `#3B2A78` | 9,16 ✓ |
| Cartão | branco, raio 20 px; título `#3B2A78` | 11,74 ✓ |
| Texto do cartão | `#4A4466` sobre branco | 9,09 ✓ |
| Botão e links | `#C2552E`, botão em pílula com texto branco | 4,53 ✓ por pouco |

A fonte é a `Plus Jakarta Sans` só se ela já estiver instalada no computador de quem lê; senão,
cai nas fontes do sistema.

### Contraste (WCAG AA)

O AA pede **4,5:1** para texto normal e **3:1** para texto grande (24 px, ou 18,66 px em
negrito). Valores calculados pela fórmula de luminância das WCAG para cada parada do gradiente:

| Fundo | Branco | `#F3E8FF` | `#E4E1F5` |
|---|---|---|---|
| `#C2552E` direto (topo) | 4,53 ✓ por pouco | 3,84 ✗ | 3,54 ✗ |
| `#C2552E` + vidro 0,42 | 8,68 ✓ | 7,36 ✓ | 6,78 ✓ |
| `#C2552E` + vidro 0,75 (sem blur) | 14,22 ✓ | — | 11,10 ✓ |
| `#C2552E` + pílula clara do mockup (branco 0,22) | 3,17 ✗ | — | — |
| `#8A3A7E` direto | 7,03 ✓ | 5,96 ✓ | 5,49 ✓ |
| `#3B2A78` direto | 11,74 ✓ | 9,95 ✓ | 9,16 ✓ |
| `#141A40` direto | 16,78 ✓ | 14,22 ✓ | 13,09 ✓ |
| `#7A4A8E` direto (topo da faixa razoável) | 6,57 ✓ | 5,57 ✓ | 5,12 ✓ |
| `#4F3A86` direto | 9,20 ✓ | 7,80 ✓ | 7,18 ✓ |
| `#4B5568` direto (topo da faixa ruim) | 7,50 ✓ | 6,36 ✓ | 5,86 ✓ |
| `#353D55` direto | 10,77 ✓ | 9,13 ✓ | 8,40 ✓ |

Daí as regras:

- **Direto sobre o gradiente, só texto branco.** `#F3E8FF` e `#E4E1F5` reprovam no topo laranja.
- **O item ativo do menu é uma pílula de vidro escuro**, não a branca translúcida do mockup:
  8,68:1 em vez de 3,17:1.
- **Dentro do vidro, qualquer um dos três tons passa.**

## Pegadinhas

- **Nome de classe montado com texto não funciona.** `` `sky-${band}` `` não aparece escrito no
  código, então o Tailwind não gera a classe. Por isso o `Layout` tem a lista `BACKGROUNDS` com
  os nomes completos (`'sky-good'`...). Vale para qualquer classe do Tailwind.

- **Cor nova fora do `@theme`** (`bg-[#C2552E]`) funciona, mas espalha o valor pelo código.
  Prefira criar o token.
- **O blur pesa no celular.** Cada cartão de vidro redesenha o que está atrás. Poucos cartões
  por tela, nada de vidro dentro de vidro.
- **Contraste do vidro depende do que está atrás.** A tabela usa a cor do gradiente naquela
  altura. Um cartão muito alto atravessa várias cores; vale a pior.
- **A lista aberta do `<select>` é do navegador, não da página.** O CSS estiliza a caixa fechada,
  mas a lista que abre é desenhada pelo sistema. O `color-scheme: dark` no `:root` do `app.css`
  pede a versão escura dela (e das barras de rolagem). Onde existe o `appearance: base-select`
  (Chrome), o `app.css` estiliza a lista aberta pelo `::picker(select)`: fundo escuro, borda e
  cantos de campo, e o item marcado em branco translúcido no lugar do azul do sistema. Nos outros
  navegadores, a lista continua a do sistema, em versão escura.

## Comandos úteis

```bash
just npm run build     # gera o CSS e baixa a fonte para public/build
just vite              # servidor de desenvolvimento, com o CSS recarregando sozinho
```

No navegador: F12 → aba Rede → filtro "Fonte". Os arquivos `plus-jakarta-sans-*.woff2` vêm de
`localhost`.
