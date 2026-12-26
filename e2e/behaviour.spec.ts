import { expect, test, type Locator, type Page } from '@playwright/test';

/** Focus, touch and layout, which jsdom cannot check. The scenes are in `lab/main.tsx`. */
const open = (page: Page, scene: string, query = '') =>
    page.goto(`http://localhost:4174/?scene=${scene}${query}`);
const events = (page: Page) =>
    page.evaluate(() => (window as unknown as { lab: { events: string[] } }).lab.events);
type Point = [x: number, y: number];

/** Drags one finger along a line. `hold` waits before moving. */
async function drag(page: Page, from: Point, to: Point, hold = 0) {
    const client = await page.context().newCDPSession(page);
    const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: Point[]) =>
        client.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: points.map(([x, y]) => ({ x, y })),
        });
    await send('touchStart', [from]);
    if (hold) await page.waitForTimeout(hold);
    const steps = 10;
    for (let i = 1; i <= steps; i++) {
        const at = (a: number, b: number) => a + ((b - a) * i) / steps;
        await send('touchMove', [[at(from[0], to[0]), at(from[1], to[1])]]);
        await page.waitForTimeout(16);
    }
    await send('touchEnd', []);
}

/** The middle of an element, moved by an offset. */
async function middle(target: Locator, dx = 0, dy = 0): Promise<Point> {
    const box = (await target.boundingBox())!;
    return [box.x + box.width / 2 + dx, box.y + box.height / 2 + dy];
}

test.beforeEach(({ page }) => page.setDefaultTimeout(5000));

test.describe('keyboard and mouse', () => {
    test.use({ viewport: { width: 1000, height: 700 } });

    test('a menu takes focus, moves with the arrows and gives focus back', async ({ page }) => {
        await open(page, 'Menu');
        const trigger = page.getByRole('button', { name: 'open' });
        await trigger.focus();
        await page.keyboard.press('Enter');
        await expect(page.getByRole('menuitem', { name: 'first' })).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('menuitem', { name: 'second' })).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(trigger).toBeFocused();
    });

    test('a mosaic never shows a picture before it has loaded', async ({ page }) => {
        const arrived = new Set<string>();
        await page.route('**/avatar/*', async (route) => {
            const id = /(\d)\.svg/.exec(route.request().url())![1]!;
            if (id === '3') return route.fulfill({ status: 404 });
            await new Promise((done) => setTimeout(done, 400 + Number(id) * 500));
            arrived.add(id);
            await route.fulfill({
                contentType: 'image/svg+xml',
                headers: { 'cache-control': 'no-store' },
                body: '<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><path fill="red" d="M0 0h50v50H0z"/></svg>',
            });
        });
        await open(page, 'Mosaic');
        const shown = () =>
            page
                .locator('.hv-tile-mosaic span')
                .evaluateAll((squares) =>
                    squares.flatMap(
                        (square) =>
                            /(\d)\.svg/.exec((square as HTMLElement).style.backgroundImage)?.[1] ??
                            [],
                    ),
                );
        const seen = new Set<string>();
        const end = Date.now() + 6000;
        while (Date.now() < end) {
            for (const id of await shown()) {
                expect(arrived).toContain(id);
                seen.add(id);
            }
            await page.waitForTimeout(20);
        }
        expect([...seen].sort()).toEqual(['0', '1', '2']);
    });

    test('a context menu takes focus', async ({ page }) => {
        await open(page, 'ContextMenu');
        await page.getByText('area').click({ button: 'right' });
        await expect(page.getByRole('menuitem', { name: 'copy' })).toBeFocused();
    });

    test('a flyout takes focus and keeps Tab inside', async ({ page }) => {
        await open(page, 'Flyout');
        await page.getByRole('button', { name: 'open' }).click();
        const inside = page.getByRole('button', { name: 'inside' });
        await expect(inside).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(page.getByRole('radio', { name: 'a' })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(inside).toBeFocused();
        await page.keyboard.press('Shift+Tab');
        await expect(page.getByRole('radio', { name: 'a' })).toBeFocused();
    });

    for (const scene of ['DialogAutoFocus', 'DialogFromMenu']) {
        test(`focus returns after a dialog with autoFocus: ${scene}`, async ({ page }) => {
            await open(page, scene);
            const trigger = page.getByRole('button', { name: 'open' });
            await trigger.click();
            if (scene === 'DialogFromMenu') await page.getByRole('menuitem').click();
            await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused();
            // The menu has to be gone, as it would be for a person.
            await expect(page.getByRole('menu')).toHaveCount(0);
            await page.keyboard.press('Escape');
            await expect(trigger).toBeFocused();
        });
    }

    test('a dialog opened from a flyout is on top of it', async ({ page }) => {
        await open(page, 'DialogFromFlyout');
        await page.getByRole('button', { name: 'open' }).click();
        await page.getByRole('button', { name: 'ask' }).click();
        const dialog = page.getByRole('dialog', { name: 'Sure?' });
        await expect(dialog).toBeVisible();
        const covered = () =>
            page.evaluate(() => {
                const el = document.querySelector('.hv-flyout')!;
                // Hit testing skips inert elements, although they are still painted.
                el.closest('[inert]')?.removeAttribute('inert');
                const flyout = el.getBoundingClientRect();
                const top = document.elementFromPoint(flyout.left + 40, flyout.bottom - 40);
                return top?.closest('.hv-flyout') === null;
            });
        await expect.poll(covered).toBe(true);
    });

    test('moving to a sibling closes an open submenu', async ({ page }) => {
        await open(page, 'SubMenus');
        await page.getByRole('button', { name: 'open' }).click();
        await page.getByRole('menuitem', { name: 'One' }).hover();
        await expect(page.getByRole('menuitem', { name: 'one-a' })).toBeVisible();
        await page.getByRole('menuitem', { name: 'Two' }).hover();
        await expect(page.getByRole('menuitem', { name: 'two-a' })).toBeVisible();
        await expect(page.getByRole('menuitem', { name: 'one-a' })).toHaveCount(0);
        await page.getByRole('menuitem', { name: 'plain' }).hover();
        await expect(page.getByRole('menu')).toHaveCount(1);
        await expect(page.getByRole('menuitem', { name: 'plain' })).toBeFocused();
    });

    test('the page direction reaches menus, and submenus open to the left', async ({ page }) => {
        await open(page, 'SubMenus', '&rtl');
        await page.getByRole('button', { name: 'open' }).click();
        await expect(page.getByRole('menuitem', { name: 'One' })).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        await expect(page.getByRole('menuitem', { name: 'one-a' })).toBeFocused();
        const [outer, inner] = await page
            .locator('.hv-menu')
            .evaluateAll((menus) => menus.map((m) => m.getBoundingClientRect().left));
        expect(inner).toBeLessThan(outer!);
    });

    test('Shift extends a selection from where the arrows were', async ({ page }) => {
        await open(page, 'ListView');
        await page.getByRole('listbox').focus();
        for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Shift+ArrowDown');
        expect(await events(page)).toEqual(['i5,i6']);
    });

    test('arrows show the active item after a click', async ({ page }) => {
        await open(page, 'ListView');
        await page.getByRole('option').nth(2).click();
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('option').nth(3)).toHaveAttribute('data-active', '');
    });

    test('the jump list lands on the first row, forwards and backwards', async ({ page }) => {
        await open(page, 'LongList');
        const list = page.getByRole('region', { name: 'people' });
        let from = 'A';
        for (const group of ['F', 'B', 'A']) {
            await list.getByRole('button', { name: from, exact: true }).click();
            await page.getByRole('dialog').getByRole('button', { name: group }).click();
            const header = list.getByRole('button', { name: group, exact: true });
            await expect(header).toBeFocused();
            const gap = () =>
                list.evaluate((el, text) => {
                    const rows = [...el.querySelectorAll('.hv-long-item')];
                    const row = rows.find((r) => r.textContent === text)!;
                    const top = row.closest('section')!.querySelector('h3')!;
                    return Math.round(
                        row.getBoundingClientRect().top - top.getBoundingClientRect().bottom,
                    );
                }, `${group}0`);
            expect(await gap(), group).toBeGreaterThanOrEqual(0);
            from = group;
        }
    });

    test('a wide tile does not flip back and forth under the pointer', async ({ page }) => {
        await open(page, 'Tiles');
        const wide = (await page.getByRole('button', { name: 'tile w' }).boundingBox())!;
        await page.mouse.move(...(await middle(page.getByRole('button', { name: 'tile a' }))));
        await page.mouse.down();
        const x = wide.x + wide.width - 40;
        await page.mouse.move(x, wide.y + 60, { steps: 8 });
        for (let i = 0; i < 10; i++) {
            await page.mouse.move(x + (i % 2), wide.y + 60);
            await page.waitForTimeout(20);
        }
        await page.mouse.up();
        expect(await events(page)).toHaveLength(1);
    });

    test('letting go of a tile outside the group ends the drag', async ({ page }) => {
        await open(page, 'Tiles');
        const [x, y] = await middle(page.getByRole('button', { name: 'tile a' }));
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + 3, y + 400, { steps: 10 });
        await page.mouse.up();
        await expect(page.locator('[data-dragging]')).toHaveCount(0);
        const before = (await events(page)).length;
        const [cx, cy] = await middle(page.getByRole('button', { name: 'tile c' }));
        await page.mouse.move(cx, cy, { steps: 10 });
        expect(await events(page)).toHaveLength(before);
        // The keyboard still works: only the click of the drag itself is swallowed.
        await page.getByRole('button', { name: 'tile a' }).focus();
        await page.keyboard.press('Enter');
        expect(await events(page)).toContain('click a');
    });

    test('a tile that cannot move further does not take focus later', async ({ page }) => {
        await open(page, 'Tiles');
        await page.getByRole('button', { name: 'tile w' }).focus();
        await page.keyboard.press('Shift+ArrowLeft');
        await page.getByLabel('other').focus();
        await page.evaluate(() =>
            (window as unknown as { lab: { rerender: () => void } }).lab.rerender(),
        );
        await page.waitForTimeout(100);
        await expect(page.getByLabel('other')).toBeFocused();
    });

    test('a left-to-right carousel works inside a right-to-left page', async ({ page }) => {
        await open(page, 'FlipInRtl');
        const offset = () =>
            page.evaluate(() => {
                const left = (s: string) => document.querySelector(s)!.getBoundingClientRect().left;
                return Math.round(left('.hv-flip-slide:not([inert])') - left('.hv-flip'));
            });
        await expect.poll(offset).toBe(0);
    });
});

test.describe('phone', () => {
    test.use({ viewport: { width: 400, height: 760 }, hasTouch: true, isMobile: true });

    // Real zooming needs an iPhone. These are the two things that set it off there.
    test('taps do not zoom the page, upright or sideways', async ({ page }) => {
        for (const width of [400, 860]) {
            await page.setViewportSize({ width, height: 420 });
            await open(page, 'DialogAutoFocus');
            await page.getByRole('button', { name: 'open' }).tap();
            const field = page.getByRole('textbox', { name: 'Name' });
            await expect(field).toBeFocused();
            const size = await field.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
            expect(size, `text size at ${width}`).toBeGreaterThanOrEqual(16);
            const roots = await page
                .locator('.hv-root')
                .evaluateAll((all) => all.map((el) => getComputedStyle(el).touchAction));
            expect(new Set(roots)).toEqual(new Set(['manipulation']));
        }
    });

    test('a short list is chosen from by touch', async ({ page }) => {
        await open(page, 'Select');
        await page.getByRole('combobox').tap();
        await page.getByRole('option', { name: 'medium' }).tap();
        expect(await events(page)).toEqual(['medium']);
        await expect(page.getByRole('combobox')).toHaveText('medium');
    });

    test('a suggestion is chosen by touch', async ({ page }) => {
        await open(page, 'AutoSuggest');
        await page.getByRole('combobox').tap();
        await page.keyboard.type('p');
        await page.getByRole('option', { name: 'Prague' }).tap();
        expect(await events(page)).toEqual(['Prague']);
        await expect(page.getByRole('combobox')).toHaveValue('Prague');
    });

    test('the innermost control gets the swipe', async ({ page }) => {
        await open(page, 'NestedSwipes');
        const toggle = page.locator('.hv-toggle-track');
        await drag(page, await middle(toggle, -20), await middle(toggle, 40));
        expect(await events(page)).toEqual(['toggle true']);
        const photos = page.locator('.hv-flip');
        await drag(page, await middle(photos, 150), await middle(photos, -150));
        expect(await events(page)).toEqual(['toggle true', 'flip 1']);
        const month = page.locator('.hv-calendar-title');
        const before = await month.textContent();
        const calendar = page.locator('.hv-calendar');
        await drag(page, await middle(calendar, 120), await middle(calendar, -120));
        await expect(month).not.toHaveText(before!);
        expect(await events(page)).toHaveLength(2);
        const plain = page.getByTestId('plain');
        await drag(page, await middle(plain, 150), await middle(plain, -150));
        expect(await events(page)).toEqual(['toggle true', 'flip 1', 'tab b']);
    });

    for (const query of ['', '&rtl']) {
        test(`pivot headers scroll under a finger${query}`, async ({ page }) => {
            await open(page, 'LongPivot', query);
            const side = query ? -1 : 1;
            const headers = page.locator('.hv-tabs-window');
            const last = page.getByRole('tab', { name: 'closed' });
            await expect(last).not.toBeInViewport();
            await expect(async () => {
                await drag(
                    page,
                    await middle(headers, 120 * side),
                    await middle(headers, -120 * side),
                );
                await expect(last).toBeInViewport({ ratio: 0.5, timeout: 300 });
            }).toPass();
            expect(await events(page)).toEqual([]);

            // The chosen header comes to the start, with nothing scrolled any more.
            await last.tap();
            expect(await events(page)).toEqual(['closed']);
            await expect.poll(() => headers.evaluate((el) => el.scrollLeft)).toBe(0);
            await expect(last).toBeInViewport({ ratio: 1 });
        });
    }

    test('a swipe turns a pivot whose panels scroll', async ({ page }) => {
        await open(page, 'LongPivot');
        const panel = page.getByRole('tabpanel');
        await drag(page, await middle(panel, 0, 100), await middle(panel, 0, -100));
        await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBeGreaterThan(50);
        expect(await events(page)).toEqual([]);
        await drag(page, await middle(panel, 150), await middle(panel, -150));
        expect(await events(page)).toEqual(['mine']);
    });

    test('a tapped button does not stay highlighted', async ({ page }) => {
        await open(page, 'AppBar');
        const dots = page.getByRole('button', { name: 'More commands' });
        await dots.tap();
        await dots.tap();
        await expect(dots).toHaveAttribute('aria-expanded', 'false');
        await expect(dots).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    });

    test('a swipe in a dialog does not turn the tabs behind it', async ({ page }) => {
        await open(page, 'SwipeInDialog');
        const body = page.getByText('body');
        await page.mouse.move(...(await middle(body, 120)));
        await page.mouse.down();
        await page.mouse.move(...(await middle(body, -120)), { steps: 8 });
        await page.mouse.up();
        expect(await events(page)).toEqual([]);
    });

    test('pinching switches the zoom level', async ({ page }) => {
        await open(page, 'Zoom');
        const client = await page.context().newCDPSession(page);
        const pinch = async (from: number, to: number) => {
            const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', half?: number) =>
                client.send('Input.dispatchTouchEvent', {
                    type,
                    touchPoints:
                        half === undefined
                            ? []
                            : [
                                  { x: 200 - half, y: 200, id: 0 },
                                  { x: 200 + half, y: 200, id: 1 },
                              ],
                });
            await send('touchStart', from);
            for (let i = 1; i <= 12; i++) {
                await send('touchMove', from + ((to - from) * i) / 12);
                await page.waitForTimeout(16);
            }
            await send('touchEnd');
        };
        await pinch(140, 30);
        expect(await events(page)).toEqual(['out']);
        await pinch(30, 140);
        expect(await events(page)).toEqual(['out', 'in']);
    });

    test('a tooltip shown by holding goes away again', async ({ page }) => {
        await open(page, 'Tooltip');
        const button = page.getByRole('button', { name: 'hold' });
        const at = await middle(button);
        const shown = expect(page.getByRole('tooltip')).toBeVisible();
        await drag(page, at, at, 800);
        await shown;
        await expect(page.getByRole('tooltip')).toHaveCount(0);
    });

    test('focus returns to the dots when a raised app bar closes', async ({ page }) => {
        await open(page, 'AppBar');
        const more = page.getByRole('button', { name: 'More commands' });
        const second = page.getByRole('button', { name: 'Second' });
        await more.click();
        await second.focus();
        await page.keyboard.press('Escape');
        await expect(more).toBeFocused();
        await more.click();
        await second.focus();
        await page.keyboard.press('Enter');
        expect(await events(page)).toEqual(['second']);
        await expect(more).toBeFocused();
    });
});
