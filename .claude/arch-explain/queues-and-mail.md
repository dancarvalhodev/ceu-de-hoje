# Filas, Jobs, Scheduler e Mail (o alerta por e-mail)

## O que é

Quatro peças que trabalham juntas no alerta "o céu está bom hoje":

- **Job** ([docs](https://laravel.com/docs/13.x/queues)): uma classe com um método `handle()`. É
  uma tarefa para rodar **depois**, fora da requisição.
- **Fila e worker:** o Job vai para uma fila no Redis. Um processo à parte (`queue:work`) tira da
  fila e executa.
- **Scheduler** ([docs](https://laravel.com/docs/13.x/scheduling)): o "cron" do Laravel, escrito
  em PHP no `routes/console.php`.
- **Mailable** ([docs](https://laravel.com/docs/13.x/mail)): uma classe por e-mail (assunto,
  template e dados). Em dev, todo e-mail vai para o Mailpit.

## Analogia

Uma **padaria**.

- **O Scheduler é o despertador.** Toca às 20h e prende um pedido no **varal de comandas** (a
  fila).
- **O worker é o padeiro.** Fica de olho no varal, pega a comanda e faz o serviço (o `handle()`).
- **O Mailable é a embalagem com etiqueta** que sai para a entrega. Em dev, o entregador deixa
  tudo no **balcão dos fundos** (o Mailpit), e nada chega ao cliente de verdade.

Quem toca o despertador não faz o pão: o Scheduler só **enfileira**. Quem executa é o worker.

## Como funciona aqui

### O caminho do alerta

1. Às 20h de São Paulo, o Scheduler põe o `CheckSkyJob` na fila.
2. O worker pega o Job e roda o `handle()`.
3. Para cada usuário, o Job calcula a nota de cada local (`sky-score.md`) e fica com a melhor.
4. Nota boa? Envia o e-mail `GoodSkyAlert`, com um link para a "Céu agora" daquele local.

### Job

```php
class CheckSkyJob implements ShouldQueue
{
    use Queueable;

    public function handle(ForecastService $forecast, MoonPhase $moon, SkyScore $score): void
    {
        // ...
    }
}
```

- **Gerado com** `just artisan make:job CheckSkyJob`.
- **`ShouldQueue`** diz "não rode agora, mande para a fila". Sem ele, o Job roda na hora.
- **O `handle()` recebe os serviços pelo tipo.** O container entrega na hora de executar, como no
  construtor de um controller.
- **O construtor do Job é só para dados.** O Job é guardado na fila como texto (serializado), e um
  serviço não pode ser guardado assim. Um model passado ao construtor vira "classe + id" e é
  buscado de novo quando o Job roda.
- **Disparar:** `CheckSkyJob::dispatch()` põe na fila. `CheckSkyJob::dispatchSync()` roda agora,
  útil no Tinker.
- **Falhou depois das tentativas?** Vai para a tabela `failed_jobs`.

**Ponte com o PHP puro:** é um `RPUSH` de um JSON no Redis de um lado e um script com
`while (true) { BLPOP(...) }` do outro. O Laravel cuida da serialização, das tentativas, do tempo
limite e do registro de falhas.

### Worker

- **`php artisan queue:work`** é um processo que **não termina**: fica esperando Jobs.
- **Carrega o app uma vez** e reaproveita a memória entre os Jobs.
- **No Compose, é o serviço `queue`.** Ele usa `extends: php`: a mesma imagem do `php`, com outro
  comando. É um container por processo.

### Scheduler

```php
// routes/console.php
Schedule::job(new CheckSkyJob)->dailyAt('20:00')->timezone('America/Sao_Paulo');
```

- **`Schedule::job()`** só põe o Job na fila. Quem executa é o worker.
- **`->timezone()`:** sem ele, `20:00` seria no fuso do app (UTC), ou seja, 17h em São Paulo.
- **No Compose, é o serviço `scheduler`.** Ele roda `php artisan schedule:work`, que confere a cada
  minuto o que está na hora. Substitui a linha do crontab.

### Mailable e Mailpit

- **Gerado com** `just artisan make:mail GoodSkyAlert --markdown=mail.good-sky-alert`. Cria a
  classe `app/Mail/GoodSkyAlert.php` e o template `resources/views/mail/good-sky-alert.blade.php`.
- **O template é Blade.** É a única view Blade além da casca do Inertia.
- **A classe:** `envelope()` define o assunto, e `content()` aponta o template. As propriedades
  públicas do construtor chegam ao template, como variáveis de uma view.
- **Markdown** ([docs](https://laravel.com/docs/13.x/mail#markdown-mailables)): o template usa
  componentes prontos (`<x-mail::message>`, `<x-mail::button>`). O Laravel gera o HTML e a versão
  em texto.
- **Tema "crepúsculo"** ([docs](https://laravel.com/docs/13.x/mail#customizing-the-css)): as
  cores do HTML vêm de `resources/views/vendor/mail/html/themes/crepusculo.css`, uma cópia do
  `default.css` do Laravel com as cores do app. Ele é ativado em `config/mail.php`, na chave
  `markdown.theme`. Os componentes (`button`, `panel`...) continuam os do framework, sem
  `vendor:publish`. Mais detalhes em `visual.md`.
- **Pegadinha da chave `markdown`:** o Laravel junta o `config/mail.php` do app com o do
  framework só no primeiro nível. Declarar `markdown` só com o `theme` apagaria o `paths`, e o
  tema não seria achado. Por isso as duas entradas estão lá.
- **Rodapé em português** ([docs](https://laravel.com/docs/13.x/localization#using-translation-strings-as-keys)):
  o layout do framework escreve `{{ __('All rights reserved.') }}`. O `__()` procura a frase no
  `lang/pt_BR.json` do idioma atual e devolve "Todos os direitos reservados.". É um dicionário
  frase → tradução, sem tocar no layout. O idioma vem do `APP_LOCALE`, com `pt_BR` como padrão
  no `config/app.php`.
- **O CSS vira `style=""` em cada tag.** Muitos clientes de e-mail ignoram `<style>`, então o
  Laravel copia cada regra para dentro das tags (CSS inline). Gradiente, vidro e fonte externa
  ficam de fora: boa parte dos clientes não mostra.
- **Enviar:** `Mail::to($user)->queue(new GoodSkyAlert(...))`
  ([docs](https://laravel.com/docs/13.x/mail#queueing-mail)). O `CheckSkyJob` não manda os
  e-mails: põe cada um na fila, como um Job próprio. Se o Resend recusar um envio, só aquele
  e-mail tenta de novo; os outros usuários recebem o deles. É como o carteiro que deixa as
  cartas na agência em vez de entregar uma a uma: uma casa fechada não atrasa as outras.
- **Tentativas do e-mail:** `public int $tries = 3` e `public int $backoff = 60` no
  `GoodSkyAlert`. O Laravel lê essas propriedades do Mailable ao montar o Job do envio: até três
  tentativas, com um minuto entre elas.
- **Nome do local seguro no Markdown:** o `AppServiceProvider` chama
  `Markdown::withSecuredEncoding()`. Sem isso, um local chamado `[clique](http://...)` viraria um
  link no e-mail, porque o `{{ }}` escapa HTML mas não Markdown. Com ele, os colchetes que vêm
  das variáveis ficam como texto.
- **Links no e-mail:** o `route('sky', ...)` usa o `APP_URL` para montar a URL completa, porque não
  há uma requisição de onde tirar o domínio.
- **Mailpit:** em dev, recebe todo e-mail pela porta 1025. A caixa de entrada fica em
  http://localhost:8025.

### Redis

- **Um servidor que guarda chave → valor na memória.** Sem tabelas nem SQL.
- **Aqui guarda três coisas:** sessão, cache (`http-client.md`) e fila.
- **A fila é uma lista no Redis.** `dispatch()` põe o Job numa ponta, e o worker tira da outra.
- **Enquanto o worker trabalha,** o Job fica separado com um prazo. Se o worker morrer no meio,
  o prazo vence, e o Job volta para a fila. Nenhum Job se perde.

### Nos testes

O `phpunit.xml` já define a fila como `sync` (o Job roda na hora) e o e-mail como `array`.

```php
Mail::fake();

CheckSkyJob::dispatchSync();

Mail::assertQueued(GoodSkyAlert::class, fn (GoodSkyAlert $mail) => $mail->hasTo($user->email));
Mail::assertNothingQueued();
```

- **`Mail::fake()`** troca o carteiro por um que só anota. Nada é enviado.
- **`Queue::fake()`** faz o mesmo com a fila. Serve para testar **quem dispara** o Job.
- **O conteúdo do e-mail:** cria-se o Mailable e confere o HTML, sem enviar:
  `$mailable->assertSeeInHtml('Sítio')`
  ([docs](https://laravel.com/docs/13.x/mail#testing-mailable-content)).
- **O agendamento:** o `ScheduleTest` busca o evento no `Schedule` e confere o horário e o fuso.

## Pegadinhas

- **O worker não vê código novo.** Ele carregou o app ao subir. Mudou um Job ou um serviço que ele
  usa? Rode `just restart-workers`. O worker termina o Job atual antes de sair.
- **Dois fusos diferentes:** o do agendamento (`->timezone()`) e o do app (`APP_TIMEZONE`). O Job
  roda às 20h de São Paulo mesmo com o app em UTC.
- **`sync` esconde problemas de serialização.** Nos testes o Job nem passa pelo Redis. Um erro de
  serialização só aparece em dev, com o worker.
- **`send()` × `queue()` no `Mail::fake()`:** um e-mail mandado com `queue()` aparece em
  `assertQueued`, não em `assertSent`.

## Comandos úteis

```bash
just artisan schedule:list           # o que está agendado e a próxima execução
just artisan schedule:test           # escolhe uma tarefa agendada e roda agora
just artisan queue:failed            # Jobs que falharam
just artisan queue:retry all         # tenta de novo os que falharam
just restart-workers                 # depois de mudar Jobs ou o agendamento

just tinker
> App\Jobs\CheckSkyJob::dispatchSync()
```
