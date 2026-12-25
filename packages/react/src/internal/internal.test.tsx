import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { vi } from 'vitest';
import { animate, Transition } from '../motion/index.js';
import { play } from '../motion/animations.js';
import { renderHv, setViewport } from '../test/harness.js';
import { ThemeProvider } from '../theme/index.js';
import { useDismiss, useFocusTrap, useModalIsolation } from './overlay.js';
import { Portal } from './Portal.js';
import { computePosition } from './position.js';
import { useRovingFocus } from './roving.js';
import { useSwipe } from './swipe.js';

function Layer({
    name,
    children,
    modal = false,
}: {
    name: string;
    children?: React.ReactNode;
    modal?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    useDismiss({ open, onDismiss: () => setOpen(false), refs: [ref], light: !modal });
    useFocusTrap(ref, open);
    useModalIsolation(ref, open && modal);
    return (
        <>
            <button onClick={() => setOpen(true)}>open {name}</button>
            {open && (
                <Portal>
                    <div ref={ref} data-testid={name}>
                        <button>first {name}</button>
                        {children}
                        <button>last {name}</button>
                    </div>
                </Portal>
            )}
        </>
    );
}

describe('overlay stack', () => {
    it('Escape closes only the topmost layer and focus returns to its opener', async () => {
        const user = userEvent.setup();
        renderHv(
            <Layer name="a" modal>
                <Layer name="b" />
            </Layer>,
        );
        await user.click(screen.getByText('open a'));
        await user.click(screen.getByText('open b'));
        expect(screen.getByText('first b')).toHaveFocus();
        await user.keyboard('{Escape}');
        expect(screen.queryByTestId('b')).toBeNull();
        expect(screen.getByTestId('a')).toBeInTheDocument();
        expect(screen.getByText('open b')).toHaveFocus();
        await user.keyboard('{Escape}');
        expect(screen.getByText('open a')).toHaveFocus();
    });
    it('a press outside stops at a modal layer', async () => {
        const user = userEvent.setup();
        renderHv(
            <Layer name="a" modal>
                <Layer name="b" />
            </Layer>,
        );
        await user.click(screen.getByText('open a'));
        await user.click(screen.getByText('open b'));
        fireEvent.pointerDown(document.body);
        expect(screen.queryByTestId('b')).toBeNull();
        expect(screen.getByTestId('a')).toBeInTheDocument();
    });
    it('wraps Tab both ways and isolates the page', async () => {
        const user = userEvent.setup();
        const { container } = renderHv(<Layer name="a" modal />);
        await user.click(screen.getByText('open a'));
        expect(container).toHaveAttribute('inert');
        expect(document.body.style.overflow).toBe('hidden');
        await user.tab({ shift: true });
        expect(screen.getByText('last a')).toHaveFocus();
        await user.tab();
        expect(screen.getByText('first a')).toHaveFocus();
        await user.keyboard('{Escape}');
        expect(container).not.toHaveAttribute('inert');
        expect(document.body.style.overflow).toBe('');
    });
    it('portals keep the nested theme', () => {
        renderHv(
            <ThemeProvider accent="lime" mode="light">
                <Portal>
                    <i data-testid="p" />
                </Portal>
            </ThemeProvider>,
            { accent: 'red' },
        );
        const wrapper = screen.getByTestId('p').parentElement!;
        expect(wrapper.style.getPropertyValue('--hv-accent')).toBe('#A4C400');
        expect(wrapper.dataset.mode).toBe('light');
    });
});

describe('roving focus', () => {
    const Bar = () => {
        const ref = useRef<HTMLDivElement>(null);
        const { onKeyDown, onFocus } = useRovingFocus(ref, { typeahead: true });
        return (
            <div ref={ref} onKeyDown={onKeyDown} onFocus={onFocus}>
                {['One', 'Two', 'Three'].map((t) => (
                    <button data-roving key={t}>
                        {t}
                    </button>
                ))}
            </div>
        );
    };
    it.each([
        ['ltr', 'Two'],
        ['rtl', 'Three'],
    ])('%s arrows', async (dir, expected) => {
        const user = userEvent.setup();
        renderHv(<Bar />, { dir });
        await user.tab();
        expect(screen.getByText('One')).toHaveFocus();
        await user.keyboard('{ArrowRight}');
        expect(screen.getByText(expected)).toHaveFocus();
        expect(
            screen
                .getAllByRole('button')
                .map((b) => b.tabIndex)
                .filter((t) => t === 0),
        ).toHaveLength(1);
    });
    it('typing jumps', async () => {
        const user = userEvent.setup();
        renderHv(<Bar />);
        await user.tab();
        await user.keyboard('th');
        expect(screen.getByText('Three')).toHaveFocus();
    });
});

describe('position', () => {
    const view = { width: 400, height: 300 };
    it('flips when there is more room on the other side', () => {
        expect(
            computePosition(
                { left: 10, top: 260, width: 50, height: 20 },
                { width: 80, height: 100 },
                view,
                'bottom-start',
            ),
        ).toMatchObject({ side: 'top', left: 10, top: 155 });
    });
    it('stays on screen and mirrors in RTL', () => {
        expect(
            computePosition(
                { left: 380, top: 10, width: 20, height: 20 },
                { width: 100, height: 50 },
                view,
                'bottom-start',
            ).left,
        ).toBe(295);
        expect(
            computePosition(
                { left: 200, top: 10, width: 50, height: 20 },
                { width: 100, height: 50 },
                view,
                'bottom-start',
                { rtl: true },
            ).left,
        ).toBe(150);
    });
});

describe('motion', () => {
    it('reduced motion resolves at once and unmounts at once', async () => {
        setViewport({ reduced: true });
        const spy = vi.fn();
        const el = document.createElement('div');
        el.animate = spy as never;
        await animate(el, 'enterPage');
        expect(spy).not.toHaveBeenCalled();
        const view = renderHv(
            <Transition in>
                <p>hi</p>
            </Transition>,
        );
        view.rerender(
            <ThemeProvider>
                <Transition in={false}>
                    <p>hi</p>
                </Transition>
            </ThemeProvider>,
        );
        expect(screen.queryByText('hi')).toBeNull();
    });
    it('mirrors horizontal movement in RTL', () => {
        const el = document.createElement('div');
        el.style.direction = 'rtl';
        document.body.append(el);
        const calls: Keyframe[][] = [];
        el.animate = ((f: Keyframe[]) => {
            calls.push(f);
            return {};
        }) as never;
        play(el, 'enterContent');
        play(el, 'panelInStart');
        play(el, 'showPopup');
        play(el, 'turnstileForwardIn');
        expect(calls.map((c) => c[0]!.transform).filter(Boolean)).toEqual([
            'translate(-40px,0)',
            'translate(100%,0)',
            'translate(0,50px)',
            'perspective(600px) rotateY(-80deg)',
        ]);
        el.remove();
    });
});

it('swipe reports the drag and swallows the click after it', () => {
    const end = vi.fn();
    const click = vi.fn();
    const Box = () => {
        const s = useSwipe({ axis: 'x', onEnd: end });
        return (
            <div data-testid="s" {...s}>
                <button onClick={click}>x</button>
            </div>
        );
    };
    renderHv(<Box />);
    const b = screen.getByText('x');
    act(() => {
        fireEvent.pointerDown(b, { pointerId: 1, clientX: 100, clientY: 0, button: 0 });
        fireEvent.pointerMove(b, { pointerId: 1, clientX: 40, clientY: 2 });
        fireEvent.pointerUp(b, { pointerId: 1, clientX: 40, clientY: 2 });
        fireEvent.click(b);
    });
    expect(end.mock.calls[0]![0]).toBe(-60);
    expect(click).not.toHaveBeenCalled();
    fireEvent.click(b);
    expect(click).toHaveBeenCalledOnce();
});
