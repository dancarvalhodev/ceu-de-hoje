# Plano: instalar como app (PWA)

Plano escrito e executado em 2026-12-20, na branch `feature/pwa`.

## Objetivo

Permitir instalar o Céu de Hoje no celular e no computador, se o usuário quiser.

Pronto quando: o Chrome mostra a opção de instalar em http://localhost (com o build) e em
produção; sem rede, uma navegação mostra "Sem conexão"; Pint, Larastan, Pest, Vitest e o build
verdes.

## Decisões (tomadas pelo Claude, para o dev revisar)

1. **Sem biblioteca:** manifesto e service worker escritos à mão em `public/` (sem
   `vite-plugin-pwa`).
2. **Rede sempre, sem cache de dados:** a nota é do céu de agora e por usuário. O service worker só
   guarda a página offline e o ícone dela.
3. **Service worker só no build de produção,** para não atrapalhar o Vite de dev.
4. **Sem botão "Instalar" próprio:** fica a interface do navegador (o `beforeinstallprompt` só
   existe no Chrome e no Edge).
5. **`manifest.json` em vez de `.webmanifest`,** para o Caddy servir com o tipo certo sem
   configuração.

## Etapas de implementação

1. Ícones, manifesto, página offline, service worker, registro no `app.jsx`, testes (Pest e
   Vitest) e documentação (`arch-explain/pwa.md`, README).

## Fora deste plano

- Botão "Instalar" na tela, notificações push (o alerta continua por e-mail), uso offline com dados.

## Progresso

- [ ] 1. PWA — entregue em 2026-12-20, aguardando conferência
