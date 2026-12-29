import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vitest/config';

const embeds = ['cbms', 'mpi', 'land-use', 'hazard', 'environmental'];

export default defineConfig({
    plugins: [
        // the plugin looks for a running Laravel app, which the unit tests do not have
        !process.env.VITEST &&
            laravel({
                input: [
                    'resources/js/app.jsx',
                    'resources/js/admin/index.jsx',
                    ...embeds.map((name) => `resources/js/embed/${name}.jsx`),
                ],
                refresh: true,
            }),
        react(),
    ],
    resolve: { alias: { '@': fileURLToPath(new URL('./resources/js', import.meta.url)) } },
    test: { environment: 'jsdom', include: ['resources/js/**/*.test.{js,jsx}'] },
});
