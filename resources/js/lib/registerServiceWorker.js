// Registers public/sw.js, which makes the app installable (PWA).
// Only in the production build: in dev, Vite serves the files from another port with hot reload,
// and a service worker in the middle only gets in the way.
export function registerServiceWorker(navigatorObject, isProduction) {
    if (!isProduction) {
        return false;
    }

    if (!('serviceWorker' in navigatorObject)) {
        return false;
    }

    navigatorObject.serviceWorker.register('/sw.js');

    return true;
}
