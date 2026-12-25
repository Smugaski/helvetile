import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { vi } from 'vitest';
import { LiveTile, MailIcon, Tile, TileGrid, TileGroup } from '../index.js';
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
