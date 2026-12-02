<?php

// Only the keys we change; Inertia's ServiceProvider merges the package defaults for the rest
return [

    'pages' => [

        'ensure_pages_exist' => false,

        'paths' => [
            resource_path('js/Pages'),
        ],

        'extensions' => [
            'jsx',
        ],

    ],

];
