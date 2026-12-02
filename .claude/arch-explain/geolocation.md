# Geolocalização (botão "Usar minha localização")

## O que é

Um botão no formulário de local que preenche latitude, longitude e fuso com a posição do
navegador, pela [Geolocation API](https://developer.mozilla.org/pt-BR/docs/Web/API/Geolocation_API),
nativa do navegador. Não é recurso do Laravel nem biblioteca: é uma API do navegador, chamada de
dentro do componente React do formulário.

## Analogia

É como pedir o endereço a um amigo pelo celular em vez de procurar no mapa: o navegador pergunta
"este site quer saber sua localização, permitir?", e se você deixar, ele responde com as
coordenadas. O Laravel só recebe o formulário já preenchido, como se você tivesse digitado.

## Como funciona aqui

- **Arquivo:** `resources/js/Components/LocationForm.jsx`, função `fillWithCurrentPosition`,
  ligada ao botão por `onClick`. O componente é usado pelas páginas de criar e editar.
  Até a etapa 4, era o `resources/js/geolocation.js`, em JS puro.
- **O clique:** `navigator.geolocation.getCurrentPosition()` pede a permissão e devolve
  `coords.latitude` e `coords.longitude`. Eles entram no estado do formulário (`setData`) com 6
  casas, a precisão da coluna `decimal`, e o React redesenha os campos. Como a resposta chega
  depois do clique, o `setData` recebe uma função que parte do estado mais recente (`react.md`).
- **Fuso:** o mesmo clique preenche o fuso com
  `Intl.DateTimeFormat().resolvedOptions().timeZone`, a função `browserTimezone`. Se o fuso do
  navegador não estiver na lista do PHP, o campo fica como estava.
- **Fuso ao abrir "Novo local":** a página `Create` passa `detectTimezone` e o formulário já
  começa com o fuso do navegador, com `America/Sao_Paulo` como reserva (decisões 7 e 8 da
  etapa 5).
- **Mensagem de andamento** ("Buscando sua localização...") fica num `useState` do componente.
- **Servidor:** nada muda. O Form Request valida os valores como se tivessem sido digitados.

## Pegadinhas

- **Só em `localhost` ou HTTPS.** Em HTTP comum (fora do `localhost`), o navegador bloqueia a API.
  No deploy (etapa 4), o site precisa estar em HTTPS.
- **Permissão negada fica lembrada.** Se você clicou "Bloquear", o navegador não pergunta de novo:
  libere no cadeado ao lado do endereço.
- **Campo `number` e vírgula:** o `toFixed(6)` gera o valor com ponto (`-23.550000`), que é o
  formato do `value` de um `<input type="number">`; o navegador mostra no formato local. Não há
  conflito.
- **Precisão no desktop:** sem GPS, o navegador estima pela rede (Wi-Fi ou IP). Pode errar por
  alguns quilômetros, o que não muda as nuvens nem a pontuação.
- **JS mudou e nada aconteceu:** sem o `just vite` rodando, gere de novo com `just npm run build`.

## Comandos úteis

```bash
just vite              # hot reload enquanto mexe no JS
just npm run build     # gera public/build sem o servidor do Vite
```
