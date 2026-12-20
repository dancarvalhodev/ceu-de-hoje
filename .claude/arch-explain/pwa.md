# PWA: instalar como app

## O que é

PWA (Progressive Web App) é um site que o navegador aceita instalar como app: ícone na tela
inicial ou no menu do sistema, janela própria sem barra de endereço. Para isso o navegador pede
três coisas: HTTPS (ou `localhost`), um **manifesto** e um **service worker**.

Não é recurso do Laravel nem do React: são arquivos estáticos em `public/`, servidos pelo Caddy
como o `favicon.svg`. Nenhuma biblioteca (o `vite-plugin-pwa` ficou de fora pela regra de não
somar dependência).

## Analogia

- **Manifesto** (`public/manifest.json`): o "composer.json" do app instalado. Nome, ícones, cor,
  URL de início e modo de janela (`standalone`).
- **Service worker** (`public/sw.js`): um middleware que roda **no navegador**, entre a página e a
  rede. Como um middleware do Laminas, vê cada requisição e decide se passa adiante ou responde
  sozinho. Fica registrado mesmo com a aba fechada.

## Como funciona aqui

| Arquivo | Papel |
|---|---|
| `resources/views/app.blade.php` | `<link rel="manifest">`, `theme-color` e `apple-touch-icon` (o iOS ignora os ícones do manifesto) |
| `public/manifest.json` | nome, `start_url: /`, `display: standalone`, cores `#141a40` (`dusk-night`) |
| `public/icons/` | `icon.svg` (fonte), `icon-192.png`, `icon-512.png` (também `maskable`) e `apple-touch-icon.png` (180) |
| `public/sw.js` | guarda a página offline; navegação sem rede → `offline.html` |
| `public/offline.html` | HTML puro com CSS inline, sem Vite: precisa abrir sem servidor |
| `resources/js/lib/registerServiceWorker.js` | chamado no `app.jsx`; registra `/sw.js` **só no build** (`import.meta.env.PROD`) |

**Estratégia do service worker: rede sempre.** A nota é do céu de agora e depende do usuário
logado, então nada de página ou resposta do Inertia em cache. O service worker só entra quando o
fetch de uma navegação falha, e devolve `offline.html`. As visitas do Inertia (cliques nos links)
são `fetch`, não navegação, e seguem o tratamento de erro do próprio Inertia.

O ícone usa o mesmo desenho do `favicon.svg`, mas sem cantos arredondados (cada sistema recorta o
seu formato) e com a lua dentro da "zona segura" de 80% do ícone `maskable`.

## Pegadinhas

- **No `just vite` (dev) o service worker não é registrado.** Para testar a instalação:
  `just npm run build`, apague o `public/hot` se sobrou, e abra http://localhost.
- **Mudou `offline.html` ou o ícone dela?** Troque a versão em `CACHE` (`ceu-de-hoje-v2` → `v3`)
  no `sw.js`. O `activate` apaga o cache antigo.
- **O navegador confere se o `sw.js` mudou** a cada navegação (ignora o cache HTTP para ele), então
  um deploy chega sozinho; `skipWaiting()` + `clients.claim()` fazem a versão nova assumir já.
- **iPhone:** não há botão automático de instalar; é pelo Safari, Compartilhar → "Adicionar à
  Tela de Início".
- **Os PNG foram gerados no Mac** a partir do `icon.svg`: `qlmanage -t -s 512 -o <pasta> icon.svg`
  e `sips -z 192 192 <png> --out icon-192.png` (e 180 para o `apple-touch-icon`).

## Comandos úteis

- Chrome → F12 → **Application**: "Manifest" mostra erros de instalação; "Service workers" tem
  "Offline" para simular a queda e "Unregister" para limpar.
- `just test Pwa` e `just npm test -- registerServiceWorker`.
