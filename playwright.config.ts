import { defineConfig } from '@playwright/test';

/** Set CHROMIUM to use an installed browser instead of the one Playwright downloads. */
const executablePath = process.env.CHROMIUM;

export default defineConfig({
    testDir: 'e2e',
    fullyParallel: true,
    workers: 4,
    timeout: 60_000,
    reporter: 'line',
    use: {
        baseURL: 'http://localhost:4173',
        launchOptions: { executablePath },
    },
    webServer: [
        {
            command: 'npm run preview -w docs -- --port 4173 --strictPort',
            url: 'http://localhost:4173',
            reuseExistingServer: !process.env.CI,
        },
        {
            command: 'npx vite --config e2e/lab/vite.config.ts --port 4174 --strictPort',
            url: 'http://localhost:4174',
            reuseExistingServer: !process.env.CI,
        },
    ],
});
