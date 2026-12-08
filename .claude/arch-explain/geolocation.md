# Geolocalização (botão "Usar minha localização")

## O que é

Um botão no formulário de local. Ele preenche latitude, longitude e fuso com a posição do
navegador.

- Usa a [Geolocation API](https://developer.mozilla.org/pt-BR/docs/Web/API/Geolocation_API),
  que já vem no navegador.
- Não é recurso do Laravel nem biblioteca.
- É chamada de dentro do componente React do formulário.

## Analogia

É como pedir o endereço a um amigo pelo celular, em vez de procurar no mapa.

- O navegador pergunta: "este site quer saber sua localização, permitir?".
- Se você deixar, ele responde com as coordenadas.
- O Laravel recebe o formulário já preenchido, como se você tivesse digitado.

## Como funciona aqui

- **Onde está:** `resources/js/Components/LocationForm.jsx`, função `fillWithCurrentPosition`,
  ligada ao botão por `onClick`. As páginas de criar e editar local usam esse componente.
- **O clique:** `navigator.geolocation.getCurrentPosition()` pede a permissão e devolve
  latitude e longitude.
- **Preenchendo os campos:** os valores entram no estado do formulário com `setData`, com 6
  casas decimais (a precisão da coluna no banco). O React redesenha os campos.
- **A resposta chega depois do clique.** Por isso o `setData` recebe uma função, que parte do
  estado mais recente (`react.md`, "`setData` com função").
- **Fuso:** o mesmo clique preenche o fuso com `Intl.DateTimeFormat().resolvedOptions().timeZone`
  (função `browserTimezone`). Se o fuso do navegador não estiver na lista do PHP, o campo fica
  como estava.
- **Fuso ao abrir "Novo local":** a página `Create` passa `detectTimezone`. O formulário já
  começa com o fuso do navegador, e `America/Sao_Paulo` é a reserva.
- **Mensagem de andamento** ("Buscando sua localização..."): fica num `useState` do componente.
- **No servidor, nada muda.** O Form Request valida os valores como se tivessem sido digitados.

## Pegadinhas

- **Só em `localhost` ou HTTPS.** Em HTTP comum, o navegador bloqueia a API. Acessando o app de
  dev pelo IP da rede local (no celular, por exemplo), o botão não funciona. Em produção, o site
  está em HTTPS.
- **Permissão negada fica lembrada.** Clicou "Bloquear"? O navegador não pergunta de novo. Libere
  no cadeado ao lado do endereço.
- **Ponto ou vírgula:** o `toFixed(6)` gera o valor com ponto (`-23.550000`). É o formato que um
  `<input type="number">` espera, e o navegador mostra no formato local.
- **Precisão no computador:** sem GPS, o navegador estima pela rede (Wi-Fi ou IP). Pode errar por
  alguns quilômetros, o que não muda as nuvens nem a nota.

## Comandos úteis

```bash
just vite              # hot reload enquanto mexe no JS
just npm run build     # gera public/build sem o servidor do Vite
```
