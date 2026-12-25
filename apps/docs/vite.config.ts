import { copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { getThemeScript } from '../../packages/react/src/theme/storage';

const library = fileURLToPath(new URL('../../packages/react/src', import.meta.url));

/** Applies the remembered theme before first paint, and lets static hosts serve every route. */
const page = (): Plugin => ({
    name: 'docs-page',
    transformIndexHtml: () => [
        {
            tag: 'script',
            injectTo: 'head-prepend',
            children: getThemeScript({ storageKey: 'helvetile-docs' }),
        },
    ],
    writeBundle: ({ dir }) => copyFileSync(`${dir}/index.html`, `${dir}/404.html`),
});

export default defineConfig({
    // Set DOCS_BASE when the site lives in a subfolder, such as /helvetile/ on GitHub Pages.
    base: process.env.DOCS_BASE ?? '/',
    plugins: [react(), page()],
    resolve: {
        alias: [
            { find: /^helvetile$/, replacement: `${library}/index.ts` },
            { find: /^helvetile\/styles\.css$/, replacement: `${library}/styles.css` },
            { find: /^helvetile\/fonts\.css$/, replacement: `${library}/fonts.css` },
        ],
    },
});
