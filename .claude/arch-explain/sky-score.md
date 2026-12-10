# Pontuação de observabilidade e a tela "Céu agora"

## O que é

Uma nota de 0 a 10 que diz se o céu está bom para observar **agora**, no local do usuário. Junta
dois fatores:

- **nuvens de agora:** do Open-Meteo, pelo `ForecastService` (`http-client.md`);
- **iluminação da lua:** do pacote `solaris/php-moon-phase`, pela classe `MoonPhase`.

## Analogia

Uma janela com duas cortinas.

- **As nuvens são uma cortina grossa.** Fechada, não se vê nada.
- **A lua é uma cortina fina.** Mesmo toda fechada, ainda deixa ver metade das estrelas, porque o
  brilho dela apaga só as mais fracas.

## Como funciona aqui

### A conta

A nota começa em 10 e perde por dois motivos:

- **Nuvens tiram na mesma proporção:** 30% de nuvens deixam 70% da nota. Céu fechado dá 0.
- **A lua tira até metade:** nova não tira nada, meia-lua tira um quarto, cheia tira metade.

```
nota = 10 × (1 − nuvens / 100) × (1 − 0,5 × iluminação)
```

Arredondada a uma casa decimal.

| Céu | Lua | Nota |
|---|---|---|
| Limpo | Nova | 10 |
| Limpo | Cheia | 5 |
| Metade nublado | Nova | 5 |
| Metade nublado | Cheia | 2,5 |
| Fechado | Qualquer | 0 |

**No código:** `app/Services/SkyScore.php`, método `calculate(int $cloudCover, float
$moonIllumination): float`. Só faz a conta, não busca nada.

### A tela "Céu agora"

- **Rota:** `GET /sky` (nome `sky`), só para usuário logado.
- **`SkyController`** é um [controller invocável](https://laravel.com/docs/13.x/controllers#single-action-controllers):
  uma ação só, no `__invoke`. Gerado com `make:controller SkyController --invokable`.
- **Os três serviços chegam como parâmetros do `__invoke`.** O container lê os tipos e entrega
  as instâncias ([method injection](https://laravel.com/docs/13.x/controllers#method-injection)).
  No Laminas, você registraria uma factory; aqui não há registro.
- **Qual local:**
  - sem `?location=`, o primeiro em ordem alfabética;
  - com `?location=3`, `$request->user()->locations()->findOrFail(3)`. Busca **só entre os locais
    do usuário**, então o id de outra pessoa vira 404, sem precisar da Policy.

### As props da página

O controller devolve `Inertia::render('Sky', [...])` com números crus:

| Prop | O que é |
|---|---|
| `locations` | `id` e `name` de cada local, para o seletor |
| `location` | `id`, `name`, `latitude` e `longitude` do local escolhido (as duas últimas para os planetas, `planets.md`) |
| `score` | a nota (`7.3`), ou `null` |
| `cloudCover` | nuvens de 0 a 100, ou `null` |
| `moon` | `name` (a fase em português) e `illumination` (de 0 a 1) |
| `skyUrl`, `createLocationUrl` | URLs montadas com `route()` |

- **Os componentes formatam** ("7,3", "12% do céu") e a página `Sky.jsx` os monta (`react.md`). O
  fundo e o selo abaixo da nota seguem a faixa da nota (`visual.md`).
- **Trocar de local:** o `LocationPicker` chama `router.get(skyUrl, { location: id })`. A URL vira
  `/sky?location=N`, e o botão voltar funciona.
- **Sem locais:** só `locations` vazio e as URLs. A página mostra um aviso com link para cadastrar,
  e nada é pedido ao Open-Meteo.

### Open-Meteo fora do ar

- **O controller pega a falha** com `catch (HttpClientException)`. Essa classe é a mãe das duas
  falhas possíveis: erro HTTP e falta de conexão.
- **`score` e `cloudCover` chegam `null`.** A página mostra "Previsão indisponível agora…" no lugar
  da nota, esconde as nuvens e continua mostrando a lua.
- **A falha vai para o log** com `Log::warning('Open-Meteo unavailable', [...])`
  ([logging](https://laravel.com/docs/13.x/logging)). É `warning` porque a falha é esperada: não
  é bug do app.
- **Nada fica no cache.** A próxima visita tenta de novo (`http-client.md`).

### Testes

- `tests/Unit/SkyScoreTest.php`: a tabela acima como dataset.
- `tests/Feature/SkyTest.php`: com `Http::fake` (nuvens 0%) e `travelTo` numa lua cheia
  conhecida, a nota dá sempre 5,0.
- `tests/Feature/SkyForecastFailureTest.php`: erro 500, falha de conexão, log e cache.

## Pegadinhas

- **A posição da lua não entra.** Uma lua cheia que ainda não nasceu não atrapalha, mas a nota
  desconta mesmo assim. Simplificação aceita.
- **Unit test sem Laravel.** O `SkyScore` não tem dependências, então o teste faz `new SkyScore`
  em `tests/Unit`, sem subir o app.

## Comandos úteis

```bash
just test SkyScore
just test SkyTest
just tinker
> (new App\Services\SkyScore)->calculate(30, 0.5)   // 5.3
```
