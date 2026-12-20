<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Céu de Hoje</title>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    {{-- PWA: what the system uses to install the app (name, icons, colors) --}}
    <link rel="manifest" href="/manifest.json">
    <meta name="theme-color" content="#141a40">
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
    <meta name="apple-mobile-web-app-title" content="Céu de Hoje">
    @fonts
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    <x-inertia::head />
</head>
<body class="min-h-screen bg-dusk-night font-sans text-white">
    <x-inertia::app />
</body>
</html>
