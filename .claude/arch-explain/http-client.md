# HTTP Client, cache e o Open-Meteo

## O que é

O [HTTP Client](https://laravel.com/docs/13.x/http-client) do Laravel é uma camada fina sobre o
Guzzle.

- Em vez de `new Client()`, opções e `json_decode` à mão, você escreve `Http::get($url, $query)`.
- Recebe um objeto `Response`, com atalhos para status e JSON.

Aqui, ele busca as nuvens de agora no [Open-Meteo](https://open-meteo.com), e o resultado fica
1 hora no cache.

## Analogia

O Guzzle é a **cozinha completa**. O `Http` é o **balcão do restaurante**: você faz o pedido numa
linha e recebe o prato pronto. Nos testes, dá para trocar a cozinha por uma de mentira
(`Http::fake`) sem que o cliente perceba.

## Como funciona aqui

### A chamada

```php
$response = $this->http->timeout(5)->get('https://api.open-meteo.com/v1/forecast', [
    'latitude' => $location->latitude,
    'longitude' => $location->longitude,
    'current' => 'cloud_cover',
])->throw();

$cloudCover = $response->json('current.cloud_cover');

if ($cloudCover === null) {
    throw new RequestException($response);
}
```

- **O segundo argumento do `get()`** vira a query string.
- **`->throw()`:** por padrão, o client **não** lança exceção em 4xx e 5xx (o Guzzle lança). O
  `throw()` faz um erro HTTP virar `RequestException`. Falha de conexão já vira
  `ConnectionException` sozinha.
- **`->timeout(5)`:** desiste depois de 5 segundos e lança `ConnectionException`. Sem ele, o
  client espera 30 s, e a página fica carregando esse tempo todo se a API travar.
- **`->json('current.cloud_cover')`:** decodifica e pega a chave com notação de ponto. Se a chave
  não vier, devolve `null`.
- **Resposta 200 sem o valor:** o serviço lança a mesma `RequestException` de um erro HTTP. Quem
  chama (`SkyController` e `CheckSkyJob`) já trata essa exceção, e nada vai para o cache.

Fica em `app/Services/ForecastService.php`, método `currentCloudCover()`.

### O Open-Meteo

Exemplo para abrir no navegador (São Paulo):

```
https://api.open-meteo.com/v1/forecast?latitude=-23.55&longitude=-46.63&current=cloud_cover
```

- **Sem chave de API.**
- **`current=cloud_cover`** pede só a cobertura de nuvens de agora.
- **Da resposta, o app usa só** `current.cloud_cover`, de 0 a 100 (%). O valor muda a cada 15
  minutos.

### Cache da resposta

```php
return $this->cache->remember($cacheKey, self::CACHE_SECONDS, function () use ($location) {
    // ... chamada ao Open-Meteo ...
});
```

- **`remember(chave, segundos, função)`** ([docs](https://laravel.com/docs/13.x/cache#retrieve-store)):
  tem no cache? Devolve sem chamar a função. Não tem? Chama, guarda e devolve. É o "`get`, e se
  não tiver, calcula e faz `set`" que você escreveria à mão no Redis.
- **Duração:** 1 hora (`CACHE_SECONDS = 3600`).
- **Chave:** `cloud-cover:{latitude},{longitude}`. Dois locais no mesmo ponto, mesmo de usuários
  diferentes, usam a mesma resposta.
- **A função lançou exceção?** Nada é guardado, e a próxima consulta tenta a API de novo.
- **Onde fica:** Redis em dev e produção, memória (`array`) nos testes.

### Facade ou construtor

Há duas portas para o mesmo objeto:

| Porta | Exemplo | Onde o projeto usa |
|---|---|---|
| Facade | `Http::get(...)`, `Cache::remember(...)` | controllers e testes |
| Construtor | `__construct(private Factory $http, private Repository $cache)` | classes de `app/Services/` |

- **Facade** ([docs](https://laravel.com/docs/13.x/facades)): uma classe estática que só repassa a
  chamada para um objeto guardado no container. É como um **ramal de telefone**: você disca
  "Financeiro" sem saber quem está na mesa hoje. No teste, o `Http::fake()` põe um substituto na
  mesa.
- **Construtor:** o `ForecastService` pede os objetos pelo tipo, e o container entrega sozinho. No
  Laminas, você registraria uma factory no `ServiceManager`; aqui não há registro.
- **As duas portas chegam ao mesmo objeto.** Um `Http::fake()` no teste vale para as duas.
- **Por que construtor nos serviços:** a assinatura mostra do que a classe depende.

### Nos testes

```php
Http::fake([
    'api.open-meteo.com/*' => Http::response(['current' => ['cloud_cover' => 92]]),
]);

Http::assertSent(fn (Request $request) => $request['current'] === 'cloud_cover');
```

- **`Http::fake([...])`:** padrão de URL → resposta falsa. Nada sai para a rede.
- **`Http::preventStrayRequests()`:** uma requisição sem fake vira exceção, em vez de ir para a
  internet sem ninguém perceber. Vale para todo feature test: está no `beforeEach` do
  `tests/Pest.php`, então o teste não precisa chamá-lo.
- **`Http::assertSent()` e `assertSentCount()`:** conferem o que foi pedido. `$request['x']` lê um
  parâmetro da query.
- **Falhas:** `Http::response('...', 500)` simula erro HTTP, e `Http::failedConnection()` simula
  falta de conexão.

## Pegadinhas

- **Sem `->throw()`, um 500 passa calado,** e o `json()` devolve `null`.
- **Coordenadas arredondadas:** a API responde com o ponto da grade mais próximo (`-23.514938` em
  vez de `-23.55`). Não use o `latitude` da resposta.
- **Em dev, o valor fica 1 hora no cache.** Para forçar uma consulta nova:
  `just artisan cache:clear`.

## Comandos úteis

```bash
just test ForecastServiceTest
just artisan cache:clear
just tinker
> Http::get('https://api.open-meteo.com/v1/forecast', ['latitude' => -23.55, 'longitude' => -46.63, 'current' => 'cloud_cover'])->json('current.cloud_cover')
```
