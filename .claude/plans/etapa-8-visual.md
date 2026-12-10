# Plano: etapa 8 do cronograma — visual "Crepúsculo em gradiente"

Plano escrito em 2026-12-10, com as decisões do dev.

## Objetivo

Aplicar o visual do mockup aprovado ao app inteiro: fundo em gradiente de crepúsculo que muda de
cor com a nota, cartões de vidro fosco, fonte Plus Jakarta Sans e ícones de traço fino. O e-mail
do alerta ganha um tema próprio nas mesmas cores. No fim, a `feature/react` fica pronta para o PR
do dev, cujo merge faz o primeiro deploy desde o MVP.

Pronto quando:
- layout, menu, home, login, registro, locais e "Céu agora" seguem o visual novo;
- na "Céu agora", o fundo e o selo abaixo da nota mudam com a faixa da nota (ruim, razoável, boa);
- todo texto passa no contraste AA, inclusive sobre o laranja do topo do gradiente;
- sem `backdrop-filter`, os cartões continuam legíveis; com "reduzir movimento", o fundo troca
  sem animação;
- o e-mail `GoodSkyAlert` usa o tema "crepúsculo";
- as telas funcionam em 375 px;
- Pint, Larastan, Pest, Vitest e o build verdes, e a branch pronta para o PR.

Sessões:

| Sessão | Tempo | Etapas |
|---|---|---|
| 1. Tokens do tema no Tailwind 4 | 1h | 1 |
| 2. Fundo em gradiente pela nota | 1h30 | 2 |
| 3. Cartões de vidro fosco e as outras telas | 1h30 | 3a e 3b |
| 4. E-mail no mesmo estilo | 1h | 4 |
| 5. Acessibilidade, celular e deploy | 2h | 5a e 5b |

## Ponto de partida

- **Visual mínimo das etapas 6 e 7:** Tailwind com `slate`, `bg-slate-950` no `<body>` da casca
  `app.blade.php`, cartões com `rounded border border-slate-800`.
- **`resources/css/app.css`:** só o `@import 'tailwindcss'`, dois `@source` e o `@theme` com a
  `Instrument Sans`.
- **Fonte:** `bunny('Instrument Sans', { weights: [400, 500, 600] })` no `vite.config.js`, pelo
  plugin de fontes do `laravel-vite-plugin`. No build, os arquivos da fonte vão para
  `public/build`, e a casca os carrega com `@fonts`.
- **`Layout.jsx`:** menu com `<Link>`, faixa verde do `flash.status` e o `<main>`.
- **"Céu agora":** `ScoreCard`, `CloudCover` (só a porcentagem), `MoonPhase` e `PlanetList`
  (com o aviso de estimativa em azul).
- **E-mail:** `mail/good-sky-alert.blade.php` em Markdown mail, com o tema padrão do Laravel.
- **Branch:** `feature/react`, sem deploy desde o MVP da etapa 4.

## O visual

Do mockup aprovado (celular, 390 px):

| Elemento | Valor |
|---|---|
| Gradiente (faixa boa e telas sem nota) | `#C2552E` 0% → `#8A3A7E` 38% → `#3B2A78` 68% → `#141A40` 100%, vertical |
| Vidro fosco | fundo `rgba(20,16,48,0.42)`, `backdrop-filter: blur(14px)`, borda 1px `rgba(255,255,255,0.18)` |
| Texto | branco `#FFFFFF`; secundário `#F3E8FF` e `#E4E1F5`, só dentro do vidro |
| Fonte | Plus Jakarta Sans 400, 500, 600 e 800 |
| Raios | 20 a 28 px nos cartões, 12 px nos campos, pílula (999 px) no item ativo do menu e no selo |
| Nota | 104 px, peso 800, `letter-spacing: -0.04em`, "de 10" embaixo |
| Item ativo do menu | pílula de vidro escuro `rgba(20,16,48,0.42)` (decisão 3) |
| Ícones | traço fino, SVG próprio; nada de emoji |

### O fundo pela nota

```
Layout.jsx
├─ três camadas de fundo fixas, uma por faixa, empilhadas
│  └─ só a da faixa atual com opacity-100; a troca esmaece em 600 ms
│     (motion-reduce: troca instantânea)
├─ menu (pílula escura no item ativo)
└─ <main> com a página

faixa = skyBand(usePage().props.score)     lib/skyBand.js, função pura
  score ausente ou null → faixa boa (o gradiente do mockup, decisão 2)
  < 4    → 'poor'   "Céu ruim para observar"
  4–6,9  → 'fair'   "Céu razoável"
  ≥ 7    → 'good'   "Céu bom para observar"   (o mesmo limite do alerta)
```

- **Sem estado novo:** o `Layout` lê a nota das props da página com `usePage()`. Só a "Céu agora"
  manda `score`; nas outras telas ele não existe.
- **Três camadas, não um gradiente que muda:** o CSS não anima a troca entre dois gradientes.
  Com uma camada por faixa, a troca vira uma transição de `opacity`, que o navegador anima e o
  `motion-reduce:` desliga.
- **O selo do `ScoreCard` usa a mesma `skyBand`**, então fundo e selo nunca discordam.

## Versões

- **npm: `sweetalert2` ^11.26** (decisão 12), só na lista de locais. Nada novo no Composer. A
  Plus Jakarta Sans vem pelo mesmo `bunny()` de hoje, e os ícones são SVG escritos à mão.
- **Tailwind 4:** tokens no `@theme` (cores, fonte, raios) e o vidro como `@utility`, com a
  variante `supports-[...]` para o caso sem `backdrop-filter`. Conferir na documentação do
  Tailwind 4 a sintaxe de `@utility` e das variantes `supports-*` e `motion-reduce:` na versão
  instalada.

## Decisões do dev

1. **Três faixas fixas de gradiente pela nota:** ruim (abaixo de 4), razoável (4 a 6,9) e boa (7
   ou mais, o mesmo limite do alerta). A faixa boa é o gradiente do mockup.
2. **Telas sem nota usam o gradiente do mockup:** home, login, registro, locais e a "Céu agora"
   com previsão indisponível.
3. **Contraste no topo laranja:** o item ativo do menu é uma pílula de vidro escuro, e o texto
   direto sobre o gradiente é sempre branco. Os tons `#F3E8FF` e `#E4E1F5` só aparecem dentro do
   vidro.
4. **`CloudCover` com texto em quatro faixas:** 0–10% "Céu limpo", 11–30% "Poucas", 31–70%
   "Parcial", 71–100% "Nublado", com a porcentagem embaixo ("12% do céu").
5. **Fonte hospedada no app:** `bunny('Plus Jakarta Sans', { weights: [400, 500, 600, 800] })`.
   O navegador não fala com nenhum servidor de fora.
6. **Fallbacks:** sem `backdrop-filter`, o vidro fica com fundo `rgba(20,16,48,0.75)`. Com
   `prefers-reduced-motion`, o fundo troca de faixa sem esmaecer.
7. **Ícones em SVG próprio,** em `Components/icons/`, com `stroke="currentColor"` e traço 1.5.
   Decorativos levam `aria-hidden="true"`.
8. **E-mail com tema próprio do Markdown mail:** cores do crepúsculo em blocos sólidos
   (cabeçalho `#3B2A78`, cartão claro, botão `#C2552E` com texto branco) e a Plus Jakarta Sans
   com fallback para as fontes do sistema. Sem gradiente, vidro nem fonte externa.
9. **Um selo por faixa** abaixo da nota: "Céu bom para observar", "Céu razoável" e "Céu ruim para
   observar". A cor nunca é o único sinal.
10. **Rodapé da "Céu agora":** "O fundo muda de cor com a pontuação. Alerta por e-mail às 20h
    quando passa de 7."
11. **Deploy é do dev:** o PR da `feature/react` para a `master`, o merge e a conferência em
    produção são feitos por ele, manualmente.
12. **SweetAlert2 na confirmação de excluir local,** no lugar do `window.confirm()`, com as cores
    do tema. Fica em `lib/confirmDelete.js`.

### Propostas do plano (aprovadas pelo dev)

13. **Cores das faixas ruim e razoável**, conferidas no contraste AA na etapa 2:
    - razoável: `#7A4A8E` 0% → `#4F3A86` 40% → `#2E2A6A` 70% → `#141A40` 100% (o crepúsculo sem
      o laranja);
    - ruim: `#4B5568` 0% → `#353D55` 45% → `#1E2438` 100% (céu nublado, cinza-azulado).
14. **`skyBand` em `resources/js/lib/skyBand.js`,** função pura com teste no Vitest, usada pelo
    `Layout` e pelo `ScoreCard`.
15. **Novo `.claude/arch-explain/visual.md`:** tokens, faixas, vidro, fallbacks e a tabela de
    contraste de cada par de cores, calculada pela fórmula das WCAG.

## Regras de sempre

- Sem starter kit. Nenhuma biblioteca JS nova além do `sweetalert2` (decisão 12).
- `npm` e `composer` só pelo `just`. Cada `make:*`, `vendor:publish` e instalação vai para o
  relatório.
- Arquivos que saem vão para o dev como `! rm`.
- Cada etapa termina com Pint, Larastan, Pest e Vitest verdes. O `.claude/arch-explain/` é
  atualizado quando a etapa invalida o que está escrito.
- Todo conceito de React novo é explicado no relatório e registrado no `react.md`, ou no
  `visual.md`, com uma ponte para PHP ou Blade.
- Nenhum local real do dev em código, teste, documento ou exemplo.

## Etapas de implementação

### Sessão 1: tokens do tema

1. **Tema no Tailwind 4 e a fonte.**
   - **`vite.config.js`:** `bunny('Plus Jakarta Sans', { weights: [400, 500, 600, 800] })` no
     lugar da `Instrument Sans` (decisão 5).
   - **`app.css`, `@theme`:**
     - `--font-sans` com a Plus Jakarta Sans e o fallback do sistema;
     - as cores do gradiente e dos textos (`--color-dusk-orange`, `--color-dusk-plum`,
       `--color-dusk-indigo`, `--color-dusk-night`, `--color-mist`, `--color-haze`);
     - os raios: cartão (24 px), campo (12 px).
   - **`@utility glass`:** fundo, blur, borda e o fallback opaco (decisão 6).
   - **`app.blade.php`:** o `<body>` troca `bg-slate-950 text-slate-100` pelo fundo noturno
     `#141A40` e texto branco, até o gradiente chegar na etapa 2.
   - **`visual.md`** com os tokens e a tabela de contraste (proposta 15).

   Conferência: o app inteiro com a fonte nova (aba Rede: a fonte vem de `localhost`, não de
   fora), e o build sem aviso de fonte.

### Sessão 2: fundo em gradiente pela nota

2. **O fundo e o menu.**
   - **`lib/skyBand.js`** (proposta 14): `skyBand(score)` devolve `'poor'`, `'fair'` ou `'good'`;
     sem nota, `'good'`.
   - **`Layout.jsx`:**
     - as três camadas de fundo, cada uma com um `@utility` de gradiente (`sky-good`, `sky-fair`,
       `sky-poor`), com `transition-opacity duration-600 motion-reduce:transition-none`;
     - o menu no estilo do mockup: "Céu de Hoje" em peso 800, item ativo em pílula de vidro
       escuro (decisão 3), com `aria-current="page"`. O item ativo sai da URL da página
       (`usePage().url`).
   - **Cores das faixas** da proposta 13, com o contraste conferido e anotado no `visual.md`.
   - **Testes:**
     - `skyBand.test.js`: os limites (3,9, 4, 6,9, 7, nota ausente e `null`);
     - `Layout.test.jsx`: com `usePage` simulado, a camada da faixa certa visível e o item ativo
       com `aria-current`.

   Conferência no navegador: trocar entre locais com notas diferentes e ver o fundo esmaecer; no
   F12, emular `prefers-reduced-motion: reduce` e ver a troca instantânea.

### Sessão 3: cartões de vidro fosco e as outras telas

3a. **A "Céu agora".**
   - **Ícones** em `Components/icons/` (decisão 7): `MoonIcon`, `CloudIcon` e `PlanetIcon`.
   - **`ScoreCard`:** vidro, nota em 104 px peso 800 e `-0.04em`, "de 10" embaixo e o selo em
     pílula da faixa (decisão 9).
   - **`MoonPhase` e `CloudCover`:** vidro, ícone, título pequeno, valor grande e linha de baixo.
     O `CloudCover` ganha o texto da faixa e "12% do céu" (decisão 4).
   - **`PlanetList`:** vidro, ícone; o aviso de estimativa passa do azul para o estilo do vidro.
   - **`LocationPicker`:** dentro de um cartão de vidro com o rótulo "Local", campo com raio de
     12 px.
   - **`Sky.jsx`:** o rodapé (decisão 10) e o aviso de previsão indisponível no vidro.
   - **Testes:** `CloudCover` nos limites das faixas (10, 11, 30, 31, 70, 71); `ScoreCard` com o
     selo de cada faixa; os testes de texto que mudarem.

   Conferência no navegador: a "Céu agora" ao lado do mockup.

3b. **As outras telas.** Home, login, registro, lista de locais e o formulário de local
   (`LocationForm`) com cartões de vidro, campos de 12 px, botões e a faixa do `flash.status` no
   estilo novo. Mensagens de erro de validação legíveis sobre o vidro.

   Conferência no navegador: cada tela, com um erro de validação no login e no formulário.

### Sessão 4: e-mail

4. **Tema "crepúsculo" do Markdown mail** (decisão 8).
   - O tema em `resources/views/vendor/mail/html/themes/crepusculo.css`, a partir do
     `default.css` do Laravel, ativado na configuração `mail.markdown.theme`
     ([docs](https://laravel.com/docs/13.x/mail#customizing-the-css)).
   - Só o tema: os componentes do e-mail (`button`, `panel`...) continuam os do Laravel, sem
     publicar tudo com `vendor:publish`.
   - **Teste:** o `GoodSkyAlertTest` confere que o HTML renderizado usa o tema.

   Conferência: disparar o alerta e abrir no Mailpit (http://localhost:8025), inclusive a aba de
   compatibilidade com clientes de e-mail.

### Sessão 5: acessibilidade, celular e deploy

5a. **Acessibilidade e celular.**
   - Contraste AA de cada texto sobre cada faixa e sobre o vidro, conferido no `visual.md` e no
     Lighthouse.
   - Foco visível em links, botões e campos (anel claro sobre o fundo escuro).
   - Ícones decorativos com `aria-hidden`; o selo e o estado dos planetas em texto, não só cor.
   - 375 px no modo celular do F12: menu, nota de 104 px sem estourar, cartões em uma coluna,
     alvos de toque de 44 px.
   - Fallback sem `backdrop-filter` conferido desligando a propriedade no F12.

   Conferência: o dev roda o Lighthouse (aba Acessibilidade) na "Céu agora" e no login.

5b. **Pronto para o deploy.**
   - Pint, Larastan, Pest, Vitest e `just npm run build` verdes.
   - Documentação: `visual.md` completo, `react.md` com o que a etapa introduziu, `vite.md` com a
     fonte nova, `queues-and-mail.md` com o tema, `docs/PROJETO.md` e o `README.md` atualizados.
   - O dev abre o PR da `feature/react` para a `master`, faz o merge e confere a produção
     manualmente (decisão 11).

## Fora deste plano

- Tema claro e alternância claro/escuro.
- Transição contínua de cor pela nota.
- Animações além da troca de faixa do fundo.
- Planetas no e-mail.
- README com prints, diagrama e GIF de demonstração.

## Progresso

- [x] 1. Tokens do tema — confirmada em 2026-12-10
- [x] 2. Fundo em gradiente pela nota — confirmada em 2026-12-10
- [x] 3a. A "Céu agora" — confirmada em 2026-12-10
- [x] 3b. As outras telas — confirmada em 2026-12-10
- [x] 4. E-mail — confirmada em 2026-12-10
- [x] 5a. Acessibilidade e celular — confirmada em 2026-12-10
- [x] 5b. Pronto para o deploy — confirmada em 2026-12-10
