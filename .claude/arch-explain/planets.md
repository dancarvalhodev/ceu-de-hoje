# Planetas visíveis e a astronomy-engine

## O que é

A lista de planetas da tela "Céu agora" (etapa 7 do cronograma). Para cada local, ela mostra
sempre os sete planetas e diz, para **agora**, a qualquer hora do dia, se dá para ver cada um a
olho nu, só com telescópio ou de nenhuma forma.

A conta roda **no navegador**, com a biblioteca [astronomy-engine](https://github.com/cosinekitty/astronomy):

- **versão 2.1.19**, licença MIT, sem dependências;
- **tamanho:** a documentação fala em menos de 120 KB minificado. No nosso build, o chunk da
  página `Sky` foi de 2,75 kB para 53 kB (23 kB com gzip): o Vite leva só as partes da biblioteca
  que usamos. Como cada página tem o próprio chunk, o peso só é baixado na "Céu agora";
- **precisão:** até 1 minuto de arco (1/60 de grau) de diferença para as efemérides da NASA.
  Para olhar o céu, sobra.

O servidor não calcula nada de planeta. Ele só manda a latitude e a longitude do local escolhido.

## Analogia

Apontar um planeta para alguém que está do seu lado. Você precisa de duas informações:

- **para que lado virar o corpo:** esse é o **azimute**. Ele se mede como numa bússola, a partir
  do norte: 0° é norte, 90° leste, 180° sul e 270° oeste;
- **quanto levantar o braço:** essa é a **altura** (*altitude*). 0° é o braço na linha do
  horizonte, 90° é o braço apontando para cima da sua cabeça, e um valor negativo quer dizer que
  o planeta está abaixo do chão, invisível.

Os dois números só valem **para aquele lugar e aquele instante**. Uma pessoa em Lisboa, no mesmo
minuto, vira para outro lado e levanta o braço numa altura diferente. Uma hora depois, você
também: a Terra girou.

Dica prática: com o braço esticado, um punho fechado cobre uns 10°. É a altura mínima que o app
usa para dizer que um planeta é visível, porque abaixo disso prédios, árvores e a névoa do
horizonte costumam escondê-lo.

## Como funciona aqui

### Como a biblioteca acha um planeta no seu céu

São três passos, e cada um usa o resultado do anterior:

1. **Onde o planeta está no espaço naquele instante.** A biblioteca tem os modelos das órbitas
   (VSOP87) e calcula a posição do planeta em volta do Sol.
2. **Como ele aparece visto da Terra, do seu ponto.** O resultado é um "endereço no céu" que não
   depende da hora do dia: **ascensão reta** (`ra`, em horas) e **declinação** (`dec`, em graus).
   É como latitude e longitude, só que desenhadas na esfera do céu. Função: `Equator`.
3. **Onde esse endereço cai no seu céu agora.** Com o horário, a biblioteca sabe quanto a Terra
   girou, e transforma o endereço em altura e azimute do seu local. Ela também pode corrigir a
   **refração**: o ar dobra a luz e faz um astro perto do horizonte parecer meio grau mais alto.
   Função: `Horizon`.

O sol passa pelos mesmos passos. A altura dele diz se é dia ou noite no local.

### As funções que o hook usa

| Função | Para quê | Documentação |
|---|---|---|
| `new Observer(latitude, longitude, altitude)` | O local de onde se observa. Latitude sul e longitude oeste são **negativas**. A altitude é em metros acima do mar (0 serve). | [Observer](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Observer) |
| `Body` | Os nomes dos astros: `Body.Mercury`, `Body.Venus`, `Body.Mars`, `Body.Jupiter`, `Body.Saturn`, `Body.Uranus`, `Body.Neptune`, `Body.Sun`. | [Body](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Body) |
| `Equator(body, date, observer, true, true)` | Passo 2: o "endereço no céu" (`ra` e `dec`) do planeta, visto do local. Os dois `true` pedem as coordenadas da data e a correção da aberração da luz, que é o que o `Horizon` espera. | [Equator](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Equator) |
| `Horizon(date, observer, ra, dec, 'normal')` | Passo 3: devolve `{ altitude, azimuth }` em graus. `'normal'` liga a correção da refração. | [Horizon](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Horizon) |

O `date` pode ser um `Date` comum do JavaScript.

Fora do hook, mas útil no console:
[`SearchRiseSet(Body.Sun, observer, direction, date, limitDays)`](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#SearchRiseSet)
acha o próximo nascer (`direction` +1) ou pôr (-1) do sol. Ele devolve um
[`AstroTime`](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#AstroTime),
e o `Date` fica em `.date`. Com `limitDays` negativo, procura para trás.

### A lista (decisões da etapa 7)

- **Planetas:** os sete além da Terra, sempre listados. Os visíveis vêm primeiro.
- **No céu agora:** 10° de altura ou mais neste instante, com refração. Abaixo disso, o planeta
  aparece em cinza como "não visível de nenhuma forma": já se pôs, ainda não nasceu ou está baixo
  demais.
- **A olho nu ou com telescópio:** com o sol abaixo do horizonte (altura menor que 0°), Mercúrio,
  Vênus, Marte, Júpiter e Saturno são "a olho nu". De dia, todos são "com telescópio". Urano e
  Netuno são sempre "com telescópio".
- **Aviso de estimativa:** um quadro azul abaixo do título explica ao usuário o limite de 10°, que
  o crepúsculo não entra na conta e que nuvens, prédios e a luz da cidade ficam de fora.
- **Sem horários:** a lista diz como ver cada planeta agora, não até quando nem a partir de quando.

### No código

- **`resources/js/lib/visiblePlanets.js`:** `visiblePlanets(latitude, longitude, date)`, uma
  função pura. Devolve os sete, como
  `{ body: 'Jupiter', name: 'Júpiter', altitude: 43.4, visibility: 'naked-eye' }`, com
  `visibility` valendo `'naked-eye'`, `'telescope'` ou `'none'`. Os visíveis vêm primeiro, cada
  grupo na ordem do sistema solar.
- **`resources/js/hooks/useVisiblePlanets.js`:** chama a função com `new Date()` dentro de um
  `useMemo` (`react.md`). Sem latitude ou longitude, devolve `[]`.
- **`Pages/Sky.jsx`** chama o hook no topo, antes do `return` de "sem locais", e passa a lista ao
  **`Components/PlanetList.jsx`**, que só desenha: o nome e o texto de cada `visibility`, tirado
  de um objeto `VISIBILITY_LABELS` (como um array associativo do PHP), com o não visível em cinza,
  e o aviso de estimativa no topo.
- **Testes:** `visiblePlanets.test.js` compara com o [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/)
  em instantes fixos (`testing.md`):
  - São Paulo de dia e de noite: quais planetas e como ver cada um, e a altura de Júpiter e Marte;
  - São Paulo sem nenhum planeta a 10° ou mais: os sete como não visíveis;
  - Mercúrio logo antes e logo depois do nascer do sol: de "a olho nu" para "com telescópio";
  - Lisboa à noite: o hemisfério norte.

## Pegadinhas

- **Sinais das coordenadas.** Sul e oeste são negativos: São Paulo é `-23.55, -46.63`. Trocar o
  sinal da longitude põe o observador do outro lado do mundo, e a conta continua "funcionando".
- **`Equator` com `true, true`.** O `Horizon` espera as coordenadas da data. Com `false`, a
  posição sai um pouco deslocada.
- **Planeta "no céu" de dia não é planeta visto.** Com o céu claro, mesmo no telescópio só Vênus,
  Júpiter e às vezes Marte aparecem na prática. A lista diz "com telescópio", mas não promete
  mais que isso.
- **`Date` é um instante, não um horário.** A biblioteca trabalha com instantes (UTC), então a
  conta não depende do fuso do local nem do navegador.

## Comandos úteis

Ver a altura de Júpiter agora em São Paulo, sem instalar nada. Abra uma página qualquer (por
exemplo, https://example.com), aperte F12, vá na aba Console e cole:

```js
const Astronomy = await import('https://esm.sh/astronomy-engine@2.1.19');
const saoPaulo = new Astronomy.Observer(-23.55, -46.63, 760);
const now = new Date();
const position = Astronomy.Equator(Astronomy.Body.Jupiter, now, saoPaulo, true, true);
const sky = Astronomy.Horizon(now, saoPaulo, position.ra, position.dec, 'normal');
console.log(`Júpiter: ${sky.altitude.toFixed(1)}° de altura, azimute ${sky.azimuth.toFixed(0)}°`);
```

- O `import()` com a URL do [esm.sh](https://esm.sh) baixa a biblioteca na hora, só para o
  console. No app ela vem do npm, pelo Vite.
- Altura negativa quer dizer que Júpiter está abaixo do horizonte agora.
- Troque `Body.Jupiter` por `Body.Venus` ou `Body.Saturn`, ou os números do `Observer` pelos de
  outro lugar.

O próximo pôr do sol, no horário de Brasília, no mesmo console. Trocando o último `1` por `-1`,
sai o pôr anterior:

```js
const sunset = Astronomy.SearchRiseSet(Astronomy.Body.Sun, saoPaulo, -1, now, 1);
sunset.date.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
```
