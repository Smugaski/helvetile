import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const source = (file: string) =>
    fileURLToPath(new URL(`../../packages/react/src/${file}`, import.meta.url));

/** Serves the scenes in `main.tsx` straight from the library's source. */
export default defineConfig({
    root: fileURLToPath(new URL('.', import.meta.url)),
    plugins: [react()],
    resolve: {
        alias: [
            { find: 'helvetile/styles.css', replacement: source('styles.css') },
            { find: 'helvetile', replacement: source('index.ts') },
        ],
    },
});
