import { createInertiaApp } from '@inertiajs/react';
import Layout from './Components/Layout';
import { registerServiceWorker } from './lib/registerServiceWorker';

createInertiaApp({
    layout: () => Layout,
});

registerServiceWorker(navigator, import.meta.env.PROD);
