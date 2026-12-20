# Céu de Hoje

[![CI](https://github.com/dancarvalhodev/ceu-de-hoje/actions/workflows/ci.yml/badge.svg)](https://github.com/dancarvalhodev/ceu-de-hoje/actions/workflows/ci.yml)

Diz se o céu está bom para observar agora, no seu local, e avisa por e-mail quando vale a pena
olhar para cima. No ar em **https://ceudehoje.danielcarvalho.dev**.

> **In English:** Céu de Hoje ("Today's Sky") tells you whether the sky is good for stargazing
> right now, wherever you are. It combines the current cloud cover with the moon's illumination
> into a score from 0 to 10, e-mails you at 8 pm when the score is 7 or higher, and lists which
> planets you can see. Built with Laravel 13, React with Inertia and Tailwind CSS; the interface
> is in Portuguese. Live at https://ceudehoje.danielcarvalho.dev.

<p align="center">
  <img src="docs/images/sky-mobile.png" width="320" alt="Tela Céu agora no celular: San Pedro de Atacama com pontuação 9,8, céu limpo e lua crescente">
</p>

## O que faz

### Céu agora

Uma pontuação de observabilidade de 0 a 10 para o local escolhido, com a cobertura de nuvens do
momento e a fase da lua. O fundo muda de cor com a pontuação: cinza com o céu ruim, roxo com o
razoável e o crepúsculo laranja quando vale a pena observar.

<p align="center">
  <img src="docs/images/sky-bands.png" alt="A mesma tela em três locais: São Paulo nublado com 0,0, Londres parcial com 5,4 e San Pedro de Atacama limpo com 9,8, cada um com uma cor de fundo">
</p>

### Planetas no céu agora

Os sete planetas, cada um marcado como visível a olho nu, com telescópio ou de nenhuma forma
naquele momento. O cálculo roda no navegador.

<p align="center">
  <img src="docs/images/sky-desktop.png" width="720" alt="Tela Céu agora no computador, com a pontuação, as nuvens, a lua e a lista dos sete planetas">
</p>

### Locais

Cada usuário cadastra de onde observa (nome, latitude, longitude e fuso horário), digitando ou
com o botão "Usar minha localização".

<p align="center">
  <img src="docs/images/location-form.jpg" width="320" alt="Formulário Novo local preenchido com Parque do Ibirapuera, latitude, longitude e fuso America/Sao_Paulo">
</p>

### Alerta diário

Todo dia às 20h (horário de São Paulo), um e-mail para quem tem um local com pontuação 7 ou
mais, com um link para a tela daquele local.

<p align="center">
  <img src="docs/images/alert-email.png" width="320" alt="E-mail O céu está bom hoje, com San Pedro de Atacama, pontuação 9,8 e o botão Ver o céu agora">
</p>

### Instalar como app (PWA)

O app pode ser instalado no celular e no computador, com ícone próprio e janela sem a barra do
navegador: no Chrome e no Edge, pelo ícone de instalar na barra de endereço (ou "Adicionar à tela
inicial" no Android); no iPhone, pelo Safari, em Compartilhar → "Adicionar à Tela de Início". Sem
internet, ele mostra uma página "Sem conexão" em vez do erro do navegador.

## Como a pontuação funciona

A pontuação começa em 10 e perde por dois motivos: as **nuvens** tiram na mesma proporção (céu
fechado dá 0), e a **lua** tira até metade (nova não tira nada, cheia tira metade).

```
pontuação = 10 × (1 − nuvens / 100) × (1 − 0,5 × iluminação da lua)
```

Arredondada a uma casa decimal.

| Céu | Lua | Pontuação |
|---|---|---|
| Limpo | Nova | 10 |
| Limpo | Cheia | 5 |
| Metade nublado | Nova | 5 |
| Metade nublado | Cheia | 2,5 |
| Fechado | Qualquer | 0 |

As nuvens vêm da API do Open-Meteo; a iluminação da lua é calculada localmente.

## Como funciona por dentro

```mermaid
flowchart LR
    OM["Open-Meteo<br/>nuvens agora"] -->|"cache de 1h"| FS[ForecastService]
    MP["MoonPhase<br/>iluminação da lua"] --> SS
    FS --> SS["SkyScore<br/>nota de 0 a 10"]

    SS --> SC[SkyController]
    SC -->|"props pelo Inertia"| UI["Tela Céu agora<br/>(React)"]

    SCH["Scheduler<br/>todo dia às 20h"] --> Q[("Fila no Redis")]
    Q --> JOB[CheckSkyJob]
    JOB -->|"cada local do usuário"| SS
    JOB -->|"melhor local com nota ≥ 7"| MAIL[GoodSkyAlert]
    MAIL --> RS[Resend]
```

A mesma pontuação serve à tela e ao alerta. Na tela, ela é calculada a cada visita; no alerta,
o Job calcula a de cada local e manda um e-mail só, com o melhor.

## Decisões técnicas

- **Login feito à mão, sem starter kit.** Registro, login e logout com controllers, Form Requests
  e o middleware `auth`, sem Breeze, Jetstream ou Fortify, para entender a sessão e o `Auth` do
  Laravel por dentro ([`app/Http/Controllers/Auth`](app/Http/Controllers/Auth)).
- **Infraestrutura Docker própria, sem Sail.** Caddy, php-fpm, MySQL, Redis e Mailpit no Compose,
  comandados pelo `just`; o computador não precisa de PHP nem de Node
  ([`compose.yaml`](compose.yaml), [`justfile`](justfile)).
- **Regra de negócio em serviços testados sem rede.** `ForecastService`, `MoonPhase` e `SkyScore`
  recebem as dependências pelo construtor. Os testes trocam o Open-Meteo por `Http::fake()`, e
  uma chamada sem fake derruba o teste. A previsão fica 1 hora no cache, com a chave pelas
  coordenadas ([`app/Services`](app/Services)).
- **Alerta num Job diário na fila.** O Scheduler põe o `CheckSkyJob` na fila do Redis às 20h. Se
  o Open-Meteo falhar num local, o Job registra o aviso e segue com os outros
  ([`app/Jobs/CheckSkyJob.php`](app/Jobs/CheckSkyJob.php)).
- **React com Inertia, sem API.** O controller manda só as props que a página usa e as URLs já
  montadas com `route()`. O local escolhido fica na URL (`/sky?location=3`), sem estado no React
  ([`app/Http/Controllers/SkyController.php`](app/Http/Controllers/SkyController.php)).
- **Planetas calculados no navegador.** Uma função pura com a astronomy-engine, envolvida num
  `useMemo`, testada no Vitest contra as efemérides do JPL Horizons, da NASA
  ([`resources/js/lib/visiblePlanets.js`](resources/js/lib/visiblePlanets.js)).
- **Fundo em três faixas.** Uma camada de gradiente por faixa, trocadas por transição de
  opacidade, que o CSS sabe animar. O contraste AA foi conferido em cada faixa, e com "reduzir
  movimento" a troca é instantânea
  ([`resources/js/Components/Layout.jsx`](resources/js/Components/Layout.jsx)).
- **Deploy em ARM.** O GitHub Actions gera imagens ARM, publica no GitHub Container Registry e
  sobe a versão nova por SSH numa VM Always Free da Oracle. A migração roda na subida do
  container, e voltar uma versão é subir a imagem de um commit anterior
  ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

## Stack

- **Laravel 13** com **PHP 8.5**
- Telas em **React 19** com **Inertia 3**, **Tailwind CSS 4** e **Vite 8**
- **astronomy-engine** (posição dos planetas) e **SweetAlert2** (confirmações)
- **MySQL 8.4** e **Redis 8.4** (sessão, cache e fila)
- **Caddy 2**, **Docker Compose** e **just** para os comandos
- **Pest**, **Vitest**, **Pint** e **Larastan**
- **GitHub Actions** para CI e deploy, **Oracle Cloud** (ARM) para hospedar
- **Resend** para os e-mails
- **Open-Meteo** (cobertura de nuvens) e **solaris/php-moon-phase** (fase da lua)

## Rodar localmente

Pré-requisitos: **Docker** (com o Compose v2) e **[just](https://github.com/casey/just)**. Não é
preciso PHP, Composer nem Node no computador: tudo roda nos containers.

```bash
git clone https://github.com/dancarvalhodev/ceu-de-hoje.git
cd ceu-de-hoje
just install
just artisan db:seed
```

O `just install` cria o `.env`, sobe os containers, instala as dependências, gera a chave, roda as
migrações e compila os assets. O `db:seed` cria um usuário de demonstração com três locais (São
Paulo, San Pedro de Atacama e Londres). Depois:

- App: http://localhost, entrando com `demo@example.com` e a senha `password` (só no ambiente
  local)
- Mailpit (e-mails de desenvolvimento): http://localhost:8025

Para conferir o código:

```bash
just test       # Pest
just npm test   # Vitest
just stan       # Larastan
just cs         # Pint
```

`just` sem argumentos lista os outros comandos.

## Limitações conhecidas

- O alerta ainda não tem um link para cancelar, e o e-mail do cadastro não é verificado. Os dois
  ficaram para uma versão 2 ([`docs/PROJETO.md`](docs/PROJETO.md)).

## Deploy

Cada push na `master` dispara o GitHub Actions: os testes rodam, as imagens de produção (PHP e
Caddy, para ARM) são publicadas no GitHub Container Registry, e o workflow entra na VM da Oracle
por SSH para baixar as imagens e subir a versão nova com Docker Compose. A migração roda na subida
do container PHP, e o próprio Caddy do app cuida do HTTPS. O passo a passo para montar o servidor
está em [`docs/deploy.md`](docs/deploy.md).
