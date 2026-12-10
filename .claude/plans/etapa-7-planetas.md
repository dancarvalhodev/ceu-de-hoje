# Plano: etapa 7 do cronograma — planetas visíveis

Plano escrito em 2026-12-09, com as decisões do dev.

## Objetivo

Mostrar na tela "Céu agora" os sete planetas e como ver cada um agora: a olho nu, com telescópio
ou de nenhuma forma. O cálculo roda no navegador com a astronomy-engine, dentro do hook
`useVisiblePlanets`.

Pronto quando:
- a "Céu agora" lista sempre os sete planetas, primeiro os que estão a 10° ou mais acima do
  horizonte agora, a qualquer hora do dia;
- cada planeta diz "a olho nu", "com telescópio" ou "não visível de nenhuma forma";
- um aviso explica que a lista é uma estimativa;
- trocar de local pelo seletor recalcula a lista;
- o cálculo tem testes no Vitest, com datas e locais fixos comparados a valores de referência;
- Pint, Larastan, Pest e Vitest verdes.

Sessões:

| Sessão | Tempo | Etapas |
|---|---|---|
| 1. Estudar a astronomy-engine | 1h | 1 |
| 2. Hook `useVisiblePlanets` | 1h30 | 2 |
| 3. Lista de planetas no painel | 1h | 3 |
| 4. Ajustes e testes | 1h | 4 |

## Ponto de partida

- **Etapa 6 fechada:** todas as telas em React; a `Sky.jsx` só compõe `LocationPicker`,
  `ScoreCard`, `CloudCover` e `MoonPhase`, sem `useState`.
- **`SkyController`** manda `location` só com `id` e `name`. **A página ainda não recebe
  latitude nem longitude.** O model já faz o cast de `latitude` e `longitude` para `float`, então
  elas chegam ao JS como números.
- **Vitest 5** com Testing Library e jsdom, num `vitest.config.js` próprio (decisão 16 da
  etapa 6). Os testes ficam ao lado do componente e rodam no CI (`npm test` no job `assets`).
- **Ainda não existe** `resources/js/hooks/`. O `code-style.md` já prevê essa pasta e o nome
  `useVisiblePlanets`.
- **Branch:** `feature/react`.

## A tela "Céu agora" com os planetas

```
Pages/Sky.jsx               a página                    ← location ganha latitude e longitude
│  usa useVisiblePlanets(latitude, longitude)
│      └─ visiblePlanets(latitude, longitude, agora)    função pura, com a astronomy-engine
├─ LocationPicker
├─ aviso ou ScoreCard
├─ CloudCover + MoonPhase
└─ PlanetList               "Planetas no céu agora"     ← planets
   ├─ aviso de estimativa
   └─ os sete planetas
```

- **A página chama o hook, e o `PlanetList` só desenha** (decisão 6). O componente recebe um
  array pronto, então o teste dele não depende da data de hoje.
- **A lista não depende do Open-Meteo:** aparece mesmo com o aviso de previsão indisponível.
- **Sem locais:** o hook é chamado no topo da página (Regra dos Hooks), recebe `undefined` e
  devolve `[]` sem calcular.
- **Sem `useState` na página:** a lista é derivada das props. Nada é guardado.

## O cálculo

- **Planetas:** os sete além da Terra: Mercúrio, Vênus, Marte, Júpiter, Saturno, Urano e
  Netuno (decisão 3).
- **No céu agora:** altura de 10° ou mais neste instante, com a correção de refração da
  atmosfera (decisão 1).
- **Como ver** (decisões 4 e 5): abaixo de 10°, "não visível de nenhuma forma". A 10° ou mais,
  com o sol abaixo do horizonte, Mercúrio a Saturno são "a olho nu". De dia, todos são "com
  telescópio". Urano e Netuno são sempre "com telescópio".
- **Ordem:** os visíveis primeiro, depois os outros, cada grupo na ordem do sistema solar.
- **Resultado:** os sete, como
  `{ body: 'Jupiter', name: 'Júpiter', altitude: 43.4, visibility: 'naked-eye' }`, com
  `visibility` valendo `'naked-eye'`, `'telescope'` ou `'none'`.

## Versões

- **Nova dependência:** `astronomy-engine` **2.1.19**, a última no npm (publicada em dez/2023),
  com licença MIT e sem dependências. No build, o chunk da `Sky` foi de 2,75 kB para 53 kB
  (23 kB com gzip), anotado no `planets.md`.
- **Recursos do React usados:** `useMemo`, o primeiro hook próprio do projeto. Nos testes, o
  `renderHook` da Testing Library e o `vi.setSystemTime` do Vitest.

## Decisões do dev

1. **O céu de agora, a qualquer hora.** O app se chama "Céu de Hoje", não "Noite de Hoje": a
   lista mostra os planetas que estão a 10° ou mais agora. De dia eles são vistos com telescópio;
   de noite, a olho nu.
2. **Sem cálculo de noite.** Nada de pôr e nascer do sol: só a altura do sol agora, para a
   decisão 4.
3. **Todos os planetas, a partir de 10° de altura.** Urano e Netuno entram, mesmo sendo
   visíveis só com binóculo ou telescópio.
4. **"A olho nu" ou "com telescópio"** em cada planeta, pela regra da seção "O cálculo". O sol
   "abaixo do horizonte" é a altura do centro dele, com refração, menor que 0°.
5. **Listar sempre os sete planetas.** Um planeta abaixo de 10° fica no fim da lista, em cinza,
   com "não visível de nenhuma forma", para o usuário saber por que não dá para vê-lo. A lista
   nunca fica vazia.
6. **Função pura + `useMemo`:**
   - o cálculo fica em `visiblePlanets(latitude, longitude, date)`, uma função JS comum;
   - o hook `useVisiblePlanets(latitude, longitude)` a envolve em `useMemo` com
     `[latitude, longitude]` como dependências;
   - sem `useEffect`, porque não há efeito colateral nem busca de dados.
7. **`Sky.jsx` chama o hook e o `PlanetList` desenha**, abaixo dos cards de nuvens e lua.
8. **Aviso de estimativa abaixo do título** "Planetas no céu agora": um quadro azul explica o
   limite de 10°, que o sol posto conta mas o crepúsculo não, e que nuvens, prédios e a luz da
   cidade ficam de fora.
9. **Herdadas da etapa 6:** visual mínimo (a etapa 8 aplica o visual novo), JSX sem TypeScript,
   URLs e dados como props, sem deploy e sem PR para a `master` até o fim da etapa 8.

### Propostas do plano (aprovadas pelo dev)

10. **Valores de referência do JPL Horizons.** Os testes comparam o resultado com o serviço de
    efemérides da NASA (https://ssd.jpl.nasa.gov/horizons/), consultado para São Paulo
    (-23,55; -46,63), o mesmo ponto do `ForecastServiceTest`, em instantes fixos. O link e a
    consulta ficam num comentário do teste. Tolerância: 0,5° na altura.
11. **A função pura em `resources/js/lib/visiblePlanets.js`.** Junto com o teste, o
    `code-style.md` ganha a pasta `lib/` para "funções JS sem React".
12. **"Agora" é o momento em que a página desenhou.** Com a página aberta, a lista não se
    atualiza sozinha. Ela é recalculada ao trocar de local ou recarregar. Um relógio com
    `setInterval` seria `useEffect` sem necessidade.

## Regras de sempre

- Sem starter kit. Nenhuma biblioteca JS além da `astronomy-engine`.
- `npm` e `composer` só pelo `just`. Cada `make:*` e cada instalação vai para o relatório.
- Arquivos que saem vão para o dev como `! rm`.
- Cada etapa termina com Pint, Larastan, Pest e Vitest verdes. O `.claude/arch-explain/` é
  atualizado quando a etapa invalida o que está escrito.
- Todo conceito de React novo é explicado no relatório e registrado no `react.md`, ou no
  `planets.md`, com uma ponte para PHP.

## Etapas de implementação

### Sessão 1: estudar a astronomy-engine

1. **`.claude/arch-explain/planets.md`, sem código de aplicação.**
   - **Português simples e uma analogia:** altitude e azimute como "quanto levantar o braço" e
     "para que lado apontar", a partir do lugar onde a pessoa está.
   - **Como a biblioteca calcula:** onde o planeta está no espaço naquele instante → visto de um
     ponto da Terra (latitude, longitude) → convertido para altura e direção no céu do local.
   - **As funções que o hook vai usar**, cada uma com o link da documentação
     (https://github.com/cosinekitty/astronomy/tree/master/source/js): `Observer`, `Body`,
     `Equator` e `Horizon`.
   - **Exemplo para o console do navegador:** a altura de Júpiter agora em São Paulo, carregando a
     biblioteca com `await import('https://esm.sh/astronomy-engine@2.1.19')`, sem instalar nada.
     Conferir que ele roda antes de entregar.
   - **Versão e tamanho:** 2.1.19, e o que a documentação diz sobre o tamanho.
   - **`README.md` da pasta** ganha a linha planetas → `planets.md`.

   Conferência: o dev lê o documento e roda o exemplo no console.

### Sessão 2: hook `useVisiblePlanets`

2. **O cálculo e o hook.**
   - **Instalação:** `just npm install astronomy-engine`.
   - **`SkyController`:** `location` passa a ser
     `$location->only('id', 'name', 'latitude', 'longitude', 'timezone')`.
     O `SkyTest` confere as props novas com `assertInertia`.
   - **`resources/js/lib/visiblePlanets.js`** (proposta 11): devolve os planetas a 10° ou mais
     no instante dado, com a altura e o `nakedEye` (seção "O cálculo").
   - **`resources/js/hooks/useVisiblePlanets.js`:** `useMemo` em volta da função (decisão 6).
   - **`vitest.config.js`** passa a rodar também `*.test.js`, para os testes sem JSX.
   - **Testes** (`visiblePlanets.test.js` e `useVisiblePlanets.test.js`), com o JPL Horizons
     (proposta 10):
     - São Paulo de dia: os planetas esperados, todos "com telescópio";
     - São Paulo de noite: os planetas esperados, Marte e Júpiter "a olho nu" e Urano "com
       telescópio", e a altura de dois deles comparada à referência;
     - o hook com `renderHook` e `vi.setSystemTime`: devolve o mesmo array da função e não
       recalcula ao redesenhar.
   - **`planets.md`, `react.md` e `testing.md`** com o que a etapa introduziu.

   Conferência: `just npm test` verde; mudar a altura mínima para 50° e ver o teste falhar.

### Sessão 3: lista no painel

3. **`Components/PlanetList.jsx`.**
   - Recebe `planets` e desenha a lista sob o título "Planetas no céu agora": o nome em
     português e "a olho nu", "com telescópio" ou, em cinza, "não visível de nenhuma forma"
     (decisão 5).
   - O aviso de estimativa logo abaixo do título (decisão 8).
   - A função passa a devolver os sete planetas, com `visibility` no lugar do `nakedEye`.
   - **`Sky.jsx`** chama `useVisiblePlanets(location?.latitude, location?.longitude)` no topo e
     põe o `PlanetList` abaixo dos cards (decisão 7).
   - **Teste:** `PlanetList.test.jsx` com um planeta de cada estado, o cinza no não visível e o
     aviso.
   - **Medir o bundle:** `just npm run build`, comparando o chunk da `Sky` com o de antes
     (2,75 kB, 0,98 kB gzip), e anotar no `planets.md`.

   Conferência no navegador: a lista de um local cadastrado, comparada com o Stellarium ou um app
   de céu no celular; trocar de local e ver a lista mudar.

### Sessão 4: ajustes e testes

4. **Casos de borda, props e documentação.**
   - **Testes que faltarem**, com referências do JPL Horizons:
     - um local no hemisfério norte;
     - um instante sem nenhum planeta a 10° ou mais: os sete como "não visível de nenhuma forma"
       (São Paulo, 15/01/2025 às 08:00 UTC: Mercúrio a 7,17° e Marte a 7,53°);
     - o limite do "a olho nu": o sol logo acima e logo abaixo do horizonte.
   - **Props mínimas:** o `timezone` sai da prop `location` do `SkyController` (e do `SkyTest`),
     porque a página não o usa.
   - **Revisão pelo Thinking in React:** nenhum `useState` novo, e o `PlanetList` só de
     apresentação.
   - **Documentação:**
     - `planets.md` com o hook pronto e só o que a tela mostra;
     - `sky-score.md`: a prop `location` com `latitude` e `longitude`;
     - `code-style.md`: pasta `lib/` (proposta 11);
     - `docs/PROJETO.md`: na etapa 7, "planetas no céu agora e como ver cada um" (decisões 1, 4
       e 5).

Ao fim de cada etapa, o dev faz commit. Sem PR para a `master` até o fim da etapa 8 do
cronograma.

## Fora deste plano

- Visual novo: etapa 8 do cronograma.
- Planetas no e-mail do alerta, Lua e estrelas.
- Direção no céu (azimute) na lista. O `planets.md` explica o azimute, mas a tela não o mostra.
- Horários na lista (até quando o planeta fica visível, melhor horário, quando nasce).
- Atualizar a lista sozinha com a página aberta (proposta 12).
- Diferenciar o brilho no céu de dia: no telescópio, de dia, na prática só Vênus, Júpiter e às
  vezes Marte aparecem.
- Deploy na Oracle.

## Progresso

- [x] 1. Estudar a astronomy-engine — confirmada em 2026-12-09
- [x] 2. Hook `useVisiblePlanets` — confirmada em 2026-12-09
- [x] 3. Lista no painel — confirmada em 2026-12-10
- [x] 4. Ajustes e testes — confirmada em 2026-12-10
