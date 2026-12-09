# Planetas visíveis e a astronomy-engine

## O que é

A lista de planetas da tela "Céu agora" (etapa 7 do cronograma). Para cada local, ela mostra os
planetas que ficam altos o bastante na noite de hoje e a janela de horário de cada um.

A conta roda **no navegador**, com a biblioteca [astronomy-engine](https://github.com/cosinekitty/astronomy):

- **versão 2.1.19**, licença MIT, sem dependências;
- **tamanho:** a documentação fala em menos de 120 KB minificado. O peso real no nosso bundle é
  medido na etapa 2;
- **precisão:** até 1 minuto de arco (1/60 de grau) de diferença para as efemérides da NASA.
  Para olhar o céu, sobra.

O servidor não calcula nada de planeta. Ele só manda a latitude, a longitude e o fuso do local
escolhido.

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

Para saber quando é noite, a biblioteca procura o pôr e o nascer do sol do local, com
`SearchRiseSet`.

### As funções que o hook vai usar

| Função | Para quê | Documentação |
|---|---|---|
| `new Observer(latitude, longitude, altitude)` | O local de onde se observa. Latitude sul e longitude oeste são **negativas**. A altitude é em metros acima do mar (0 serve). | [Observer](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Observer) |
| `Body` | Os nomes dos astros: `Body.Mercury`, `Body.Venus`, `Body.Mars`, `Body.Jupiter`, `Body.Saturn`, `Body.Uranus`, `Body.Neptune`, `Body.Sun`. | [Body](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Body) |
| `Equator(body, date, observer, true, true)` | Passo 2: o "endereço no céu" (`ra` e `dec`) do planeta, visto do local. Os dois `true` pedem as coordenadas da data e a correção da aberração da luz, que é o que o `Horizon` espera. | [Equator](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Equator) |
| `Horizon(date, observer, ra, dec, 'normal')` | Passo 3: devolve `{ altitude, azimuth }` em graus. `'normal'` liga a correção da refração. | [Horizon](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Horizon) |
| `SearchRiseSet(Body.Sun, observer, direction, date, limitDays)` | O próximo nascer (`direction` +1) ou pôr (-1) do sol depois de `date`, procurando por até `limitDays` dias. Com `limitDays` **negativo**, procura para trás: é assim que se acha o pôr de ontem. | [SearchRiseSet](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#SearchRiseSet) |

O `date` pode ser um `Date` comum do JavaScript. O `SearchRiseSet` devolve um
[`AstroTime`](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#AstroTime),
e o `Date` fica na propriedade `.date`.

### A noite e a lista (decisões da etapa 7)

- **Noite:** do pôr ao nascer do sol. Durante o dia, vale a próxima noite. De madrugada, vale a
  noite que começou no pôr do sol de ontem.
- **Planetas:** os sete além da Terra. Urano e Netuno entram, mesmo sendo visíveis só com
  binóculo ou telescópio.
- **Visível:** 10° de altura ou mais, com refração.
- **Janela:** de 10 em 10 minutos pela noite, o primeiro e o último instante a 10° ou mais.
- **Horários no fuso do local**, não no fuso do navegador.

O código (função pura, hook `useVisiblePlanets` e componente `PlanetList`) entra a partir da
etapa 2 do plano `.claude/plans/etapa-7-planetas.md`. Este documento é atualizado na etapa 5.

## Pegadinhas

- **Sinais das coordenadas.** Sul e oeste são negativos: São Paulo é `-23.55, -46.63`. Trocar o
  sinal da longitude põe o observador do outro lado do mundo, e a conta continua "funcionando".
- **`Equator` com `true, true`.** O `Horizon` espera as coordenadas da data. Com `false`, a
  posição sai um pouco deslocada.
- **`direction` é número, não texto.** +1 é nascer, -1 é pôr. Qualquer outro valor lança erro.
- **`SearchRiseSet` pode devolver `null`** quando o sol não nasce ou não se põe no período, como
  na noite polar. Isso fica fora desta etapa, mas o código não pode quebrar.
- **O pôr do sol já considera a refração e a borda do disco solar.** Não precisa ajustar.
- **`Date` é um instante, não um horário.** A biblioteca trabalha com instantes (UTC). O fuso só
  entra na hora de **mostrar**, com `Intl.DateTimeFormat` e a opção `timeZone`.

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
