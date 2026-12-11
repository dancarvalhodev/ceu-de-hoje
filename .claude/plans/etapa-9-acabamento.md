# Plano: etapa 9 do cronograma — folga e acabamento

Plano escrito em 2026-12-10, com as decisões do dev.

## Objetivo

Fechar o projeto: dependências em dia e sem avisos de segurança, testes mais
protegidos, um seeder de demonstração, um README completo (com prints, decisões técnicas e o
diagrama do fluxo) e uma revisão geral do código. Nada de funcionalidade
nova. No fim, um PR para a `master`, cujo merge faz o deploy.

Pronto quando:
- o `composer audit` e o `npm audit` não acusam nada, e o CI roda sem aviso;
- todo feature test barra requisição HTTP sem fake, e os testes não gravam em `storage/logs`;
- `just artisan db:seed` cria o usuário demo com locais públicos;
- o README tem o resumo em inglês, o link do app, cinco prints (um deles com as três faixas lado
  a lado), a stack, como rodar, as decisões técnicas e o diagrama Mermaid;
- a revisão geral foi entregue por gravidade, e o que o dev aprovou foi corrigido;
- Pint, Larastan, Pest, Vitest e o build verdes, e o PR aberto pelo dev.

Sessões:

| Sessão do cronograma | Tempo | Etapas |
|---|---|---|
| 1. Pôr em dia o que atrasou: dependências e CI | 1h | 1 |
| 2. Pôr em dia o que atrasou: testes e seeder | 1h | 2 |
| 6. Prints de demonstração | 2h | 3 |
| 3. README: descrição, prints e como rodar | 1h | 4 |
| 4. README: decisões técnicas e diagrama | 1h | 5 |
| 5. Revisão geral do código | 1h | 6a e 6b |

**A sessão 6 vem antes das sessões 3 a 5 por causa da lua.** A lua está nova em 2026-12-10 (3%
iluminada) e fica cheia em 2026-12-24. Com ela acima de ~60%, a nota máxima fica abaixo de 7, e a
faixa "Céu bom" (o fundo laranja) não aparece. A captura precisa acontecer **até 2026-12-15**.

## Ponto de partida

- **Etapa 8 no ar:** a `feature/react` entrou na `master` (PR #2), e o deploy está verde.
- **Dependências:** `laravel/framework` 13.39. O `composer audit` acusa 43 avisos em 7 pacotes
  (`laravel/framework`, `symfony/http-kernel`, `symfony/routing`, `symfony/mailer`,
  `guzzlehttp/guzzle`, `league/commonmark`, `nesbot/carbon`), dois de gravidade alta. O
  `npm audit` está limpo; o `npm outdated` mostra só patches e versões menores (Vite 8.4, Tailwind
  4.3.5, `laravel-vite-plugin` 3.2.1...).
- **CI:** o job `images` do `deploy.yml` avisa que o `docker/login-action@v3` usa Node 20.
- **Testes:** `Http::preventStrayRequests()` repetido em `ForecastServiceTest`, `SkyTest`,
  `SkyForecastFailureTest` e `CheckSkyJobTest`. O `tests/Pest.php` só aplica `TestCase` e
  `RefreshDatabase` em `Feature`. O `phpunit.xml` não define `LOG_CHANNEL`. Sobra do skeleton o
  `tests/Unit/ExampleTest.php`.
- **Seeder:** o `DatabaseSeeder` ainda é o do skeleton ("Test User").
- **README:** descrição, como a pontuação funciona, stack, como rodar e deploy. Sem prints,
  decisões técnicas nem diagrama.
- **`docs/PROJETO.md`:** a tabela de escopo para na etapa 8.
- **Sem TODO nem FIXME** no código.

## Decisões do dev

1. **Pendências que entram:** segurança e CI (etapa 1), limpeza dos testes e seeder de
   demonstração (etapa 2). `<Head title>` por página e Dependabot ficam fora.
2. **README em português, com uma seção curta "In English"** no topo: três ou quatro linhas e o
   link do app.
3. **Prints do ambiente local, com o seeder de demonstração, capturados pelo Claude** com o
   Claude in Chrome, em PNG. A página fica num `iframe` do tamanho do print (390 × 827 no
   celular, 1280 de largura no computador) e só essa região é capturada; o print do computador é
   montado em pedaços com o ImageMagick. Se a captura falhar, o dev tira pelo F12 seguindo o
   roteiro da etapa 3.
4. **Arquivos em `docs/images/`.**
5. **Cinco prints:**
   1. "Céu agora" no celular (390 px), na faixa boa: a foto principal;
   2. as três faixas lado a lado, no celular: ruim (São Paulo), razoável (Londres) e boa
      (Atacama), para mostrar que o fundo muda com a nota;
   3. "Céu agora" no computador, com os planetas;
   4. o formulário de local, com "Usar minha localização";
   5. o e-mail do alerta no Mailpit.
6. **Um diagrama Mermaid, só o fluxo principal:** nuvens e lua → pontuação → tela, e
   Scheduler → Job → fila → e-mail. O deploy continua em texto.
7. **Um PR só** no fim da etapa, de uma branch do dev a partir da `master`. O deploy acontece no
   merge.
8. **A revisão geral cobre código e infra:** `app/`, `resources/js/`, `tests/`, rotas, `config/`,
   os workflows e os Dockerfiles. Da documentação, só o que contradiz o código. Primeiro o
   relatório por gravidade; as correções só depois da aprovação do dev.

12. **`optimizedFallbacks: false` no `bunny()` do `vite.config.js`** (2026-12-11, etapa 1). O
    `laravel-vite-plugin` 3.2.1 passou a avisar no build que o ajuste da fonte reserva exige o
    pacote `fontaine`. Sem biblioteca nova, o ajuste fica desligado; os arquivos gerados não
    mudam.

13. **Dois ajustes vistos nos prints** (2026-12-11, etapa 3):
    - o "de 10" do `ScoreCard` ganha `mt-4`, para não encostar na vírgula da nota de 104 px;
    - o rodapé do e-mail sai em português: `lang/pt_BR.json` traduz o "All rights reserved." do
      layout do Markdown mail, e o `config/app.php` passa a usar `pt_BR` quando o `APP_LOCALE`
      não está no `.env`, como no `.env` de produção.

14. **As oito decisões técnicas da proposta 10 entram no README** (2026-12-11, etapa 5), cada uma
    com o link para o código.

15. **Correções da revisão geral** (2026-12-11, etapa 6a), todos os itens do relatório:
    1. `throttle:5,1` nas rotas POST de login e registro;
    2. `CheckSkyJob` põe cada e-mail na fila (`Mail::to()->queue()`);
    3. `ForecastService` lança `RequestException` quando a resposta vem sem `cloud_cover`;
    4. `SESSION_SECURE_COOKIE=true` no roteiro do `.env` de produção (`docs/deploy.md`);
    5. alerta sem cancelamento e cadastro sem verificação registrados como limitação no README
       e no `docs/PROJETO.md`;
    6. `->timeout(5)` na chamada ao Open-Meteo;
    7. `encode zstd gzip` no Caddyfile;
    8. e-mail do registro passado para minúsculas no `prepareForValidation()`;
    9. `role="status"` na mensagem do botão "Usar minha localização";
    10. cabeçalhos de segurança no Caddyfile (HSTS, `nosniff`, `Referrer-Policy`,
        `frame-ancestors`);
    11. grupo de `concurrency` no `ci.yml`;
    12. testes no Vitest para `LocationForm`, `LocationPicker` e a exclusão em
        `Locations/Index`;
    13. nome do local escapado no Markdown do e-mail.

16. **Testes de página fora de `Pages/`** (2026-12-11, etapa 6b). O `@inertiajs/vite` empacota
    como página todo `.jsx` de `resources/js/Pages/`, então o teste de `Locations/Index` fica em
    `resources/js/tests/Pages/Locations/Index.test.jsx`. Regra registrada no `code-style.md`.

### Propostas do plano (para o dev aprovar ao executar)

9. **Seeder de demonstração no `DatabaseSeeder`,** com factories: o usuário "Demo"
   (`demo@example.com`, senha `password`) e três locais públicos:
   - São Paulo (-23,55; -46,63; `America/Sao_Paulo`);
   - San Pedro de Atacama (-22,91; -68,20; `America/Santiago`), de céu quase sempre limpo, para a
     faixa boa;
   - Londres (51,51; -0,13; `Europe/London`), muitas vezes nublada, para outra faixa no print das três faixas.

   Roda de novo sem duplicar (`firstOrCreate` pelo e-mail). Nada de local real do dev.
10. **Decisões técnicas do README,** uma ou duas linhas cada, escolhidas pelo dev na etapa 5:
    - login feito à mão, sem starter kit;
    - infra Docker própria (Caddy, php-fpm, MySQL, Redis), sem Sail, comandada pelo `just`;
    - React com Inertia, sem API: props mínimas, URLs como props e o local escolhido na URL;
    - regra de negócio em `app/Services/`, testada sem rede (`Http::fake`), com cache de 1h por
      coordenadas;
    - alerta num Job diário na fila do Redis: a falha de um local não derruba os outros;
    - planetas calculados no navegador: uma função pura com `useMemo`, testada contra o JPL
      Horizons;
    - fundo em três faixas com transição de opacidade, contraste AA e "reduzir movimento";
    - deploy em ARM: imagens no GHCR, SSH na VM da Oracle e migração na subida do container.
11. **Relatório da revisão em quatro níveis:** crítico (bug ou falha de segurança), importante
    (comportamento errado num caso de borda, teste faltando no que importa), menor (clareza,
    convenção do `code-style.md`) e sugestão. Cada item com arquivo, linha, o problema e a
    correção proposta.

## Regras de sempre

- Nada de funcionalidade nova. Nenhuma biblioteca nova, no Composer ou no npm.
- `npm` e `composer` só pelo `just`. Cada `make:*`, atualização e comando vai para o relatório.
- Arquivos que saem vão para o dev como `! rm`.
- Cada etapa termina com Pint, Larastan, Pest, Vitest e `just npm run build` verdes. O
  `.claude/arch-explain/` é atualizado quando a etapa invalida o que está escrito.
- Nenhum local real do dev nem dado pessoal em código, seeder, print ou documento: só o
  usuário demo.
- `just artisan db:seed` grava no banco de dev: o dev roda, depois de avisado.

## Etapas de implementação

### Sessão 1: dependências e CI

1. **Atualizar e limpar o aviso do CI.**
   - **Composer:** `just composer update`, dentro das versões que o `composer.json` já permite.
     Conferir que o `laravel/framework` chega a 13.46 ou mais e que o `just composer audit` sai
     limpo. Se algum aviso exigir mudar uma restrição do `composer.json`, parar e perguntar.
   - **npm:** `just npm update`, só dentro das faixas do `package.json`. `just npm audit` limpo.
   - **CI:** `docker/login-action` na versão que roda em Node 24, conferida na página de releases
     da action na hora.
   - **Relatório:** as versões de antes e de depois dos pacotes diretos, e o que o changelog do
     Laravel diz entre 13.39 e a versão nova.
   - **`ci.md`** com a versão nova da action, se ele citar a versão.

   Conferência: `just test`, `just stan`, `just cs`, `just npm test` e `just npm run build`
   verdes; o app no navegador (login, "Céu agora", criar e excluir um local).

### Sessão 2: testes e seeder

2. **Proteção nos testes e dados de demonstração.**
   - **`tests/Pest.php`:** `->beforeEach(fn () => Http::preventStrayRequests())` na configuração
     de `Feature`. Saem as quatro chamadas repetidas.
   - **`phpunit.xml`:** `<env name="LOG_CHANNEL" value="null"/>`. Conferir que o teste do
     `CheckSkyJob` que espera o `Log::warning` continua passando.
   - **`! rm tests/Unit/ExampleTest.php`** para o dev.
   - **`DatabaseSeeder`** com o usuário demo e os três locais (proposta 9).
   - **Teste:** `seed()` cria o usuário demo com os três locais, e rodar duas vezes não duplica.
   - **Documentação:**
     - `testing.md`: sai a seção "Ideias em aberto"; entram o `preventStrayRequests` global, o
       `LOG_CHANNEL=null` e o seeder;
     - `http-client.md`: o `preventStrayRequests` agora vem do `Pest.php`;
     - `docs/PROJETO.md`: a linha da etapa 9 na tabela de escopo.

   Conferência: `just test` verde; um teste com uma chamada sem `Http::fake` falha com a exceção
   de requisição sem fake; o dev roda `just artisan db:seed` e entra como demo.

### Sessão 6 do cronograma: prints (até 2026-12-15)

3. **Captura no ambiente local, com o Claude in Chrome** (decisões 3 a 5).
   - **Preparo:** `just npm run build` (sem o Vite de dev, para não aparecer aviso de HMR), banco
     com o seeder, login como demo. Conferir antes as notas: Atacama na faixa boa, Londres na
     razoável e São Paulo na ruim. Se não estiverem, tentar mais tarde no mesmo dia.
   - **Prints** na ordem da decisão 5, a 390 px e a 1280 px, em `docs/images/`:
     `sky-mobile.png`, `sky-bands.png`, `sky-desktop.png`, `location-form.jpg` e
     `alert-email.png`.
   - **As três faixas:** um print a 390 px de cada local (São Paulo, Londres e Atacama, nessa
     ordem), juntos lado a lado com o ImageMagick (`magick ... +append`).
   - **E-mail:** o `GoodSkyAlert` do demo enviado no Tinker para o Mailpit
     (http://localhost:8025), e o print é do e-mail aberto.
   - **Conferir em cada imagem:** nenhum dado pessoal, nenhuma barra de favoritos ou aba alheia,
     o texto legível.

   Conferência: o dev abre cada imagem e aprova ou pede outra captura.

### Sessão 3 do cronograma: README, primeira parte

4. **Descrição, prints e como rodar.**
   - **Topo:** título, badge do CI, uma frase do que o app faz e o link do app no ar.
   - **"In English":** três ou quatro linhas e o link (decisão 2).
   - **O print principal** (`sky-mobile.png`) logo abaixo, e os outros na seção "O que faz", ao
     lado do item que mostram; o das três faixas junto do texto sobre o fundo que muda com a
     nota.
   - **"Como a pontuação funciona"** continua como está.
   - **Stack** revisada com as versões de hoje.
   - **"Rodar localmente":** `just install`, depois `just artisan db:seed` e o login do demo;
     `just test` e `just npm test`.
   - **"Deploy"** continua como está.

   Conferência: o dev lê o README no GitHub, na branch, com as imagens carregando.

### Sessão 4 do cronograma: README, segunda parte

5. **Decisões técnicas e diagrama.**
   - **"Decisões técnicas":** o dev escolhe da lista da proposta 10. Cada uma com o porquê, em
     uma ou duas linhas, e o link para o arquivo do código.
   - **Diagrama Mermaid** (decisão 6), num bloco ` ```mermaid `:
     - Open-Meteo (cache de 1h) e a fase da lua → `SkyScore` → tela "Céu agora";
     - Scheduler às 20h → `CheckSkyJob` → fila no Redis → `GoodSkyAlert` → Resend, só com nota 7
       ou mais.
   - Conferir o diagrama no editor do GitHub ou em https://mermaid.live antes de entregar.

   Conferência: o dev lê a seção e vê o diagrama desenhado pelo GitHub.

### Sessão 5 do cronograma: revisão geral

6a. **Relatório, sem mudar código** (decisão 8, proposta 11).
   - Leitura de `app/`, `resources/js/`, `tests/`, `routes/`, `config/` alterados, workflows e
     Dockerfiles, contra o `code-style.md`.
   - O Larastan no nível 6 rodado uma vez, sem mudar o `phpstan.neon`; o que aparecer entra no
     relatório.
   - Documentação: só o que contradiz o código.
   - Entrega: o relatório por gravidade na conversa. O dev marca o que entra.

6b. **Correções aprovadas e PR.**
   - Só os itens que o dev aprovou, cada um com teste quando mudar comportamento.
   - Pint, Larastan, Pest, Vitest e `just npm run build` verdes.
   - O `.claude/arch-explain/` atualizado no que as correções mudarem.
   - O dev abre o PR da branch para a `master`, faz o merge e confere a produção (decisão 7).

## Fora deste plano

- `<Head title>` por página e Dependabot.
- Tudo que é funcionalidade nova: recuperação de senha, verificação de e-mail, tema claro,
  planetas no e-mail, azimute e horários dos planetas, lista que se atualiza sozinha, Lua no
  horizonte.
- Backup do MySQL e monitoramento.
- Testes no navegador (Playwright, Dusk), SSR e TypeScript.
- Subir o nível do Larastan no `phpstan.neon`.
- Diagrama do deploy.

## Progresso

- [x] 1. Dependências e CI — confirmada em 2026-12-11
- [x] 2. Testes e seeder — confirmada em 2026-12-11
- [x] 3. Prints — confirmada em 2026-12-11
- [x] 4. README: descrição, prints e como rodar — confirmada em 2026-12-11
- [x] 5. README: decisões técnicas e diagrama — confirmada em 2026-12-11
- [x] 6a. Revisão geral: relatório — confirmada em 2026-12-11
- [x] 6b. Correções aprovadas e PR — confirmada em 2026-12-11

Plano concluído em 2026-12-11.
