# React

## O que é

[React](https://react.dev/learn) é uma biblioteca JS para montar telas com **componentes**.

- Um componente é uma função.
- Ela recebe dados (as **props**) e devolve um pedaço de tela.
- Quando um dado muda, o React chama a função de novo e atualiza só o que mudou.

Aqui, todas as telas são React: layout, home, login, registro, locais e "Céu agora". O React
chega pelo Inertia (`inertia.md`). Versão: **React 19**, em **JSX** (sem TypeScript).

## Analogia

**Planilha × calculadora.**

- **JS puro é a calculadora.** Você faz a conta e escreve o resultado na tela à mão
  (`document.getElementById('latitude').value = ...`). Esqueceu um lugar? A tela fica errada.
- **React é a planilha.** Você muda o valor da célula (o **estado**). Todas as fórmulas que
  dependem dela (o JSX) se recalculam sozinhas.

A regra que muda tudo: **não mexa na tela. Mude o dado e deixe o React redesenhar.**

## Como funciona aqui

### Onde fica cada coisa

| Pasta | O que tem | No Blade seria |
|---|---|---|
| `resources/js/Pages/` | uma página por tela (`Sky.jsx`, `Locations/Index.jsx`) | a view do controller |
| `resources/js/Components/` | peças reaproveitáveis (`ScoreCard.jsx`, `LocationForm.jsx`) | `components/` e `@include` |
| `resources/js/Components/Layout.jsx` | menu e faixa verde, em volta de toda página | `<x-layout>` |
| `resources/js/hooks/` | hooks próprios, com prefixo `use` (`useVisiblePlanets.js`) | — |
| `resources/js/lib/` | funções JS comuns, sem React (`visiblePlanets.js`) | uma classe de `app/Services/` |
| `*.test.jsx` e `*.test.js` ao lado do arquivo | testes do Vitest (`testing.md`) | — |

Um componente por arquivo, com nome em PascalCase.

### Componente e JSX

```jsx
export default function Create({ location, timezones, action }) {
    return (
        <>
            <h1 className="text-2xl font-bold">Novo local</h1>
            <LocationForm location={location} timezones={timezones} action={action} method="post" />
        </>
    );
}
```

- **Componente:** uma função que devolve JSX. É uma view Blade escrita como função.
- **JSX:** é o "HTML dentro do JS". O Vite o traduz para JS comum (`vite.md`).
- **`{expressão}`:** escreve um valor no JSX. É o `{{ }}` do Blade e também escapa o HTML.
- **`className` e `htmlFor`:** no lugar de `class` e `for`, que são palavras do JS.
- **`<>...</>` (fragmento):** o componente devolve um elemento só. O fragmento agrupa vários sem
  criar uma `<div>` a mais.

### Props

- **Props são os argumentos do componente.** `({ location, timezones })` pega cada uma pelo nome.
- **Na página,** as props vêm do controller: `Inertia::render('Locations/Create', [...])`.
- **No componente filho,** vêm do pai: `<LocationForm location={location} />`. É o
  `@include('locations._form', ['location' => $location])` do Blade.
- **Props só descem.** O filho não muda a prop que recebeu.

### Mostrar ou esconder: `&&` e retorno antecipado

```jsx
{errors.name && <p>{errors.name}</p>}
```

- **Leia o `&&` como "então":** "se tem erro no nome, **então** mostra o parágrafo". É o `@if`
  sem `@else`.
- **Para ter um "senão",** use dois `&&` com condições opostas:

  ```jsx
  {locations.length === 0 && <p>Você ainda não cadastrou...</p>}
  {locations.length > 0 && <ul>...</ul>}
  ```

- **Retorno antecipado:** um `if` com `return` no começo do componente. É o *guard clause* do
  PHP. A `Sky.jsx` usa para o caso "sem locais" e pula o resto.
- **`{' '}`:** o JSX apaga o espaço entre um texto e a tag da linha seguinte. O `{' '}` devolve
  esse espaço.

### Listas: `map` e `key`

```jsx
{locations.map((location) => (
    <li key={location.id}>{location.name}</li>
))}
```

- **`map` é o `@foreach`.** Para cada item, devolve um pedaço de JSX.
- **`key` é obrigatório.** Um valor único por item, para o React saber qual linha é qual entre um
  desenho e outro. Use o id do banco.
- **`key` também serve para "recomeçar do zero".** Se o `key` de um componente muda, o React joga
  o componente fora e monta outro. A `Sky.jsx` faz isso no `LocationPicker` (veja "Campo
  controlado e não controlado").

### Layout: `children` e `usePage`

```jsx
export default function Layout({ children }) {
    const { auth, flash, urls } = usePage().props;
    return <main>{children}</main>;
}
```

- **`children`** é o que foi posto "dentro" do componente. Aqui, a página atual. **É o
  `{{ $slot }}` do `<x-layout>`.**
- **O layout vale para todas as páginas.** Quem o aplica é o `app.jsx` (`inertia.md`). A página não
  precisa declarar.
- **`usePage().props`** lê as props da página atual, inclusive as que valem para todas (usuário,
  faixa verde, URLs do menu). É o `View::share()` lido do lado do React.
- **O layout também enxerga as props próprias da página.** O fundo lê `usePage().props.score`,
  que só a "Céu agora" manda (`visual.md`). Sem `useState` e sem a página avisar o layout: quando
  a página muda, o layout redesenha com as props novas.
- **`usePage().url`** é o caminho da página atual (`/sky?location=3`). O `MenuLink` usa para
  marcar o item ativo do menu com `aria-current="page"`, como um `request()->is('sky')` no Blade.

### Navegar: `<Link>` e `router`

- **`<Link href={url}>`** é um `<a>` que troca só a página, sem recarregar. O menu inteiro usa.
- **`<Link method="post" as="button">`** vira um botão que envia `POST` com CSRF. É o "Sair".
- **`router`** faz a mesma visita por código, sem link nem formulário:
  - `router.delete(location.destroyUrl)`: o "Excluir". Substitui o `<form>` com
    `@method('DELETE')`.
  - `router.get(skyUrl, { location: id })`: o seletor de local. Os dados viram query string
    (`/sky?location=3`).
- **A URL muda e entra no histórico.** O botão voltar funciona.
- **`preserveScroll: true`** mantém a rolagem onde estava.

### Eventos

```jsx
<button type="button" onClick={() => destroy(location)}>Excluir</button>
<form onSubmit={handleSubmit}>
<select onChange={changeLocation}>
```

- **Passe a função, não o resultado.** `onClick={fill}` está certo. `onClick={fill()}` roda a
  função ao desenhar, não no clique.
- **Precisa passar um argumento?** Embrulhe numa arrow function: `onClick={() => destroy(location)}`.
- **`event.target.value`** é o valor do campo, como o `$_POST['campo']`. Chega sempre como
  **texto** ("3"), não número.
- **`event.preventDefault()`** no `onSubmit` impede o envio comum do navegador. Quem envia é o
  `useForm`, em segundo plano.
- **Confirmar antes de excluir:** a `destroy` chama `confirmDelete(nome)`, de
  `lib/confirmDelete.js`, que abre uma caixa do SweetAlert2 com as cores do tema. Diferente do
  `window.confirm()`, que trava a página até a resposta, a caixa do SweetAlert2 é assíncrona: a
  função devolve uma Promise, e a `destroy` espera com `await` (ver "JS que aparece o tempo
  todo").

### Estado: `useState`

```jsx
const [geolocationStatus, setGeolocationStatus] = useState('');
```

- **O problema:** a função do componente roda de novo a cada desenho. Uma variável comum volta ao
  valor inicial.
- **A solução:** um **hook**, uma função com prefixo `use` que guarda o valor entre desenhos.
- **`useState`** devolve o valor atual e uma função para trocá-lo. Trocar o valor pede um novo
  desenho.
- **O valor inicial** só vale no primeiro desenho.
- **Hooks ficam no topo do componente.** Nunca dentro de `if` ou de laço
  ([regras](https://react.dev/reference/rules/rules-of-hooks)).

### Formulários: `useForm`

```jsx
const { data, setData, post, processing, errors, reset } = useForm({ email: '', password: '' });
```

[`useForm`](https://inertiajs.com/docs/v3/the-basics/forms) é um hook do Inertia: um `useState`
que sabe enviar formulário.

| Peça | O que faz | No Blade seria |
|---|---|---|
| `data.email` | o valor do campo | `old('email')` |
| `setData('email', valor)` | muda um campo | — |
| `post(url)` / `submit('put', url)` | envia em segundo plano | `<form method="POST">` |
| `errors.email` | mensagem do Form Request | `@error('email')` |
| `processing` | `true` durante o envio | — |
| `reset('password')` | volta o campo ao valor inicial | `->onlyInput('email')` |

- **`onFinish`** roda quando o envio termina, com sucesso ou erro. É o `finally` do PHP. O login
  usa para limpar a senha: `post(action, { onFinish: () => reset('password') })`.
- **`disabled={processing}`** no botão evita o duplo clique.
- **Valores iniciais só uma vez.** Por isso o fuso detectado é calculado antes do `useForm`, sem
  `useEffect`.

### Campo controlado e não controlado

```jsx
<input value={data.name} onChange={(event) => setData('name', event.target.value)} />
<select defaultValue={selectedId} onChange={changeLocation}>
```

- **Controlado (`value` + `onChange`):** o React é o dono do valor. Cada tecla muda o estado, e o
  campo é redesenhado. Preencher por código é só chamar `setData`, sem `getElementById`. É o
  caso dos formulários.
- **Não controlado (`defaultValue`):** o React só define o valor inicial. Depois, o próprio
  navegador guarda a escolha. É o caso do `LocationPicker`: a troca faz uma visita ao servidor,
  e não há nada para guardar no React.
- **Por que o `key` no `LocationPicker`:** o `defaultValue` só vale quando o campo aparece pela
  primeira vez. Ao voltar no histórico, as props mudam, mas o React reaproveita o `<select>`, que
  mostraria o local antigo. Com `key={location.id}`, o React monta um `<select>` novo a cada local.

### `setData` com função

```jsx
setData((previous) => ({
    ...previous,
    latitude: position.coords.latitude.toFixed(6),
}));
```

- **O problema:** o GPS responde segundos depois do clique. A função do clique enxerga o `data`
  daquele momento, como uma fotografia (o nome é *closure*). Usar esse `data` apagaria o que foi
  digitado no meio-tempo.
- **A solução:** passar uma **função** para o `setData`. Ele a chama com o estado mais recente.
- **`previous` é só o nome do parâmetro.** Quem entrega o valor é o `setData`, como o `array_map`
  entrega cada `$item` ao callback.
- **Regra prática:** o novo valor depende do anterior? Passe uma função
  ([docs](https://react.dev/reference/react/useState#updating-state-based-on-the-previous-state)).

### Componente de apresentação

```jsx
export default function ScoreCard({ score }) {
    const formattedScore = score.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return <p>{formattedScore}</p>;
}
```

- **Só desenha o que recebe.** Sem estado e sem buscar dados. É um componente Blade anônimo
  (`<x-score-card :score="$score" />`) que só formata.
- **O servidor manda o número cru,** e o componente decide como mostrar.
- **`toLocaleString('pt-BR', ...)`** é o `number_format()` do PHP.

| Componente | Recebe | Mostra |
|---|---|---|
| `ScoreCard` | `score` (`8.4`) | "8,4", "de 10" e o selo da faixa ("Céu bom para observar") |
| `MoonPhase` | `name`, `illumination` (`0.634`) | o nome da fase e "63% iluminada" |
| `CloudCover` | `cloudCover` (`12`) | a faixa ("Poucas") e "12% do céu" |
| `icons/MoonIcon`, `CloudIcon`, `PlanetIcon` | `className` (opcional) | um SVG de traço fino, escondido dos leitores de tela |

- **Valor padrão de prop:** `function MoonIcon({ className = 'h-6 w-6' })` usa o tamanho padrão
  quando a prop não vem. É o `function icon(string $class = 'h-6 w-6')` do PHP.
- **Função auxiliar fora do componente:** o `cloudLabel()` do `CloudCover` fica no mesmo arquivo,
  fora do `function CloudCover`, porque não usa props nem estado. É uma função privada do arquivo.
- **Componente dentro de um array:** a `Home` guarda o ícone de cada card numa constante
  (`{ Icon: CloudIcon, title: ... }`) e desenha com `<Icon />` dentro do `map`. Componente é só
  uma função, então pode ir numa variável, como um `callable` no PHP. O nome precisa começar com
  maiúscula: `<icon />` o React trataria como uma tag HTML desconhecida.

O componente `MoonPhase` e a classe PHP `App\Services\MoonPhase` têm o mesmo nome, mas não se
conhecem: a classe calcula no servidor, e o componente desenha no navegador.

### Página que só compõe: `Sky.jsx`

```
Pages/Sky.jsx          ← props do SkyController
├─ (sem locais) aviso + link "Cadastrar um local"
├─ LocationPicker      ← locations, selectedId, skyUrl
├─ aviso ou ScoreCard  ← score
├─ CloudCover          ← cloudCover (só se a previsão chegou)
├─ MoonPhase           ← name, illumination
├─ PlanetList          ← planets, do hook useVisiblePlanets (planets.md)
└─ rodapé              "O fundo muda de cor com a pontuação..."
```

Pelo [Thinking in React](https://react.dev/learn/thinking-in-react):

- **A página só monta as peças.** Recebe as props e repassa a cada componente só o que ele usa.
- **Sem `useState`.** O local escolhido fica na URL. Nota, nuvens e lua vêm calculadas do servidor.
- **Props mínimas.** O controller manda `$location->only(...)` com os campos que a página usa,
  nunca o model inteiro.
- **Os componentes recebem só números.** Se a previsão falhou, a página mostra o aviso e nem
  desenha o `CloudCover`.

### Hook próprio e `useMemo`: `useVisiblePlanets`

```js
export default function useVisiblePlanets(latitude, longitude) {
    return useMemo(() => visiblePlanets(latitude, longitude, new Date()), [latitude, longitude]);
}
```

- **Hook próprio** é uma função comum cujo nome começa com `use` e que chama outros hooks. Serve
  para tirar lógica do componente e dar um nome a ela, como extrair um método privado em PHP. O
  prefixo `use` é obrigatório: é por ele que o React sabe que ali dentro há hooks
  ([docs](https://react.dev/learn/reusing-logic-with-custom-hooks)).
- **A conta mora fora do React**, em `lib/visiblePlanets.js`. É uma função pura: mesma entrada,
  mesma saída, e nada de React. Fica fácil de testar com uma data fixa, como um Service do
  Laravel testado com `new`.
- **`useMemo(função, dependências)`** guarda o resultado e só chama a função de novo quando uma
  dependência muda. Analogia: um `Cache::remember()` cuja chave é `[latitude, longitude]` e que
  vive só enquanto o componente estiver na tela ([docs](https://react.dev/reference/react/useMemo)).
  O componente redesenha por vários motivos, e sem `useMemo` a conta dos planetas rodaria a cada
  vez.
- **Por que não `useEffect`:** ele serve para falar com algo de fora (buscar dados, um timer). Aqui
  o resultado sai na hora, a partir das props. Com `useEffect` + `useState`, a página desenharia
  uma vez vazia e outra cheia, sem ganho nenhum.
- **Regra dos Hooks: sempre no topo, nunca depois de um `return` condicional**
  ([docs](https://react.dev/reference/rules/rules-of-hooks)). O React reconhece cada hook pela
  ordem em que ele é chamado. Se um desenho chamasse o hook e o seguinte não, a ordem se perderia.
  Por isso a `Sky.jsx` chama `useVisiblePlanets` antes do `return` de "sem locais":

  ```js
  const planets = useVisiblePlanets(location?.latitude, location?.longitude);
  ```

  O **`?.`** é o nullsafe do PHP 8 (`$location?->latitude`): sem `location`, dá `undefined` em vez
  de erro. O hook recebe `undefined` e devolve `[]`.
- **"Agora" é o momento em que a conta rodou.** Com a página aberta, a lista não se atualiza
  sozinha. Ela é recalculada ao trocar de local ou recarregar a página.

### Blade → JSX

| Blade | JSX |
|---|---|
| `{{ $name }}` | `{name}` |
| `{{ $slot }}` | `{children}` |
| `@if ($x) ... @endif` | `{x && (...)}` |
| `@auth ... @endauth` | `{auth.user !== null && (...)}` |
| `@foreach ($items as $item)` | `{items.map((item) => <li key={item.id}>...</li>)}` |
| `@include('locations._form', [...])` | `<LocationForm ... />` |
| `@error('name') {{ $message }} @enderror` | `{errors.name && <p>{errors.name}</p>}` |
| `old('email')` | `data.email` (do `useForm`) |
| `<form>` com `@method('DELETE')` | `router.delete(url)` |

### JS que aparece o tempo todo

| JS | PHP |
|---|---|
| `{ ...location, timezone: x }` (spread) | `[...$location, 'timezone' => $x]` |
| `const { data, errors } = form` (desestruturação) | `['data' => $data, 'errors' => $errors] = $form` |
| `(event) => setData(...)` (arrow function) | `fn ($event) => ...` |
| `async function` + `await promessa` | sem par direto: é como um `Http::get()` que libera o navegador enquanto espera, e a linha seguinte só roda com a resposta |

Uma arrow que devolve um objeto direto leva parênteses: `() => ({ ... })`. Sem eles, a `{` seria
lida como o corpo da função.

## Pegadinhas

- **`class` e `for` não funcionam no JSX.** Use `className` e `htmlFor`.
- **Campo que não deixa digitar:** tem `value` mas falta o `onChange`.
- **Aviso "value should not be null":** o valor inicial veio `null`. O controller manda `''`.
- **Aviso "Each child in a list should have a unique key":** faltou o `key` no `map`.
- **Hook dentro de `if` ou de laço:** proibido. Hooks ficam no topo do componente.
- **`useEffect` para calcular valor inicial:** desnecessário quando o dado já existe, e desenha
  duas vezes ([You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)).
  O `useEffect` é para falar com algo de fora, como buscar dados ou um timer.
- **Mudou o JSX e nada aconteceu:** sem o `just vite` rodando, rode `just npm run build`.

## Comandos úteis

```bash
just vite              # hot reload: salvou o .jsx, a tela muda sem perder o estado
just npm run build     # confere se o JSX compila
just npm test          # testes dos componentes (Vitest)
```

O console do navegador (F12) mostra os avisos do React e os erros de JSX.
