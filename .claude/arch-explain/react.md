# React (componentes, estado e formulário)

## O que é

[React](https://react.dev/learn) é uma biblioteca JS para montar telas a partir de **componentes**:
funções que recebem dados (as **props**) e devolvem o pedaço de tela que esses dados descrevem.
Quando um dado muda, o React chama a função de novo e atualiza só o que mudou no HTML.

Neste projeto, o React entra pelo Inertia (`inertia.md`) e desenha todas as telas: o layout, a
home, o login, o registro, as telas de local e a "Céu agora". Versão: **React 19**, em **JSX**
(sem TypeScript).

## Analogia

**Planilha × calculadora.**

- **JS puro (o antigo `geolocation.js`)** é a calculadora: você faz a conta e escreve o resultado
  na tela à mão (`document.getElementById('latitude').value = ...`). Se esquecer de atualizar um
  lugar, a tela fica errada.
- **React** é a planilha: você muda o valor da célula (o **estado**) e todas as fórmulas que
  dependem dela (o JSX) se recalculam sozinhas. Você nunca escreve na tela, só muda o dado.

A virada de chave é essa: **não mexa na tela; mude o dado e deixe o React redesenhar.**

## Como funciona aqui

### Componente, JSX e props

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

- **Componente** é uma função com nome em PascalCase, um por arquivo. Páginas Inertia ficam em
  `resources/js/Pages/`, peças reaproveitáveis em `resources/js/Components/`.
- **JSX** é o "HTML dentro do JS". O `@vitejs/plugin-react` o traduz para JS comum (`vite.md`).
  Diferenças do HTML: `className` em vez de `class` e `htmlFor` em vez de `for`, porque `class` e
  `for` são palavras do JS.
- **`{expressão}`** escreve um valor JS no JSX, como o `{{ }}` do Blade, e também escapa o HTML.
- **Props** são os argumentos do componente. `({ location, timezones })` é desestruturação (abaixo).
  Nas páginas, as props vêm do `Inertia::render()` do controller. Nos componentes filhos, vêm do
  pai, como em `<LocationForm location={location} />`.
- **`<>...</>`** (fragmento): o componente precisa devolver um elemento só. O fragmento agrupa
  vários sem criar uma `<div>` a mais.

### Layout, `children` e `usePage`

```jsx
export default function Layout({ children }) {
    const { auth, flash, urls } = usePage().props;
    // ...
    return <main>{children}</main>;
}
```

- **`children`** é a prop especial com o que foi posto "dentro" do componente; aqui, a página
  atual. É o `{{ $slot }}` do `<x-layout>`.
- **`usePage()`** é um hook do Inertia que dá acesso às props da página atual, inclusive às
  compartilhadas pelo `share()` (`auth`, `flash`, `urls`). Serve para o componente que não
  recebeu esses dados do pai, como o `Layout`.
- **`<Link>`** do Inertia é um `<a>` que faz a visita por XHR e troca só a página, sem
  recarregar. Com `method="post" as="button"`, vira um botão que envia `POST`, com CSRF: é o
  "Sair".
- **Pegadinha:** `<Link>` só para páginas Inertia. Para uma tela Blade, use `<a>` comum. Senão,
  o Inertia recebe HTML e o mostra numa janela modal. Desde a etapa 3 da etapa 6, todas as telas
  são React e todo link do menu é `<Link>`.

### Ação sem formulário: `router`

```jsx
function destroy(location) {
    if (!window.confirm('Excluir este local?')) {
        return;
    }

    router.delete(location.destroyUrl);
}

<button type="button" onClick={() => destroy(location)}>Excluir</button>
```

- **`router`** (do `@inertiajs/react`) faz uma visita Inertia por código, sem `<Link>` nem
  `useForm`: `router.get`, `router.post`, `router.delete`... É o que o `<form>` com
  `@method('DELETE')` fazia no Blade, mas em segundo plano e com CSRF automático.
- **`onClick={() => destroy(location)}`:** a arrow function embrulha a chamada para passar o
  local daquela linha. Com `onClick={destroy(location)}`, ela rodaria ao desenhar, e não no clique.
- **`window.confirm()`** é a caixa nativa do navegador; devolve `true` ou `false`. Cancelou? O
  `return` sai antes do `router.delete`.

### Lista vazia ou cheia

```jsx
{locations.length === 0 && <p>Você ainda não cadastrou...</p>}
{locations.length > 0 && <ul>{locations.map(...)}</ul>}
```

É o `@if ($locations->isEmpty()) ... @else ... @endif` do Blade, escrito como dois `&&`: leia o
`&&` como "então". O `key={location.id}` no `<li>` usa o id do banco, que é único e não muda.

### Componente de apresentação: `ScoreCard`

```jsx
export default function ScoreCard({ score }) {
    const formattedScore = score.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return <p>{formattedScore}</p>;
}
```

- **Só desenha o que recebe:** sem estado, sem buscar dados, sem saber de onde veio a nota. É
  como um componente Blade anônimo (`<x-score-card :score="$score" />`) que só formata.
- **`toLocaleString('pt-BR', ...)`** é o `number_format($score, 1, ',', '')` do PHP: vírgula
  decimal e sempre uma casa ("5,0", "7,3").
- **O servidor manda o número cru** (`5`), e o componente decide como mostrar. Assim o mesmo dado
  serve para formatar, comparar ou testar.
- **`MoonPhase`** segue o mesmo molde, com duas props: `name` e `illumination` (0 a 1). O
  `toLocaleString('pt-BR', { style: 'percent', maximumFractionDigits: 0 })` multiplica por 100,
  arredonda e põe o `%`: `0.634` vira "63%". Tem o mesmo nome da classe PHP
  `App\Services\MoonPhase`, mas são mundos separados: a classe calcula, o componente desenha.
- **`CloudCover`** recebe `cloudCover` (0 a 100, já em porcentagem) e mostra "63%", sem texto
  derivado (decisão 15 do plano da etapa 6). A página só o desenha quando a previsão chegou:
  `{cloudCover !== null && <CloudCover cloudCover={cloudCover} />}`. O componente recebe sempre um
  número e não precisa saber da falha do Open-Meteo.

### Retorno antecipado

```jsx
if (locations.length === 0) {
    return <p>Você ainda não cadastrou...</p>;
}
```

- **Retorno antecipado:** o componente é uma função, então um `if` com `return` cedo desenha o
  estado vazio e pula o resto, como um *guard clause* no PHP. Evita um `&&` gigante em volta da
  página toda.
- **`{' '}`:** o JSX apaga espaços entre uma linha de texto e a tag da linha seguinte. O `{' '}`
  devolve o espaço antes do link "Cadastrar um local".

### Seletor de local: `LocationPicker`

```jsx
function changeLocation(event) {
    router.get(skyUrl, { location: event.target.value }, { preserveScroll: true });
}

<select defaultValue={selectedId} onChange={changeLocation}>...</select>
```

- **Não controlado (`defaultValue`):** o React só define o valor inicial. Depois, quem guarda a
  escolha é o próprio `<select>` do navegador, sem `useState`. Controlado pela prop
  (`value={selectedId}`), ele voltaria por um instante ao local antigo até a resposta chegar.
- **`onChange`:** roda a cada troca. O `event.target.value` é o `value` da `<option>` escolhida,
  como `$_GET['location']`: chega como **texto** ("3"), não número.
- **`router.get(url, dados, opções)`:** uma visita Inertia por código. Os dados viram query
  string (`/sky?location=3`), a resposta vem em JSON e só a página troca. A URL muda e entra no
  histórico, então o botão voltar funciona. `preserveScroll: true` mantém a rolagem onde estava.
- **O local mora na URL:** a página não tem `useState`. O servidor lê `?location=` e manda as
  props; o seletor só pede a visita.
- **`key={location.id}` na página:** `<LocationPicker key={location.id} ... />`. Ao voltar no
  histórico, o Inertia troca as props, mas o React reaproveita o `<select>` e o `defaultValue` não
  vale de novo: ele mostraria o local errado. Um `key` que muda faz o React jogar o componente
  fora e montar outro, com o `defaultValue` novo. É o mesmo `key` do `map`, usado aqui para
  "recomeçar do zero quando o local mudar".

### Página que só compõe: `Sky.jsx`

```
Pages/Sky.jsx          ← props do SkyController
├─ (sem locais) aviso + link "Cadastrar um local"
├─ LocationPicker      ← locations, selectedId, skyUrl
├─ aviso ou ScoreCard  ← score
├─ CloudCover          ← cloudCover (só se a previsão chegou)
└─ MoonPhase           ← name, illumination
```

Pelo [Thinking in React](https://react.dev/learn/thinking-in-react):

- **A página só monta as peças:** recebe as props do controller e repassa a cada componente só o
  que ele usa. É uma view Blade que só faz `<x-...>` com os dados do controller.
- **Sem `useState`:** nada aqui muda sem uma visita ao servidor. O local escolhido mora na URL,
  nota, nuvens e lua vêm calculadas, e a formatação acontece ao desenhar.
- **Props mínimas:** o controller manda `$location->only('id', 'name')`, nunca o model inteiro,
  e números crus em vez de texto pronto.

### Equivalentes do Blade

| Blade | JSX |
|---|---|
| `{{ $name }}` | `{name}` |
| `@if ($errors->has('name'))` | `{errors.name && <p>...</p>}` |
| `@auth ... @endauth` | `{auth.user !== null && (<>...</>)}` |
| `{{ $slot }}` | `{children}` |
| `@foreach ($timezones as $timezone)` | `{timezones.map((timezone) => <option key={timezone}>...)}` |
| `@include('locations._form', [...])` | `<LocationForm ... />` |
| `@error('name') {{ $message }} @enderror` | `{errors.name && <p>{errors.name}</p>}` |

O **`key`** no `map` é obrigatório: um valor único por item, com o qual o React sabe qual
`<option>` é qual entre um desenho e outro.

### Estado: `useState` e `useForm`

Uma função de componente roda **de novo a cada desenho**, e as variáveis comuns dela voltam ao
início. Para guardar algo entre um desenho e outro, usa-se um **hook**: uma função com prefixo
`use`, chamada sempre no topo do componente ([regras dos hooks](https://react.dev/reference/rules/rules-of-hooks)).

```jsx
const [geolocationStatus, setGeolocationStatus] = useState('');
```

- [`useState`](https://react.dev/reference/react/useState) devolve o valor atual e uma função
  para trocá-lo. Chamar `setGeolocationStatus('...')` troca o valor **e** pede um novo desenho.
- O valor inicial (`''`) só vale no primeiro desenho.

```jsx
const { data, setData, submit, processing, errors } = useForm({ ...location, timezone: initialTimezone });
```

- [`useForm`](https://inertiajs.com/docs/v3/the-basics/forms) é um hook do Inertia: um
  `useState` que sabe enviar formulário.
  - `data`: os valores dos campos;
  - `setData`: altera um ou mais campos;
  - `submit(method, url)`: envia o formulário;
  - `processing`: `true` durante o envio;
  - `errors`: as mensagens do Form Request.
- Também recebe os valores iniciais **uma vez só**. É por isso que o fuso detectado é calculado
  antes, sem `useEffect` (decisão 8 do plano da etapa 5).

No login e no registro, o método é sempre `POST`, então se usa o atalho `post(url, opções)`:

```jsx
post(action, {
    onFinish: () => reset('password'),
});
```

- **`post(url)`** é o `submit('post', url)` com nome mais curto.
- **`onFinish`** é um callback que o Inertia chama quando o envio termina, com sucesso ou erro.
  Funciona como um `finally` do PHP.
- **`reset('password')`** devolve o campo ao valor inicial (`''`). Com erro de senha, o e-mail
  continua preenchido e a senha volta vazia, como acontecia no Blade (o `onlyInput('email')`).
- **`disabled={processing}`** no botão evita o duplo clique enquanto o envio está em andamento.

### Input controlado

```jsx
<input value={data.name} onChange={(event) => setData('name', event.target.value)} />
```

O React é o dono do valor: o campo mostra `data.name`, e cada tecla chama `setData`, que muda o
estado e redesenha o campo. Com isso, para preencher um campo por código (o botão "Usar minha
localização"), basta chamar `setData`, sem `getElementById`.

### Eventos

- `onSubmit={handleSubmit}`, `onClick={fillWithCurrentPosition}`: passe a **função**, sem
  parênteses. Com `onClick={fill()}`, ela rodaria a cada desenho.
- `event.preventDefault()` no `handleSubmit` impede o envio comum do navegador (que trocaria a
  página); quem envia é o `submit()` do `useForm`, em segundo plano.

### `setData` com função

```jsx
setData((previous) => ({
    ...previous,
    latitude: position.coords.latitude.toFixed(6),
}));
```

- **O problema:** o GPS responde segundos depois do clique. O `data` visto pela função do clique é
  o daquele momento, uma "fotografia" chamada *closure*. Usar esse `data` apagaria o que foi
  digitado no meio-tempo.
- **A solução:** passar uma **função** para o `setData`. Ele confere o tipo do argumento
  (`typeof x === 'function'`, o `is_callable` do PHP), chama a função com o estado **daquele
  instante** e usa o que ela devolve como novo estado.
- **`previous` não é palavra reservada:** é só o nome do parâmetro. Quem entrega o valor é o
  `setData`, como o `array_map` entrega cada `$item` ao callback.
- **Regra prática:** se o novo valor depende do anterior, passe uma função
  ([docs](https://react.dev/reference/react/useState#updating-state-based-on-the-previous-state)).

### JS que aparece o tempo todo

- **Spread `...`:** `{ ...location, timezone: x }` copia as chaves de `location` e sobrescreve
  `timezone`. É o `[...$location, 'timezone' => $x]` do PHP: o último vence.
- **Desestruturação:** `const { data, errors } = useForm(...)` cria uma variável por chave, como
  `['data' => $data, 'errors' => $errors] = $form;` no PHP.
- **Arrow function:** `(event) => setData(...)` é o `fn ($event) => ...` do PHP. Para devolver um
  objeto direto, ele vai entre parênteses: `() => ({ ... })`. Sem eles, as `{` seriam lidas como
  o corpo da função.

## Pegadinhas

- **`class` e `for` no JSX** não funcionam: use `className` e `htmlFor`.
- **Campo que não deixa digitar:** tem `value` mas não tem `onChange`. Um input controlado
  precisa dos dois.
- **Aviso "value should not be null" no console:** o valor inicial veio `null`. O controller manda
  `''` para campos vazios (veja o `create()`).
- **Aviso "Each child in a list should have a unique key":** faltou o `key` no `map`.
- **Hook dentro de `if` ou de laço:** proibido. Hooks ficam sempre no topo do componente, na
  mesma ordem a cada desenho.
- **`useEffect` para calcular valor inicial:** desnecessário quando o dado está disponível na hora,
  e o componente seria desenhado duas vezes
  ([You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)). O
  `useEffect` serve para sincronizar com algo externo (buscar dados, timers).

## Comandos úteis

```bash
just vite              # hot reload: salvou o .jsx, a tela muda sem perder o estado
just npm run build     # confere se o JSX compila
```

O console do navegador (F12) mostra os avisos do React e os erros de JSX em tempo de execução.
