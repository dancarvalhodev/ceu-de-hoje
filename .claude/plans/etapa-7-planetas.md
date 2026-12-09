# Plano: etapa 7 do cronograma — planetas visíveis

Plano escrito em 2026-12-09, com as decisões do dev tomadas no mesmo dia.

## Objetivo

Mostrar na tela "Céu agora" os planetas visíveis na noite de hoje, com a janela de horário de
cada um. O cálculo roda no navegador com a astronomy-engine, dentro do hook `useVisiblePlanets`.

Pronto quando:
- a "Céu agora" lista os planetas que ficam a 10° ou mais acima do horizonte durante a noite de
  hoje, com a janela de cada um no fuso do local;
- trocar de local pelo seletor recalcula a lista;
- o cálculo tem testes no Vitest, com datas e locais fixos comparados a valores de referência;
- Pint, Larastan, Pest e Vitest verdes.

Sessões do cronograma:

| Sessão | Tempo | Etapas |
|---|---|---|
| 1. Estudar a astronomy-engine | 1h | 1 |
| 2. Hook `useVisiblePlanets` | 1h30 | 2 |
| 3. Lista de planetas no painel | 1h | 3 |
| 4. Janela de horário de cada planeta | 1h | 4 |
| 5. Ajustes e testes | 1h | 5 |

## Ponto de partida

- **Etapa 6 fechada:** todas as telas em React; a `Sky.jsx` só compõe `LocationPicker`,
  `ScoreCard`, `CloudCover` e `MoonPhase`, sem `useState`.
- **`SkyController`** manda `location` só com `id` e `name`. **A página ainda não recebe
  latitude, longitude nem fuso.** O model já faz o cast de `latitude` e `longitude` para `float`,
  então elas chegam ao JS como números.
- **Vitest 5** com Testing Library e jsdom, num `vitest.config.js` próprio (decisão 16 da
  etapa 6). Os testes ficam ao lado do componente e rodam no CI (`npm test` no job `assets`).
- **Ainda não existe** `resources/js/hooks/`. O `code-style.md` já prevê essa pasta e o nome
  `useVisiblePlanets`.
- **Branch:** `feature/react`.

## A tela "Céu agora" com os planetas

```
Pages/Sky.jsx               a página                    ← location ganha latitude,
│                                                          longitude e timezone
│  usa useVisiblePlanets(latitude, longitude)
│      └─ visiblePlanets(latitude, longitude, agora)    função pura, com a astronomy-engine
├─ LocationPicker
├─ aviso ou ScoreCard
├─ CloudCover + MoonPhase
└─ PlanetList               "Planetas hoje à noite"     ← planets, timezone
```

- **A página chama o hook, e o `PlanetList` só desenha** (decisão 6). O componente recebe um
  array pronto, então o teste dele não depende da data de hoje.
- **A lista não depende do Open-Meteo:** aparece mesmo com o aviso de previsão indisponível.
- **Sem locais:** nada muda, a página mostra o aviso de sempre e não chama o cálculo.
- **Sem `useState` na página:** a lista é derivada das props. Nada é guardado.

## O cálculo

- **Noite de hoje:** do pôr ao nascer do sol (decisão 2).
  - De dia: do próximo pôr do sol ao nascer seguinte.
  - De madrugada, com o sol abaixo do horizonte: do pôr de ontem ao nascer de hoje.
- **Planetas:** os sete além da Terra: Mercúrio, Vênus, Marte, Júpiter, Saturno, Urano e
  Netuno (decisão 3).
- **Visível:** altura de 10° ou mais, com a correção de refração da atmosfera.
- **Janela:** um laço percorre a noite de 10 em 10 minutos e guarda o primeiro e o último
  instante em que o planeta está a 10° ou mais (decisão 4). Um planeta sem nenhum instante assim
  fica fora da lista.
- **Resultado:** `[{ body: 'Jupiter', name: 'Júpiter', start: Date, end: Date }]`, em ordem de
  `start`. A função devolve `Date`. Quem formata a hora é o componente, no fuso do local, como os
  números da etapa 6.

## Versões

- **Nova dependência:** `astronomy-engine` **2.1.19**, a última no npm (publicada em dez/2023),
  com licença MIT e sem dependências. O pacote ocupa 1,8 MB descompactado, mas isso inclui as
  versões CommonJS, ESM, browser e os tipos. O peso real no bundle é medido no build da etapa 2
  e anotado no `planets.md`.
- **Recursos do React usados:** `useMemo`, o primeiro hook próprio do projeto. Nos testes, o
  `renderHook` da Testing Library e o `vi.setSystemTime` do Vitest.
- **Do navegador:** `Intl.DateTimeFormat` com a opção `timeZone`, para formatar a hora no fuso
  do local sem biblioteca.

## Decisões do dev (2026-12-09)

1. **Só a noite de hoje.** A lista mostra os planetas visíveis na noite de hoje, sem marcar quais
   estão no céu agora.
2. **Noite do pôr ao nascer do sol**, calculados para o local pela astronomy-engine.
3. **Todos os planetas, a partir de 10° de altura.** Urano e Netuno entram, mesmo sendo
   visíveis só com binóculo ou telescópio.
4. **Janela de horário no lugar do "melhor horário"** ("das 19h40 às 23h10"). A sessão 4 do
   cronograma entrega a janela, e o `PROJETO.md` é ajustado.
5. **Horários no fuso do local** (`timezone` do cadastro), não no fuso do navegador.
6. **Função pura + `useMemo`:**
   - o cálculo fica em `visiblePlanets(latitude, longitude, date)`, uma função JS comum;
   - o hook `useVisiblePlanets(latitude, longitude)` a envolve em `useMemo` com
     `[latitude, longitude]` como dependências;
   - sem `useEffect`, porque não há efeito colateral nem busca de dados.
7. **`Sky.jsx` chama o hook e o `PlanetList` desenha**, abaixo dos cards de nuvens e lua.
8. **Herdadas da etapa 6:** visual mínimo (a etapa 8 aplica o visual novo), JSX sem TypeScript,
   URLs e dados como props, sem deploy e sem PR para a `master` até o fim da etapa 8.

### Propostas do plano (aprovadas pelo dev em 2026-12-09)

9. **Valores de referência do JPL Horizons.** Os testes comparam o resultado com o serviço de
   efemérides da NASA (https://ssd.jpl.nasa.gov/horizons/), consultado na etapa 2 para São
   Paulo (-23,55; -46,63), o mesmo ponto do `ForecastServiceTest`, em datas fixas. O link e a consulta ficam num comentário do teste.
   Tolerâncias: 0,5° na altura e 10 minutos nas janelas, que é o passo do laço.
10. **A função pura em `resources/js/lib/visiblePlanets.js`.** Junto com o teste, o
    `code-style.md` ganha a pasta `lib/` para "funções JS sem React".
11. **"Agora" é o momento em que a página desenhou.** Com a página aberta virando a noite, a
    lista não se atualiza sozinha. Ela é recalculada ao trocar de local ou recarregar. Um
    relógio com `setInterval` seria `useEffect` sem necessidade.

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
     (https://github.com/cosinekitty/astronomy/tree/master/source/js):
     - `Observer`: o local de onde se observa;
     - `Body`: os nomes dos planetas;
     - `Equator`: a posição do planeta no céu, vista do local;
     - `Horizon`: converte essa posição em altura e azimute, com refração;
     - `SearchRiseSet`: o pôr e o nascer do sol. Conferir na documentação se o `limitDays`
       negativo busca para trás, como a regra da madrugada precisa.
   - **Exemplo para o console do navegador:** a altura de Júpiter agora em São Paulo, carregando a
     biblioteca com `await import('https://esm.sh/astronomy-engine@2.1.19')`, sem instalar nada.
     Conferir que ele roda antes de entregar.
   - **Versão e tamanho:** 2.1.19, e o que a documentação diz sobre o tamanho. O peso medido
     entra na etapa 2.
   - **`README.md` da pasta** ganha a linha planetas → `planets.md`.

   Conferência: o dev lê o documento e roda o exemplo no console.

### Sessão 2: hook `useVisiblePlanets`

2. **O cálculo e o hook.**
   - **Instalação:** `just npm install astronomy-engine`.
   - **`SkyController`:** `location` passa a ser
     `$location->only('id', 'name', 'latitude', 'longitude', 'timezone')`.
     O `SkyTest` confere as props novas com `assertInertia`.
   - **`resources/js/lib/visiblePlanets.js`** (proposta 10):
     - acha a noite de hoje (seção "O cálculo");
     - percorre a noite de 10 em 10 minutos e devolve os planetas que passam de 10°, com a
       altura máxima de cada um. A janela entra na etapa 4.
   - **`resources/js/hooks/useVisiblePlanets.js`:** `useMemo` em volta da função (decisão 6).
   - **Testes** (`visiblePlanets.test.js` e `useVisiblePlanets.test.js`):
     - São Paulo numa data fixa: os planetas esperados, e a altura de um deles comparada ao JPL
       Horizons com tolerância (proposta 9);
     - pôr e nascer do sol de São Paulo na mesma data, comparados à referência;
     - a regra da madrugada: às 2h, a noite começou no pôr do sol de ontem;
     - o hook com `renderHook` e `vi.setSystemTime`: devolve o mesmo array da função.
   - **Medir o bundle:** `just npm run build` antes e depois da instalação, com o tamanho anotado
     no `planets.md`.

   Conferência: `just npm test` verde; mudar a altura mínima para 50° e ver o teste falhar.

### Sessão 3: lista no painel

3. **`Components/PlanetList.jsx`.**
   - Recebe `planets` e desenha a lista com o nome em português, sob o título "Planetas hoje à
     noite".
   - Lista vazia: "Nenhum planeta visível hoje à noite."
   - **`Sky.jsx`** chama `useVisiblePlanets(location.latitude, location.longitude)` e põe o
     `PlanetList` abaixo dos cards (decisão 7).
   - **Teste:** `PlanetList.test.jsx` com um array fixo e com a lista vazia.

   Conferência no navegador: a lista de um local cadastrado, comparada com o Stellarium ou um app de céu no
   celular; trocar de local e ver a lista mudar.

### Sessão 4: janela de horário

4. **A janela de cada planeta.**
   - A função guarda `start` e `end`, o primeiro e o último instante a 10° ou mais, e ordena a
     lista por `start`.
   - O `PlanetList` recebe `timezone` e mostra "das 19h40 às 23h10" com `Intl.DateTimeFormat`
     (`pt-BR`, `timeZone` do local).
   - **Testes:**
     - as janelas de São Paulo comparadas à referência, com 10 minutos de tolerância;
     - a formatação no fuso do local: o mesmo `Date` mostra horas diferentes em
       `America/Sao_Paulo` e `Europe/Lisbon`.

   Conferência no navegador: um local cadastrado em outro fuso mostra o horário de lá.

### Sessão 5: ajustes e testes

5. **Casos de borda e documentação.**
   - **Testes que faltarem:**
     - um local no hemisfério norte;
     - uma data em que nenhum planeta passa de 10°, ou um planeta a menos;
     - planeta já acima de 10° no pôr do sol: a janela começa no pôr.
   - **Revisão pelo Thinking in React:** nenhum `useState` novo, e o `PlanetList` só de
     apresentação.
   - **Documentação:**
     - `planets.md` com o hook pronto;
     - `react.md`: hook próprio, `useMemo` e por que não `useEffect`;
     - `testing.md`: `renderHook` e `vi.setSystemTime`;
     - `code-style.md`: pasta `lib/` (proposta 10);
     - `docs/PROJETO.md`: "lista e janela de horário" no escopo da etapa 7 (decisão 4).

Ao fim de cada etapa, o dev faz commit. Sem PR para a `master` até o fim da etapa 8 do
cronograma.

## Fora deste plano

- Visual novo: etapa 8 do cronograma.
- Planetas no e-mail do alerta, Lua e estrelas.
- Direção no céu (azimute) na lista. O `planets.md` explica o azimute, mas a tela não o mostra.
- Atualizar a lista sozinha com a página aberta (proposta 11).
- Noite polar e latitudes extremas, em que o sol não nasce ou não se põe.
- Deploy na Oracle.

## Progresso

- [x] 1. Estudar a astronomy-engine — confirmada em 2026-12-09
- [ ] 2. Hook `useVisiblePlanets` — entregue, aguardando conferência
- [ ] 3. Lista no painel
- [ ] 4. Janela de horário
- [ ] 5. Ajustes e testes
