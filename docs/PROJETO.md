# Céu de Hoje

Um app que diz se o céu está bom para observar. Cada usuário cadastra o local de onde
observa; o app cruza a cobertura de nuvens com a fase da lua, dá uma pontuação de observabilidade
de 0 a 10,
avisa por e-mail quando ela vale a pena e mostra quais planetas estarão visíveis.

É um projeto de estudo e de portfólio: o objetivo é aprender Laravel e React fazendo um app pequeno,
completo e publicado, que dê para explicar para qualquer um.

## Stack

- **Laravel 13** com **PHP 8.5**, em infraestrutura Docker própria no modelo do [Wecker](http://github.com/dancarvalhodev/wecker): **Caddy**
  na frente, **php-fpm** (Ubuntu 24.04), worker da fila e scheduler, tudo no Docker Compose e
  comandado pelo `justfile`. Sem Sail.
- **MySQL** (dados), **Redis** (sessão, cache e fila), **Mailpit** (e-mail em desenvolvimento).
- **Blade** até a etapa 4. **React + Inertia** a partir da etapa 5; desde a etapa 6, todas as
  telas são React, e o Blade fica só na casca `app.blade.php` e no e-mail. Vite para os assets.
- **Pest** (testes), **Pint** (padrão de código), **Larastan** (análise estática).
- **GitHub Actions** para CI. Deploy em instância ARM na **Oracle Cloud**.
- Fase da lua: pacote **solaris/php-moon-phase** (cálculo local, sem API).
- APIs externas: **Open-Meteo** (cobertura de nuvens atual, sem chave) e **astronomy-engine**
  (cálculo de planetas no navegador, etapa 7).

## O que não entra

- Starter kit (Breeze, Jetstream, kits React/Vue/Livewire) e Fortify. O login é feito à mão, como
  no curso Getting Started with Laravel.
- React, Inertia ou qualquer framework JS antes da etapa 5. Até ela, a única exceção foi o botão
  "Usar minha localização", em JS puro; na etapa 5 ele passou para o componente React do
  formulário.
- Login social, recuperação de senha, verificação de e-mail, cancelar o alerta, painel de
  admin, API pública, multi-idioma. Podem virar versão 2.

## Limitações conhecidas

- **O alerta não pode ser cancelado, e o e-mail do cadastro não é verificado.** Quem cadastra o
  e-mail de outra pessoa faz essa pessoa receber o alerta das 20h sem um jeito de parar. O
  cadastro tem limite de 5 tentativas por minuto, e o volume fica dentro do plano grátis do
  Resend. A correção (verificação de e-mail e um link para cancelar) é da versão 2.

## Escopo por etapa

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 2. Base do projeto | Projeto e infra Docker (modelo Wecker); registro, login e logout; Pest; CI com Pest, Pint e Larastan; model `Location` com cadastro, Form Request e Policy | Usuário logado cadastra o próprio local e não vê o de outro; CI verde |
| 3. Pontuação de observabilidade | `ForecastService` (Open-Meteo), `MoonPhase`, `SkyScore` (0 a 10), cache, tela "Céu agora" em Blade | A tela mostra pontuação, lua e nuvens atuais do local do usuário; serviço externo testado com `Http::fake` |
| 4. Alerta e MVP no ar | `CheckSkyJob` agendado (horário no plano da etapa 4), Mailable `GoodSkyAlert`, imagem de produção e deploy com worker e scheduler | E-mail chega no Mailpit em dev; app rodando na Oracle |
| 5. React do zero | Inertia + React instalados; tela de cadastro do local convertida | Tela em React com os testes passando |
| 6. Painel em React | Componentes `ScoreCard` e `MoonPhase`, cobertura de nuvens atual, responsivo | Página "Céu agora" inteira em React, publicada |
| 7. Planetas visíveis | Hook `useVisiblePlanets` com astronomy-engine e componente `PlanetList` | O painel lista os sete planetas e diz, para agora, se cada um se vê a olho nu, com telescópio ou de nenhuma forma |
| 8. Visual novo | Tema "Crepúsculo em gradiente" no Tailwind 4: fundo que muda com a pontuação, cartões de vidro fosco, Plus Jakarta Sans; e-mail no mesmo estilo; deploy | App inteiro no visual novo, com contraste AA e funcionando em 375 px; no ar com React, planetas e visual novo |
| 9. Acabamento | Dependências em dia, seeder de demonstração, README com prints, decisões técnicas e diagrama do fluxo, revisão geral do código | Sem avisos de segurança; README completo; correções da revisão no ar |

Cada etapa ganha seu plano em `.claude/plans/` quando chegar a vez dela.

## Regras de negócio

- **Local:** nome, latitude (-90 a 90), longitude (-180 a 180) e fuso horário (identificador IANA,
  ex.: `America/Sao_Paulo`, o padrão no cadastro). Um usuário pode ter vários locais; ninguém vê
  nem altera o local de outro.
- **Pontuação de observabilidade (etapa 3):** de 0 a 10, combina a cobertura de nuvens no momento
  da consulta com a iluminação da lua. Fórmula no plano da etapa 3 e em
  `.claude/arch-explain/sky-score.md`.
- **Alerta (etapa 4):** todo dia às 20h (São Paulo), um e-mail por usuário quando o melhor local
  dele tem pontuação 7 ou mais.

## Nomes: cronograma × código

O cronograma está em português; o código fica em inglês para seguir as convenções do Laravel.

| No cronograma | No código |
|---|---|
| Local | `App\Models\Location` (tabela `locations`) |
| PrevisaoService | `App\Services\ForecastService` |
| FaseDaLua | `App\Services\MoonPhase` |
| PontuacaoObservabilidade | `App\Services\SkyScore` |
| Job VerificarCeu | `App\Jobs\CheckSkyJob` |
| Mailable AlertaCeuBom | `App\Mail\GoodSkyAlert` |
| CartaoPontuacao / FaseLua (React) | `ScoreCard.jsx` / `MoonPhase.jsx` |
| usePlanetasVisiveis | `useVisiblePlanets` |
| Lista de planetas (React) | `PlanetList.jsx` |
| Tela "Céu agora" | rota `sky` |

Textos de interface, mensagens de validação e e-mails ficam em português.
