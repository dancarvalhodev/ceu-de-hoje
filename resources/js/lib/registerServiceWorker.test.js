import { describe, expect, test, vi } from 'vitest';
import { registerServiceWorker } from './registerServiceWorker';

function fakeNavigator() {
    return { serviceWorker: { register: vi.fn() } };
}

describe('registerServiceWorker', () => {
    test('registers /sw.js in production', () => {
        const navigatorObject = fakeNavigator();

        expect(registerServiceWorker(navigatorObject, true)).toBe(true);
        expect(navigatorObject.serviceWorker.register).toHaveBeenCalledWith('/sw.js');
    });

    test('does nothing in dev', () => {
        const navigatorObject = fakeNavigator();

        expect(registerServiceWorker(navigatorObject, false)).toBe(false);
        expect(navigatorObject.serviceWorker.register).not.toHaveBeenCalled();
    });

    test('does nothing in a browser without service workers', () => {
        expect(registerServiceWorker({}, true)).toBe(false);
    });
});
