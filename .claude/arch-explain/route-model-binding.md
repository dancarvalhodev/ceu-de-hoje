# Route model binding

## O que é

O Laravel transforma o pedaço variável da URL (`{location}`) no model já buscado no banco e o
entrega pronto ao controller ([docs](https://laravel.com/docs/13.x/routing#route-model-binding)).

- Sem `find()` no controller.
- Sem `if (! $location) abort(404)`.

No Laminas, você pegaria `$this->params()->fromRoute('id')` e faria o `find()` e o 404 à mão.
Aqui o framework faz os dois.

## Analogia

O **guarda-volumes**. Você entrega a ficha número 7 (o id na URL) e recebe a mala (o model). Se
não existe mala 7, o atendente já responde "não temos" (404) e nem chama você para dentro.

## Como funciona aqui

```php
Route::resource('locations', LocationController::class)->except('show');
// gera, entre outras: GET /locations/{location}/edit

public function edit(Location $location)   // GET /locations/7/edit
```

1. A rota tem o parâmetro `{location}`.
2. O método tem um parâmetro **com o mesmo nome** (`$location`) **e com o tipo do model**
   (`Location`).
3. O middleware `SubstituteBindings`, que já vem no grupo `web`, busca o local 7 e o põe no lugar
   do `7`.
4. Não achou? Vira **404**.

**A convenção é o passo 2:** nome igual e tipo de model. Com outro nome (`Location $local`), o
Laravel não faz o vínculo e entrega um model vazio.

## Pegadinhas

- **Binding não é autorização.** Ele busca o local 7 de qualquer usuário. Quem barra o intruso é
  a Policy (`authorization.md`).
- **`route('locations.edit', $location)` faz o caminho inverso:** recebe o model e põe o id na URL.
- **Buscar por outra coluna:** `{location:slug}` na rota.

## Comandos úteis

```bash
just artisan route:list --path=locations   # ver o {location} de cada rota
```
