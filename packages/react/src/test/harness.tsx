import { act, render } from '@testing-library/react';
import axe from 'axe-core';
import { cloneElement, createRef, type ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { ThemeProvider } from '../theme/index.js';

const state = { width: 1024, light: false, reduced: false };
const lists = new Set<{ query: string; last: boolean; listeners: Set<() => void> }>();
const matches = (query: string) => {
    const max = /max-width:\s*([\d.]+)px/.exec(query);
    if (max) return state.width <= Number(max[1]);
    if (query.includes('prefers-color-scheme: light')) return state.light;
    if (query.includes('prefers-reduced-motion')) return state.reduced;
    return false;
};

/** Changes the fake viewport and media preferences. */
export function setViewport(next: Partial<typeof state>) {
    Object.assign(state, next);
    window.matchMedia = ((query: string) => {
        const entry = { query, last: matches(query), listeners: new Set<() => void>() };
        lists.add(entry);
        return {
            media: query,
            get matches() {
                return matches(query);
            },
            addEventListener: (_: string, fn: () => void) => entry.listeners.add(fn),
            removeEventListener: (_: string, fn: () => void) => entry.listeners.delete(fn),
        };
    }) as unknown as typeof window.matchMedia;
    act(() => {
        for (const l of lists) for (const fn of [...l.listeners]) fn();
    });
}

export async function expectNoAxeViolations(node: Element) {
    const result = await axe.run(node, {
        rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    });
    expect(
        result.violations.map(
            (v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`,
        ),
    ).toEqual([]);
}

export const renderHv = (ui: ReactElement, props: Record<string, unknown> = {}) =>
    render(<ThemeProvider {...props}>{ui}</ThemeProvider>);

interface Options {
    /** Component takes a ref to its root. */ ref?: boolean;
    className?: boolean;
    base?: () => Element;
}

/** Checks every component has to pass, in both forms and both modes. */
export function itBehavesLikeAComponent(
    name: string,
    element: ReactElement,
    { ref = true, className = true, base }: Options = {},
) {
    describe(`${name} basics`, () => {
        for (const platform of ['desktop', 'phone'] as const) {
            it(`${platform}: no accessibility violations`, async () => {
                for (const mode of ['dark', 'light'] as const) {
                    const view = renderHv(element, { platform, mode });
                    await expectNoAxeViolations(base?.() ?? view.baseElement);
                    view.unmount();
                }
            });
            it(`${platform}: renders on the server`, () => {
                expect(() =>
                    renderToString(<ThemeProvider platform={platform}>{element}</ThemeProvider>),
                ).not.toThrow();
            });
        }
        if (className)
            it('forwards className', () => {
                renderHv(cloneElement(element, { className: 'custom' } as object));
                expect(document.querySelector('.custom')).not.toBeNull();
            });
        if (ref)
            it('forwards ref', () => {
                const r = createRef<HTMLElement>();
                renderHv(cloneElement(element, { ref: r } as object));
                expect(r.current).toBeInstanceOf(Element);
            });
    });
}
