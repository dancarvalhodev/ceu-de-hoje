<x-layout>
    <x-slot:head>
        @viteReactRefresh
        @vite('resources/js/app.jsx')
        <x-inertia::head />
    </x-slot:head>

    <x-inertia::app />
</x-layout>
