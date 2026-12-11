# Autenticação (registro, login e logout)

## O que é

Login feito à mão, sem starter kit, como no curso Getting Started with Laravel.

- **O Laravel dá as peças:** a sessão, a facade `Auth`, os middlewares `auth` e `guest` e o hash
  de senha.
- **O projeto escreve o resto:** rotas, controllers e páginas React.

## Analogia

A **portaria de um prédio**.

- **Registro** é o cadastro do morador. Ele já sai com o crachá na mão (`Auth::login`).
- **Middleware `auth`** é o porteiro que barra quem não tem crachá.
- **Middleware `guest`** manda de volta quem já entrou e tenta se cadastrar de novo.

## Como funciona aqui

### Rotas

| Rota | Nome | Middleware | Quem atende |
|---|---|---|---|
| `GET /register` | `register` | `guest` | `Auth\RegisterPageController` → `Pages/Auth/Register.jsx` |
| `POST /register` | `register.store` | `guest`, `throttle:5,1` | `Auth\RegisterController` |
| `GET /login` | `login` | `guest` | `Auth\LoginPageController` → `Pages/Auth/Login.jsx` |
| `POST /login` | `login.store` | `guest`, `throttle:5,1` | `Auth\LoginController` |
| `POST /logout` | `logout` | `auth` | `Auth\LogoutController` |

**`throttle:5,1`** ([rate limiting](https://laravel.com/docs/13.x/routing#rate-limiting)) é um
middleware nativo: no máximo 5 envios por minuto, por IP. O 6º recebe **429 Too Many Requests**.
Barra quem tenta adivinhar senhas e quem cria contas em massa. O contador fica no cache (Redis).
É uma catraca: passa um de cada vez, e depois de cinco ela trava por um minuto.

Todos são controllers invocáveis: uma ação só, no método `__invoke`. As páginas de login e
registro têm controller próprio só para mandar a URL do formulário com `route()` (`inertia.md`,
"`Route::inertia()`").

### Registro

- **Validação no `RegisterRequest`**
  ([Form Request](https://laravel.com/docs/13.x/validation#form-request-validation)). O Laravel
  valida antes de chamar o controller. É o `InputFilter` do Laminas, rodado sozinho.
- **Se falhar,** os erros chegam ao `errors` do `useForm` (`react.md`). Os campos continuam
  preenchidos, porque a página não recarrega.
- **Mensagens em português** ficam no método `messages()` do Form Request.
- **E-mail em minúsculas:** o `prepareForValidation()` do `RegisterRequest` roda **antes** das
  regras e troca o e-mail por `Str::lower(...)`
  ([docs](https://laravel.com/docs/13.x/validation#preparing-input-for-validation)). "Ana@Example.com"
  é salvo como "ana@example.com", e o `unique` compara já em minúsculas.
- **Sem `Hash::make` no controller.** O model `User` tem o cast `'password' => 'hashed'`, que gera
  o hash ao salvar.
- **`User::create($request->validated())`:** só os campos validados chegam ao model. O
  `password_confirmation` não entra no `validated()`.
- **`#[Fillable]` no `User`** limita o que pode ser preenchido de uma vez
  ([mass assignment](https://laravel.com/docs/13.x/eloquent#mass-assignment)).
- **`Auth::login($user)` e `session()->regenerate()`:** entra com o usuário novo e troca o id da
  sessão, contra roubo de sessão.

### Login

- **`Auth::attempt($credentials)`** busca o usuário pelo e-mail e confere a senha contra o hash.
- **Falhou?** Volta com a mesma mensagem para e-mail inexistente e senha errada. Assim não revela
  quem tem conta.
- **`redirect()->intended(...)`:** quem foi barrado em `/locations` volta para `/locations` depois
  do login. Quem abriu o login direto cai na lista de locais.

### Logout

- `Auth::logout()`, `session()->invalidate()` (apaga a sessão) e `regenerateToken()` (novo token
  CSRF).
- **É `POST`,** para que um link de outro site não derrube a sessão de ninguém. No React, é o
  `<Link method="post" as="button">` do menu.

### Menu

O `Layout.jsx` mostra "Entrar" e "Criar conta" ou "Céu agora", "Meus locais" e "Sair",
conforme o `auth.user` que o `share()` manda a toda página (`inertia.md`).

## Pegadinhas

- **Os middlewares redirecionam pelo nome da rota.** O `auth` manda o visitante para a rota
  `login`; o `guest` manda quem está logado para a rota `home`. Renomear essas rotas quebra os
  redirecionamentos. Dá para mudar em `bootstrap/app.php`, com `redirectGuestsTo` e
  `redirectUsersTo`.
- **O `throttle` também conta nos testes.** Um teste que faz mais de cinco `post()` no login
  recebe 429 a partir do sexto. Cada teste começa com o cache limpo, então um não atrapalha o
  outro.

## Comandos úteis

```bash
just artisan route:list --except-vendor      # rotas do app, com nome
just artisan route:list --except-vendor -v   # o mesmo, com os middlewares
just test LoginTest
```
