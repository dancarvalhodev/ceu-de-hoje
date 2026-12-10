<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Céu de Hoje</title>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    @fonts
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    <x-inertia::head />
</head>
<body class="min-h-screen bg-dusk-night font-sans text-white">
    <x-inertia::app />
</body>
</html>
