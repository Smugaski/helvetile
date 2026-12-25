import { act, render, screen } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { vi } from 'vitest';
import { setViewport } from '../test/harness.js';
import {
    accents,
    contrastRatio,
    createTheme,
    defaultTheme,
    getThemeScript,
    pickForeground,
    readableAccent,
    resolveAccent,
    ThemeProvider,
    themeVars,
    usePlatform,
    useTheme,
} from './index.js';
import { useComponentProps } from './context.js';

const root = (id = 'root') => screen.getByTestId(id);
const v = (el: HTMLElement, name: string) => el.style.getPropertyValue(`--hv-${name}`);
let api: ReturnType<typeof useTheme>;
const Probe = () => {
    api = useTheme();
    return <span data-testid="platform">{usePlatform()}</span>;
};

describe('colours', () => {
    it('has the 20 Windows Phone 8 accents', () => {
        expect(Object.keys(accents)).toHaveLength(20);
        expect(accents).toMatchObject({
            lime: '#A4C400',
            cobalt: '#0050EF',
            violet: '#AA00FF',
            sienna: '#A0522D',
        });
    });
    it('resolves phone 7 names', () => expect(resolveAccent('purple')).toBe('#AA00FF'));
    it('picks readable text for accents', () => {
        expect(pickForeground('#0050EF')).toBe('#ffffff');
        expect(pickForeground('#E3C800')).toBe('#000000');
        expect(pickForeground('#1BA1E2')).toBe('#000000');
    });
    it.each(Object.keys(accents))('%s meets AA as text and as a fill, in every state', (name) => {
        for (const mode of ['dark', 'light'] as const)
            for (const platform of ['desktop', 'phone'] as const) {
                const vars = themeVars(defaultTheme, mode, name, platform);
                for (const bg of ['background', 'surface', 'chrome'] as const) {
                    expect(
                        contrastRatio(vars['--hv-accent-text']!, vars[`--hv-${bg}`]!),
                    ).toBeGreaterThanOrEqual(4.5);
                    for (const fg of ['foreground', 'subtle', 'error', 'warning', 'success'])
                        expect(
                            contrastRatio(vars[`--hv-${fg}`]!, vars[`--hv-${bg}`]!),
                            `${fg} on ${bg} (${mode})`,
                        ).toBeGreaterThanOrEqual(4.5);
                }
                for (const fill of ['accent', 'accent-hover', 'accent-press'])
                    expect(
                        contrastRatio(vars['--hv-accent-foreground']!, vars[`--hv-${fill}`]!),
                    ).toBeGreaterThanOrEqual(4.5);
            }
    });
    it('explains a bad accent', () => {
        expect(() => themeVars(defaultTheme, 'dark', 'blurple', 'desktop')).toThrow(/blurple/);
        expect(readableAccent('#6A00FF', '#000000')).not.toBe('#6A00FF');
    });
});

describe('ThemeProvider', () => {
    it('sets variables and lets useTheme change them', () => {
        render(
            <ThemeProvider data-testid="root" mode="dark" accent="purple">
                <Probe />
            </ThemeProvider>,
        );
        expect(v(root(), 'accent')).toBe('#AA00FF');
        expect(v(root(), 'background')).toBe('#1d1d1d');
        act(() => {
            api.setMode('light');
            api.setAccent('#123456');
        });
        expect(v(root(), 'background')).toBe('#ffffff');
        expect(v(root(), 'accent')).toBe('#123456');
    });
    it('follows the device in system mode', () => {
        render(<ThemeProvider data-testid="root" mode="system" />);
        expect(root().dataset.mode).toBe('dark');
        setViewport({ light: true });
        expect(root().dataset.mode).toBe('light');
    });
    it('nests: own accent, inherited mode, and setMode reaches the owner', () => {
        render(
            <ThemeProvider data-testid="root" mode="light" accent="red">
                <ThemeProvider data-testid="inner" accent="lime">
                    <Probe />
                </ThemeProvider>
            </ThemeProvider>,
        );
        expect(v(root('inner'), 'accent')).toBe('#A4C400');
        expect(root('inner').dataset.mode).toBe('light');
        act(() => api.setMode('dark'));
        expect(root().dataset.mode).toBe('dark');
    });
    it('remembers choices and ignores corrupt storage', () => {
        localStorage.setItem('t', '{nope');
        const first = render(
            <ThemeProvider data-testid="root" storageKey="t">
                <Probe />
            </ThemeProvider>,
        );
        expect(root().dataset.mode).toBe('dark');
        act(() => api.setMode('light'));
        act(() => api.setAccent('teal'));
        first.unmount();
        render(<ThemeProvider data-testid="root" storageKey="t" />);
        expect(root().dataset.mode).toBe('light');
        expect(v(root(), 'accent')).toBe('#00ABA9');
    });
    it('theme script applies the remembered theme before React runs', () => {
        localStorage.setItem(
            't',
            JSON.stringify({ mode: 'light', css: { light: '.x{}', dark: '.y{}' } }),
        );
        new Function('matchMedia', getThemeScript({ storageKey: 't' }))(window.matchMedia);
        expect(document.getElementById('hv-theme-script')!.textContent).toBe('.x{}');
        document.getElementById('hv-theme-script')!.remove();
    });
    it('the stand-in styles match the phone form too', () => {
        const script = getThemeScript({ storageKey: 'none' });
        new Function('matchMedia', script)(window.matchMedia);
        const css = document.getElementById('hv-theme-script')!;
        const [desktop, phone] = css.textContent!.split('@media');
        expect(desktop).toContain('--hv-chrome:#2b2b2b');
        expect(phone).toContain('--hv-chrome:#1f1f1f');
        expect(phone).toContain('--hv-background:#000000');
        css.remove();
    });
    it('switches at 640px, and an override wins', () => {
        setViewport({ width: 640 });
        const view = render(
            <ThemeProvider>
                <Probe />
            </ThemeProvider>,
        );
        expect(root('platform').textContent).toBe('desktop');
        setViewport({ width: 639 });
        expect(root('platform').textContent).toBe('phone');
        view.rerender(
            <ThemeProvider platform="desktop">
                <Probe />
            </ThemeProvider>,
        );
        expect(root('platform').textContent).toBe('desktop');
    });
    it('hydrates server markup on a phone without warnings, then switches', async () => {
        const ui = (
            <ThemeProvider>
                <Probe />
            </ThemeProvider>
        );
        const box = document.createElement('div');
        box.innerHTML = renderToString(ui);
        expect(box.textContent).toBe('desktop');
        setViewport({ width: 400 });
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});
        const r = await act(async () => hydrateRoot(box, ui));
        expect(box.textContent).toBe('phone');
        expect(error).not.toHaveBeenCalled();
        error.mockRestore();
        act(() => r.unmount());
    });
    it('createTheme merges deeply and supplies default props', () => {
        const theme = createTheme({
            colors: { dark: { background: '#101010' } },
            breakpoint: 800,
            components: { Button: { defaultProps: { variant: 'primary' } } },
        });
        expect(theme.colors.dark.foreground).toBe('#ffffff');
        const Show = (p: { variant?: string }) => <i>{useComponentProps('Button', p).variant}</i>;
        const { container } = render(
            <ThemeProvider theme={theme}>
                <Show />
                <Show variant="x" />
            </ThemeProvider>,
        );
        expect([...container.querySelectorAll('i')].map((i) => i.textContent)).toEqual([
            'primary',
            'x',
        ]);
        expect(defaultTheme.colors.dark.background).toBe('#1d1d1d');
    });
});

it('remembers both choices made in one go', () => {
    const view = render(
        <ThemeProvider storageKey="both">
            <Probe />
        </ThemeProvider>,
    );
    act(() => {
        api.setMode('light');
        api.setAccent('crimson');
    });
    view.unmount();
    render(
        <ThemeProvider storageKey="both">
            <Probe />
        </ThemeProvider>,
    );
    expect(api).toMatchObject({ mode: 'light', accent: 'crimson' });
});

it('leaves the text direction to the page unless it is set', () => {
    render(
        <ThemeProvider data-testid="root">
            <ThemeProvider dir="rtl" data-testid="rtl">
                <ThemeProvider data-testid="inner">
                    <Probe />
                </ThemeProvider>
            </ThemeProvider>
        </ThemeProvider>,
    );
    expect(root()).not.toHaveAttribute('dir');
    expect(root('rtl')).toHaveAttribute('dir', 'rtl');
    expect(root('inner')).not.toHaveAttribute('dir');
    expect(api.dir).toBe('rtl');
});
