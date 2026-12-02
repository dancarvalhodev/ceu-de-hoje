# Locais de observação (`Location`)

## O que é

O lugar de onde o usuário observa o céu: nome, latitude, longitude e fuso (IANA, ex.:
`America/Sao_Paulo`). Um usuário tem vários locais (`hasMany`); cada local pertence a um usuário.

## Analogia

Os **endereços salvos num app de entrega**: cada conta tem os seus, e apagar a conta apaga a
lista junto.

## Como funciona aqui

- **Gerado com `just artisan make:model Location -mf`:** model, migration (`-m`) e factory (`-f`)
  de uma vez.
- **Convenções do Eloquent** ([docs](https://laravel.com/docs/13.x/eloquent#eloquent-model-conventions)):
  model `Location` → tabela `locations`; `$this->belongsTo(User::class)` procura a coluna
  `user_id`; `hasMany(Location::class)` no `User` procura `locations.user_id`. Nada disso é
  configurado.
- **Migration:** `foreignId('user_id')->constrained()->cascadeOnDelete()` cria a coluna, a chave
  estrangeira para `users.id` (deduzida do nome) e o `ON DELETE CASCADE`. Latitude
  `decimal(8, 6)` e longitude `decimal(9, 6)`: 6 casas são uns 11 cm.
- **Casts `float`:** o MySQL devolve `decimal` como string; o cast entrega número ao PHP (e, mais
  adiante, à chamada do Open-Meteo).
- **`#[Fillable]`** (atributo do Laravel 13, igual ao do `User`) lista o que pode entrar por
  `create()`/`update()`. O `user_id` fica de fora de propósito: vem sempre do usuário logado, via
  relação (`$user->locations()->create(...)`), nunca do formulário.
- **Factory:** `user_id => User::factory()` cria um dono quando o teste não informa um;
  `->for($user)` usa um dono existente.

### Cadastro (CRUD)

- **`Route::resource('locations', ...)->except('show')`** cria as 6 rotas nomeadas
  (`locations.index`, `.create`, `.store`, `.edit`, `.update`, `.destroy`) apontando para os
  métodos de mesmo nome do `LocationController` (gerado com `make:controller --resource
  --model=Location`). Veja com `just artisan route:list`.
- **Route model binding:** em `edit(Location $location)`, o `{location}` da URL vira o model
  buscado por id; id inexistente dá 404 sozinho. Detalhes em `route-model-binding.md`.
- **`$request->user()->locations()->create(...)`** grava já com o `user_id` do logado.
- **`UpdateLocationRequest` herda do `StoreLocationRequest`:** mesmas regras e mensagens.
- **Lista e exclusão em Blade; criar e editar em React** (etapa 5). O menu e a faixa verde
  continuam no `<x-layout>` nas duas.
- **Um formulário, duas páginas:** `create` e `edit` devolvem `Inertia::render('Locations/Create')`
  e `Inertia::render('Locations/Edit')`. As duas páginas usam o componente
  `resources/js/Components/LocationForm.jsx` (`react.md`). O controller manda como props:
  - `location`: os quatro campos. No `create`, vazios e com o fuso `America/Sao_Paulo`; no
    `edit`, `$location->only(...)`, nunca o model inteiro, porque as props vão no HTML;
  - `timezones`: `DateTimeZone::listIdentifiers()`, a mesma lista da regra `timezone` do Form
    Request;
  - `action`: a URL de envio, montada com `route()`, porque o JS não tem `route()` (sem Ziggy ou
    Wayfinder).
- **Verbo:** o `LocationForm` recebe `method="post"` ou `method="put"` e envia com
  `submit(method, action)`. O `useForm` manda o `PUT` de verdade, sem o `@method('PUT')` do HTML.
  A exclusão, que continua em Blade, ainda usa `@method('DELETE')`.
- **Erros de validação:** o Form Request não mudou. Quando a validação falha, o Inertia entrega
  as mensagens ao `errors` do `useForm`, e o formulário as mostra embaixo de cada campo.
- **Mensagem de sucesso:** `store` e `update` montam
  `redirect()->route('locations.index')->with('status', ...)` (o flash é gravado na hora) e o
  passam para `Inertia::location()`. Assim o navegador sai do React e abre a lista Blade inteira,
  onde o `<x-layout>` mostra `session('status')`. Detalhes em `inertia.md`. O `destroy` continua
  com o `redirect()->with()` de sempre.

## Pegadinhas

- **Decimal com vírgula no formulário:** o `<input type="number">` segue o idioma do navegador.
  Em português, digite `-23,55`; com ponto, o navegador pode recusar. Ele envia sempre com ponto
  (`-23.55`), então o Form Request e o banco recebem o valor certo.

- **Fuso padrão `America/Sao_Paulo` (decisão do dev):** acerta para a maior parte do público.
  Desde a etapa 5, "Novo local" já abre com o fuso do navegador, e o padrão só vale quando esse
  fuso não está na lista do PHP (`geolocation.md`). A pontuação não depende do fuso (usa as
  nuvens do momento da consulta), mas os horários do alerta (etapa 4) e dos planetas (etapa 7)
  dependem.

- **Editar e excluir passam pela `LocationPolicy`** (`Gate::authorize`): local de outro usuário
  dá 403. Detalhes em `authorization.md`.

- **Migração nova = arquivo novo.** Depois do `just migrate`, não edite esta migration; mudanças
  vão num `make:migration` novo.
- **`$user->locations` × `$user->locations()`:** sem parênteses é a coleção já carregada; com
  parênteses é a consulta (para `create()`, `where()`...).

## Comandos úteis

```bash
just artisan make:model Location -mf
just artisan migrate:status
```
