import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState, type ReactElement } from 'react';
import { vi } from 'vitest';
import {
    LiveTile,
    MailIcon,
    MosaicTile,
    Tile,
    TileChart,
    TileFigure,
    TileGrid,
    TileGroup,
    TileText,
    ThemeProvider,
} from '../index.js';
import { itBehavesLikeAComponent, renderHv, setViewport } from '../test/harness.js';

const group = (
    <TileGrid>
        <TileGroup title="Play" onReorder={() => {}}>
            <Tile key="a" title="Mail" href="#" icon={<MailIcon />} />
            <Tile key="b" title="Music" size="wide" onClick={() => {}} />
        </TileGroup>
    </TileGrid>
);
itBehavesLikeAComponent(
    'Tile',
    <Tile title="Mail" icon={<MailIcon />} count={2} countLabel="2 new" href="#" />,
);
itBehavesLikeAComponent('LiveTile', <LiveTile title="News" href="#" faces={['One', 'Two']} />);
itBehavesLikeAComponent('MosaicTile', <MosaicTile title="People" href="#" pictures={['a.png']} />);
itBehavesLikeAComponent('TileFigure', <TileFigure value={3} label="unread" />);
itBehavesLikeAComponent('TileText', <TileText title="Marla" lines={['Website updates']} />);
itBehavesLikeAComponent('TileChart', <TileChart label="Last days" values={[1, 0, 4]} />);
itBehavesLikeAComponent('TileGrid', group);

it('a tile is a link, a button or plain content, and picks readable text', () => {
    renderHv(
        <>
            <Tile title="Link" href="#" count={120} countLabel="120 new" />
            <Tile title="Button" size="small" onClick={() => {}} color="yellow" />
            <Tile title="Plain" />
        </>,
    );
    expect(screen.getByRole('link')).toHaveAccessibleName('120 new Link');
    expect(screen.getByText('99+')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Button' });
    expect(button.style.getPropertyValue('--hv-tile-foreground')).toBe('#000000');
    expect(screen.getByText('Plain').closest('a,button')).toBeNull();
});

describe('LiveTile', () => {
    const showing = () => document.querySelector('.hv-tile-face[aria-hidden=false]')!.textContent;
    beforeEach(() => {
        vi.useFakeTimers();
        vi.spyOn(Math, 'random').mockReturnValue(0);
    });
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });
    const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

    it('turns, and rests while focused, hovered or in a hidden tab', () => {
        renderHv(<LiveTile title="News" href="#" faces={['One', 'Two']} interval={1000} />);
        expect(showing()).toBe('One');
        wait(1001);
        expect(showing()).toBe('Two');
        const tile = screen.getByRole('link');
        act(() => tile.focus());
        wait(5000);
        expect(showing()).toBe('Two');
        act(() => tile.blur());
        fireEvent.pointerEnter(tile);
        wait(5000);
        expect(showing()).toBe('Two');
        fireEvent.pointerLeave(tile);
        const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
        fireEvent(document, new Event('visibilitychange'));
        wait(5000);
        expect(showing()).toBe('Two');
        hidden.mockReturnValue(false);
        fireEvent(document, new Event('visibilitychange'));
        wait(1001);
        expect(showing()).toBe('One');
    });

    it('stays still under reduced motion', () => {
        setViewport({ reduced: true });
        renderHv(<LiveTile title="News" faces={['One', 'Two']} interval={1000} />);
        wait(5000);
        expect(showing()).toBe('One');
    });
});

it('tiles move by keyboard, keep focus and announce the move', async () => {
    const user = userEvent.setup();
    const Start = () => {
        const [keys, setKeys] = useState(['Mail', 'Music', 'Maps']);
        return (
            <TileGrid>
                <TileGroup onReorder={setKeys}>
                    {keys.map((key) => (
                        <Tile key={key} title={key} href="#" />
                    ))}
                </TileGroup>
            </TileGrid>
        );
    };
    renderHv(<Start />);
    await user.tab();
    await user.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expect(screen.getAllByRole('link').map((l) => l.textContent)).toEqual([
        'Music',
        'Mail',
        'Maps',
    ]);
    expect(screen.getByRole('link', { name: 'Mail' })).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Mail moved to position 2 of 3');
});

it('LiveTile rests until both the pointer and focus have left', () => {
    vi.useFakeTimers();
    renderHv(<LiveTile title="News" href="#" interval={1000} faces={['One', 'Two']} />);
    const tile = screen.getByRole('link');
    const shown = () => document.querySelector('[data-state=current]')!.textContent;
    fireEvent.focus(tile);
    fireEvent.pointerEnter(tile);
    fireEvent.pointerLeave(tile);
    act(() => void vi.advanceTimersByTime(5000));
    expect(shown()).toBe('One');
    fireEvent.blur(tile);
    act(() => void vi.advanceTimersByTime(1600));
    expect(shown()).toBe('Two');
    vi.useRealTimers();
});

it('TileGroup keeps the refs and descriptions of its tiles', () => {
    const ref = createRef<HTMLElement>();
    renderHv(
        <TileGroup onReorder={() => {}}>
            <Tile key="a" ref={ref} title="Mail" href="#" aria-describedby="mine" />
        </TileGroup>,
    );
    expect(ref.current).toBe(screen.getByRole('link'));
    expect(ref.current!.getAttribute('aria-describedby')).toMatch(/^mine .+-hint$/);
});

describe('news', () => {
    const animate = vi.fn(() => ({ finished: Promise.resolve() }));
    beforeEach(() => {
        animate.mockClear();
        Element.prototype.animate = animate as unknown as Element['animate'];
    });
    afterEach(() => {
        delete (Element.prototype as Partial<Element>).animate;
        vi.useRealTimers();
        vi.restoreAllMocks();
    });
    /** Draws something, and returns a way to draw it again in the same theme. */
    const draw = (ui: ReactElement) => {
        const view = renderHv(ui);
        return (next: ReactElement) => view.rerender(<ThemeProvider>{next}</ThemeProvider>);
    };
    const showing = () => document.querySelector('.hv-tile-face[aria-hidden=false]')!.textContent;
    const mail = (count: number, subject = 'Keys') => (
        <LiveTile
            title="Mail"
            href="#"
            faces={[
                <TileFigure key="a" value={count} label="new" />,
                <TileText key="b" title={subject} />,
            ]}
        />
    );

    it('a live tile turns over when the face on show changes, and only then', () => {
        const rerender = draw(mail(1));
        rerender(mail(1));
        expect(animate).not.toHaveBeenCalled();
        rerender(mail(2));
        expect(animate).toHaveBeenCalledTimes(1);
        expect(showing()).toBe('2 new');
    });

    it('a live tile turns to the face that changed, unless it rests', () => {
        const rerender = draw(mail(1));
        rerender(mail(1, 'Lunch'));
        expect(showing()).toBe('Lunch');
        fireEvent.pointerEnter(screen.getByRole('link'));
        rerender(mail(2, 'Lunch'));
        expect(showing()).toBe('Lunch');
    });

    it('nothing turns under reduced motion', () => {
        setViewport({ reduced: true });
        const rerender = draw(mail(1));
        rerender(mail(1, 'Lunch'));
        expect(showing()).toBe('1 new');
        rerender(mail(2, 'Lunch'));
        expect(animate).not.toHaveBeenCalled();
    });

    it("a plain tile's number turns over when it changes", () => {
        const rerender = draw(<Tile title="Mail" count={1} />);
        expect(animate).not.toHaveBeenCalled();
        rerender(<Tile title="Mail" count={2} />);
        expect(animate).toHaveBeenCalledTimes(1);
    });

    describe('a mosaic', () => {
        const pictures = ['a', 'b', 'c'];
        /** Pictures that the pretend network delivers. */
        let arriving: string[];
        beforeEach(() => {
            vi.useFakeTimers();
            arriving = [...pictures];
            HTMLImageElement.prototype.decode = function () {
                const name = this.getAttribute('src')!;
                return arriving.includes(name) ? Promise.resolve() : Promise.reject(new Error());
            };
        });
        afterEach(() => {
            delete (HTMLImageElement.prototype as Partial<HTMLImageElement>).decode;
        });
        const squares = () =>
            [...document.querySelectorAll<HTMLElement>('.hv-tile-square')].map(
                (square) => square.style.backgroundImage,
            );
        const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
        const mosaic = <MosaicTile title="People" href="#" pictures={pictures} interval={1000} />;

        it('turns one square at a time, over its old picture, and rests while hovered', async () => {
            vi.spyOn(Math, 'random').mockReturnValue(0);
            renderHv(mosaic);
            await wait(0);
            const before = squares();
            expect(before).toHaveLength(9);
            expect(before[0]).toContain('a');
            await wait(501);
            const after = squares();
            expect(after.filter((picture, i) => picture !== before[i])).toHaveLength(1);
            expect(animate).toHaveBeenCalledTimes(1);
            const below = document.querySelector<HTMLElement>('.hv-tile-mosaic > span')!;
            expect(below.style.backgroundImage).toBe(before[0]);
            fireEvent.pointerEnter(screen.getByRole('link'));
            await wait(9000);
            expect(squares()).toEqual(after);
        });

        it('only shows pictures that have loaded', async () => {
            arriving = ['b'];
            renderHv(mosaic);
            expect(squares().join('')).toBe('');
            for (let turn = 0; turn < 30; turn++) await wait(1500);
            expect(animate).toHaveBeenCalled();
            expect(squares().join('')).toContain('b');
            expect(squares().join('')).not.toMatch(/[ac]["')]/);
        });
    });
});
