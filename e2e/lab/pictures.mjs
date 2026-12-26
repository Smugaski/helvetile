/* global document, Buffer */
/**
 * Draws the pictures in the README from the mockups in `pictures.tsx`.
 *
 *     npx vite --config e2e/lab/vite.config.ts --port 4174
 *     node e2e/lab/pictures.mjs
 *
 * The animation also needs Python with Pillow. `CHROMIUM` chooses another browser.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const out = fileURLToPath(new URL('../../.github/images/', import.meta.url));
const python = fileURLToPath(new URL('./animate.py', import.meta.url));
const PHONE = { width: 360, height: 720 };
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });

/** Opens a mockup, and waits until its fonts and entrances are done. */
async function open(scene, viewport, look = '', options = {}) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 2, ...options });
    const page = await context.newPage();
    await page.goto(`http://localhost:4174/pictures.html?scene=${scene}${look}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    return page;
}

/** Photographs a mockup, after an optional action, as a data address. */
async function photo(scene, viewport, look, act) {
    const page = await open(scene, viewport, look);
    if (act) {
        await act(page);
        await page.waitForTimeout(700);
    }
    const shot = await page.screenshot();
    await page.context().close();
    return `data:image/png;base64,${shot.toString('base64')}`;
}

/** Lays photographs out on a transparent page and saves it. */
async function compose(name, width, height, body) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1.5 });
    await page.setContent(`<style>
        body { margin: 0; position: relative; block-size: ${height}px }
        img { position: absolute; display: block }
        .phone { box-sizing: border-box; border: 8px solid #111; outline: 1px solid #555 }
        .desk { box-sizing: border-box; outline: 1px solid #555 }
    </style>${body}`);
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
    await page.screenshot({ path: `${out}${name}.png`, omitBackground: true });
    await page.close();
}

const phone = (src, x, y, width) =>
    `<img class="phone" src="${src}" style="left:${x}px;top:${y}px;width:${width}px">`;
const desk = (src, x, y, width) =>
    `<img class="desk" src="${src}" style="left:${x}px;top:${y}px;width:${width}px">`;

async function hero() {
    const [start, mail] = await Promise.all([
        photo('Start', { width: 1180, height: 680 }),
        photo('Mail', PHONE),
    ]);
    await compose('hero', 1000, 600, desk(start, 1, 1, 940) + phone(mail, 736, 80, 256));
}

async function forms() {
    const [wide, narrow, wheels] = await Promise.all([
        photo('Form', { width: 660, height: 700 }),
        photo('Form', PHONE),
        photo('Form', PHONE, '', (page) => page.getByLabel('Leaving on').first().click()),
    ]);
    await compose(
        'desktop-and-phone',
        1000,
        500,
        desk(wide, 1, 1, 464) + phone(narrow, 494, 1, 244) + phone(wheels, 752, 1, 244),
    );
}

async function themes() {
    const looks = [
        ['Start', '&accent=violet'],
        ['Settings', '&mode=light&accent=teal'],
        ['People', '&accent=orange'],
        ['Mail', '&mode=light&accent=magenta'],
    ];
    const shots = await Promise.all(looks.map(([scene, look]) => photo(scene, PHONE, look)));
    const row = shots.map((shot, i) => phone(shot, 1 + i * 251, 1, 244)).join('');
    await compose('themes', 1000, 490, row);
}

/** Films a mockup while something happens to it, and saves an animation. */
async function film(name, scene, viewport, act) {
    const page = await open(scene, viewport, '', { deviceScaleFactor: 1 });
    const frames = mkdtempSync(join(tmpdir(), 'helvetile-'));
    const client = await page.context().newCDPSession(page);
    const times = [];
    client.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
        writeFileSync(join(frames, `${times.length}.png`), Buffer.from(data, 'base64'));
        times.push(metadata.timestamp);
        void client.send('Page.screencastFrameAck', { sessionId });
    });
    await client.send('Page.startScreencast', { format: 'png' });
    await act(page);
    await client.send('Page.stopScreencast');
    writeFileSync(join(frames, 'times.json'), JSON.stringify(times));
    execFileSync('python3', [python, frames, `${out}${name}.gif`], { stdio: 'inherit' });
    rmSync(frames, { recursive: true });
}

/** Two headers of the Mail mockup, then its app bar. */
async function pivot(page) {
    const steps = [
        () => page.getByRole('tab', { name: 'unread' }).click(),
        () => page.getByRole('tab', { name: 'urgent' }).click(),
        () => page.getByRole('tab', { name: 'inbox' }).click(),
        () => page.getByRole('button', { name: 'More commands' }).click(),
        () => page.getByRole('button', { name: 'More commands' }).click(),
    ];
    for (const step of steps) {
        await step();
        await page.waitForTimeout(1300);
    }
}

try {
    await Promise.all([hero(), forms(), themes()]);
    // One at a time, so that neither drops frames.
    await film('pivot', 'Mail', PHONE, pivot);
    await film('tiles', 'Live', { width: 480, height: 330 }, (page) => page.waitForTimeout(9000));
} finally {
    await browser.close();
}
