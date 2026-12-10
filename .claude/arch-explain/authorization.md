# Autorização (Policy)

## O que é

- **Autenticação** pergunta: **quem é você?** Quem responde é o middleware `auth` (`auth.md`).
- **Autorização** pergunta: **você pode mexer nisto?** Quem responde é a Policy do model:
  `app/Policies/LocationPolicy.php`.

## Analogia

O porteiro (`auth`) deixa o morador entrar no prédio. A **fechadura** (Policy) decide qual
apartamento a chave abre.

## Como funciona aqui

### A Policy

- **Gerada com** `just artisan make:policy LocationPolicy --model=Location`.
- **Tem só `update` e `delete`.** Os dois comparam `$user->id === $location->user_id`.
- **Não tem `view`,** porque não existe tela de detalhe de um local.

### Onde é usada

- **`Gate::authorize('update', $location)`** no `edit` e no `update` do `LocationController`, e
  `'delete'` no `destroy`.
- O Gate chama o método da Policy com o usuário logado e o local.
- **Deu `false`?** O Gate lança uma exceção que vira **403**.
- **O `index` não precisa de Policy.** `$request->user()->locations()` já busca só os locais do
  usuário.

### Como o Gate acha a Policy

[Descoberta automática](https://laravel.com/docs/13.x/authorization#policy-discovery), por
convenção de nome:

1. O Gate recebe `$location`, da classe `App\Models\Location`.
2. Procura `App\Policies\LocationPolicy`: o nome do model mais "Policy".
3. Achou? Chama o método com o nome da habilidade (`update`).

Nada é registrado. O `make:policy` já cria o arquivo no lugar e com o nome que o Gate procura. É
como uma **lista telefônica por sobrenome**. No Laminas, você registraria a regra numa config ou
factory.

Fugir da convenção (outro nome ou outra pasta): o atributo `#[UsePolicy(MinhaPolicy::class)]` no
model.

## Pegadinhas

- **No `update`, a validação roda antes da Policy.** O Form Request valida antes do corpo do
  controller. Um intruso que manda dados inválidos recebe os erros de validação, não 403. Nada é
  salvo de qualquer jeito. Para inverter a ordem, use o middleware `can:update,location` na rota.
- **Policy sem o método pedido nega.** `Gate::authorize('view', ...)` hoje dá 403 para todos.
- **Teste os dois lados.** O dono passa (prova que a Policy foi achada), e o intruso leva 403.

## Comandos úteis

```bash
just artisan make:policy NomePolicy --model=Nome
just test LocationTest
```
