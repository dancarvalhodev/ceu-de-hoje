import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Separate from vite.config.js: the Laravel plugin refuses to start outside "build" when CI is set
export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom',
        setupFiles: ['resources/js/test-setup.js'],
        include: ['resources/js/**/*.test.{js,jsx}'],
    },
});
