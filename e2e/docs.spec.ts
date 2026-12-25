import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const examples = readdirSync('apps/docs/src/examples').map((file) => file.replace('.tsx', ''));
const guides = [
    '/',
    '/getting-started',
    '/theming',
    '/theme-builder',
    '/phones',
    '/accessibility',
    '/motion',
    '/icons',
    '/demos/start',
    '/demos/mail',
];
const routes = [...guides, ...examples.map((name) => `/components/${name.toLowerCase()}`)];

/** Remembers a theme before the page loads, as if someone had chosen it. */
const remember = (page: Page, mode: string) =>
    page.addInitScript(
        (m) =>
            localStorage.setItem('helvetile-docs', JSON.stringify({ mode: m, accent: 'cobalt' })),
        mode,
    );

/** Fails on accessibility problems, console errors and sideways scrolling. */
async function audit(page: Page, path: string, errors: string[]) {
    await page.goto(path);
    await page.locator('h1').first().waitFor();
    if (path.startsWith('/components/')) await page.locator('.example').first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    // Let the entrance finish, or half-faded text fails the contrast check.
    await page.waitForFunction(() =>
        document
            .getAnimations()
            .every(
                (a) => a.effect?.getTiming().iterations === Infinity || a.playState !== 'running',
            ),
    );
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect.soft(wide, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
    await page.evaluate(axe);
    const problems = await page.evaluate(async () => {
        const { axe: runner } = window as unknown as { axe: typeof import('axe-core') };
        const result = await runner.run(document, { rules: { region: { enabled: false } } });
        return result.violations.flatMap((v) =>
            v.nodes.map((n) => `${v.id}: ${n.html.slice(0, 160)} ${n.any[0]?.message ?? ''}`),
        );
    });
    expect.soft(problems, path).toEqual([]);
    expect.soft(errors.splice(0), `${path} console`).toEqual([]);
}

const setups = [
    { name: 'desktop dark', width: 1280, mode: 'dark' },
    { name: 'desktop light', width: 1280, mode: 'light' },
    { name: 'phone dark', width: 390, mode: 'dark' },
    { name: 'phone light', width: 390, mode: 'light' },
];
const PARTS = 3;
for (const { name, width, mode } of setups) {
    for (let part = 0; part < PARTS; part++) {
        test(`every page, ${name}, part ${part + 1}`, async ({ page }) => {
            const errors: string[] = [];
            page.on('pageerror', (e) => errors.push(e.message));
            page.on('console', (m) => {
                if (['error', 'warning'].includes(m.type())) errors.push(m.text());
            });
            await page.setViewportSize({ width, height: 900 });
            // Reduced motion skips the page entrance. Motion has its own test below.
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await remember(page, mode);
            for (const path of routes.filter((_, i) => i % PARTS === part))
                await audit(page, path, errors);
        });
    }
}

test.beforeEach(({ page }) => page.setDefaultTimeout(8000));

test('the theme picker changes and remembers the theme', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Theme', exact: true }).click();
    await page.getByRole('radio', { name: 'Light' }).check();
    await page.getByRole('button', { name: 'crimson' }).click();
    const accent = () =>
        page
            .locator('.page')
            .evaluate((el) => getComputedStyle(el).getPropertyValue('--hv-accent').toUpperCase());
    expect(await accent()).toBe('#A20025');
    await page.reload();
    await expect(page.locator('.page')).toHaveAttribute('data-mode', 'light');
    expect(await accent()).toBe('#A20025');
});

test('an open list survives the switch to the phone form', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 800 });
    await page.goto('/embed/Select/Basic');
    await page.getByRole('combobox').click();
    await expect(page.getByRole('option')).toHaveCount(8);
    await page.setViewportSize({ width: 390, height: 800 });
    const list = page.getByRole('dialog', { name: 'City' });
    await expect(list.getByRole('option')).toHaveCount(8);
    // The dropdown it replaces has to be gone, not just hidden behind it.
    await expect(page.getByRole('option')).toHaveCount(8);
    await list.getByRole('option', { name: 'Oslo' }).click();
    await expect(page.getByRole('combobox')).toContainText('Oslo');
});

test('the phone button shows the real phone form', async ({ page }) => {
    await page.goto('/components/tabs');
    await page.getByRole('button', { name: 'Phone form' }).click();
    const tab = page.frameLocator('iframe').getByRole('tab', { name: 'unread' });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(page.frameLocator('iframe').locator('.hv-tabs')).toHaveAttribute(
        'data-platform',
        'phone',
    );
});

test('tiles can be dragged', async ({ page }) => {
    await page.goto('/embed/TileGrid/Arrange');
    const tile = page.getByRole('button', { name: 'Phone' });
    const from = (await tile.boundingBox())!;
    const to = (await page.getByRole('button', { name: 'Mail' }).boundingBox())!;
    await page.mouse.move(from.x + 20, from.y + 20);
    await page.mouse.down();
    await page.mouse.move(to.x + 60, to.y + 60, { steps: 8 });
    await page.mouse.up();
    await expect(page.locator('.hv-tile').first()).not.toHaveText('Phone');
});

test('the code from the theme builder builds the previewed theme', async ({ page }) => {
    await page.goto('/theme-builder');
    await page.locator('main').getByRole('button', { name: 'orange' }).click();
    await page.getByLabel('Phone forms below').fill('700');
    const code = await page.getByRole('region', { name: 'Theme code' }).innerText();
    const overrides = new Function(`return ${/createTheme\(([\s\S]*)\);/.exec(code)![1]}`)();
    expect(overrides).toEqual({ mode: 'dark', accent: 'orange', breakpoint: 700 });
    const preview = page.getByTestId('preview');
    expect(await preview.evaluate((el) => el.style.getPropertyValue('--hv-accent'))).toBe(
        '#FA6800',
    );
});

for (const [name, setup] of Object.entries({
    'right to left': '?dir=rtl',
    'phone, right to left': '?dir=rtl&phone',
    'forced colours': '?forced',
})) {
    test(`examples in ${name}`, async ({ page }) => {
        const query = new URLSearchParams(setup);
        if (query.has('phone')) await page.setViewportSize({ width: 390, height: 800 });
        await page.emulateMedia({
            reducedMotion: 'reduce',
            forcedColors: query.has('forced') ? 'active' : 'none',
        });
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        for (const component of examples) {
            const source = readFileSync(`apps/docs/src/examples/${component}.tsx`, 'utf8');
            const [, id] = /^export function (\w+)/m.exec(source)!;
            await page.goto(`/embed/${component}/${id}${setup}`);
            await page.locator('.embed > *').first().waitFor();
            const wide = await page.evaluate(() => {
                const el = document.documentElement;
                return el.scrollWidth - el.clientWidth;
            });
            expect.soft(wide, `${component} scrolls sideways`).toBeLessThanOrEqual(0);
        }
        expect(errors).toEqual([]);
    });
}
