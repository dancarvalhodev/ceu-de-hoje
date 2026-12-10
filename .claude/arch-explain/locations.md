# Locais de observação (`Location`)

## O que é

O lugar de onde o usuário observa o céu: nome, latitude, longitude e fuso (no formato IANA, como
`America/Sao_Paulo`).

- Um usuário tem vários locais (`hasMany`).
- Cada local pertence a um usuário (`belongsTo`).

## Analogia

Os **endereços salvos num app de entrega**. Cada conta tem os seus, e apagar a conta apaga a lista
junto.

## Como funciona aqui

### Model e tabela

- **Gerado com** `just artisan make:model Location -mf`: model, migration (`-m`) e factory (`-f`)
  de uma vez.
- **Convenções do Eloquent**, sem configurar nada
  ([docs](https://laravel.com/docs/13.x/eloquent#eloquent-model-conventions)):
  - model `Location` → tabela `locations`;
  - `belongsTo(User::class)` → coluna `user_id`;
  - `hasMany(Location::class)` no `User` → `locations.user_id`.
- **Chave estrangeira:** `foreignId('user_id')->constrained()->cascadeOnDelete()` cria a coluna, a
  ligação com `users.id` e o `ON DELETE CASCADE`.
- **Coordenadas:** latitude `decimal(8, 6)` e longitude `decimal(9, 6)`. Seis casas dão uns 11 cm.
- **Cast `float`:** o MySQL devolve `decimal` como texto. O cast entrega número ao PHP.
- **`#[Fillable]`** lista o que pode entrar por `create()` e `update()`. O `user_id` fica de fora
  de propósito: vem sempre do usuário logado, nunca do formulário.
- **Factory:** `User::factory()` cria um dono quando o teste não informa. `->for($user)` usa um
  dono que já existe.

### Rotas

`Route::resource('locations', ...)->except('show')` cria seis rotas nomeadas, ligadas aos métodos
de mesmo nome do `LocationController`:

| Rota | Nome | Faz |
|---|---|---|
| `GET /locations` | `locations.index` | lista |
| `GET /locations/create` | `locations.create` | formulário vazio |
| `POST /locations` | `locations.store` | salva |
| `GET /locations/{location}/edit` | `locations.edit` | formulário preenchido |
| `PUT /locations/{location}` | `locations.update` | atualiza |
| `DELETE /locations/{location}` | `locations.destroy` | exclui |

O controller foi gerado com `make:controller LocationController --resource --model=Location`. O
`{location}` vira o model sozinho (`route-model-binding.md`).

### Salvar

- **`$request->user()->locations()->create(...)`** grava com o `user_id` do usuário logado.
- **Validação:** `StoreLocationRequest`. O `UpdateLocationRequest` herda dele: mesmas regras e
  mensagens.
- **Depois de salvar,** `store`, `update` e `destroy` respondem
  `redirect()->route('locations.index')->with('status', ...)`. A lista aparece com a faixa verde,
  sem recarregar a página (`inertia.md`).

### Telas

Todas são React.

- **Lista (`Locations/Index`):** recebe `createUrl` e, para cada local, só `id`, `name`,
  `latitude`, `longitude`, `timezone`, `editUrl` e `destroyUrl`. O `$locations->map(...)` monta
  esse array, porque o model inteiro iria para o HTML.
- **Excluir:** o botão abre a confirmação do SweetAlert2 (`lib/confirmDelete.js`) e, se o
  usuário aceitar, chama `router.delete(location.destroyUrl)` (`react.md`, `visual.md`).
- **Criar e editar (`Locations/Create` e `Locations/Edit`):** as duas páginas usam o mesmo
  componente, `Components/LocationForm.jsx`. O controller manda:
  - `location`: os quatro campos. No `create`, vazios e com o fuso `America/Sao_Paulo`. No `edit`,
    `$location->only(...)`;
  - `timezones`: `DateTimeZone::listIdentifiers()`, a mesma lista que a regra `timezone` aceita;
  - `action`: a URL de envio, montada com `route()`.
- **Verbo:** o `LocationForm` recebe `method="post"` ou `method="put"`. O `useForm` manda o `PUT`
  de verdade, sem o `@method('PUT')` do Blade.
- **Erros de validação** aparecem embaixo de cada campo, pelo `errors` do `useForm`.

## Pegadinhas

- **Vírgula no formulário:** o `<input type="number">` segue o idioma do navegador. Em português,
  digite `-23,55`. O navegador envia sempre com ponto (`-23.55`), e o Form Request recebe certo.
- **Fuso padrão `America/Sao_Paulo`:** "Novo local" já abre com o fuso do navegador. O padrão só
  vale quando esse fuso não está na lista do PHP (`geolocation.md`). A nota não depende do fuso,
  mas o horário do alerta e, no futuro, o dos planetas dependem.
- **Editar e excluir passam pela `LocationPolicy`.** Local de outro usuário dá 403
  (`authorization.md`).
- **Migration nova = arquivo novo.** Depois do `just migrate`, não edite esta migration. Mudanças
  vão num `make:migration` novo.
- **`$user->locations` × `$user->locations()`:** sem parênteses é a lista já carregada. Com
  parênteses é a consulta, para `create()`, `where()`...

## Comandos úteis

```bash
just artisan route:list --path=locations
just artisan migrate:status
just test LocationTest
```
