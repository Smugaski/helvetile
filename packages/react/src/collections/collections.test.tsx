import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import {
    FlipView,
    List,
    ListItem,
    ListView,
    LongListSelector,
    SemanticZoom,
    ThemeProvider,
} from '../index.js';
import { itBehavesLikeAComponent, renderHv } from '../test/harness.js';

const names = ['Ann', 'Bo', 'Cy', 'Di', 'Ed'];
const listProps = {
    items: names,
    label: 'People',
    getId: (n: string) => n,
    renderItem: (n: string) => n,
};
itBehavesLikeAComponent(
    'List',
    <List>
        <ListItem title="Marla Harvey" description="Website updates" href="#" end="8:30" />
        <ListItem title="Ed Bradley" onClick={() => {}} />
    </List>,
);
itBehavesLikeAComponent('ListView', <ListView {...listProps} selectionMode="multiple" />);
itBehavesLikeAComponent('ListView static', <ListView {...listProps} />);
itBehavesLikeAComponent(
    'LongListSelector',
    <LongListSelector
        label="People"
        items={names}
        getLabel={(n: string) => n}
        onItemClick={() => {}}
    />,
);
itBehavesLikeAComponent('SemanticZoom', <SemanticZoom zoomedIn="detail" zoomedOut="overview" />);
itBehavesLikeAComponent(
    'FlipView',
    <FlipView label="Photos">
        <p>one</p>
        <p>two</p>
    </FlipView>,
);

describe('ListView', () => {
    const selected = () =>
        screen.getAllByRole('option', { selected: true }).map((o) => o.textContent);

    it('selects one, a range, and single items with Ctrl', () => {
        renderHv(<ListView {...listProps} selectionMode="multiple" />);
        fireEvent.click(screen.getByText('Bo'));
        fireEvent.click(screen.getByText('Di'), { shiftKey: true });
        expect(selected()).toEqual(['Bo', 'Cy', 'Di']);
        fireEvent.click(screen.getByText('Cy'), { ctrlKey: true });
        expect(selected()).toEqual(['Bo', 'Di']);
        fireEvent.click(screen.getByText('Ann'));
        expect(selected()).toEqual(['Ann']);
    });

    it('works from the keyboard', async () => {
        const user = userEvent.setup();
        const invoke = vi.fn();
        renderHv(<ListView {...listProps} selectionMode="multiple" onItemInvoke={invoke} />);
        await user.tab();
        await user.keyboard('{ArrowDown} {Shift>}{ArrowDown}{/Shift}');
        expect(selected()).toEqual(['Bo', 'Cy']);
        await user.keyboard('{End}{Enter}');
        expect(invoke).toHaveBeenCalledWith('Ed', 4);
        await user.keyboard('{Control>}a{/Control}');
        expect(selected()).toHaveLength(5);
    });

    it('draws only part of a long list, and reaches its end', async () => {
        const user = userEvent.setup();
        const items = Array.from({ length: 10_000 }, (_, i) => `Item ${i}`);
        renderHv(<ListView {...listProps} items={items} itemHeight={40} selectionMode="single" />);
        expect(screen.getAllByRole('option').length).toBeLessThan(100);
        await user.tab();
        await user.keyboard('{End} ');
        expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Item 9999');
        const list = screen.getByRole('listbox');
        expect(document.getElementById(list.getAttribute('aria-activedescendant')!)).not.toBeNull();
    });
});

it('LongListSelector jumps to a group, and empty groups are off', async () => {
    const user = userEvent.setup();
    renderHv(
        <LongListSelector
            label="People"
            items={['Ann', 'Émile', '4chan', 'Bo']}
            getLabel={(n) => n}
        />,
    );
    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual(['#', 'A', 'B', 'E']);
    await user.click(screen.getByRole('button', { name: 'A' }));
    const tile = (name: string) =>
        [...document.querySelectorAll<HTMLButtonElement>('.hv-jump-tile')].find(
            (t) => t.textContent === name,
        )!;
    expect(tile('Z')).toBeDisabled();
    await user.click(tile('E'));
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(screen.getByRole('button', { name: 'E' })).toHaveFocus());
});

it('SemanticZoom switches by button, wheel and pinch', async () => {
    const user = userEvent.setup();
    renderHv(
        <SemanticZoom
            data-testid="z"
            zoomedIn="detail"
            zoomedOut={(zoomIn) => <button onClick={zoomIn}>group</button>}
        />,
    );
    const zoom = screen.getByTestId('z');
    await user.click(screen.getByRole('button', { name: 'Zoom out' }));
    await user.click(screen.getByText('group'));
    expect(screen.getByText('detail')).toBeInTheDocument();
    fireEvent.wheel(zoom, { deltaY: 10, ctrlKey: true });
    expect(screen.getByText('group')).toBeInTheDocument();
    const finger = (type: 'pointerDown' | 'pointerMove', pointerId: number, clientX: number) =>
        fireEvent[type](zoom, { pointerId, pointerType: 'touch', clientX, clientY: 0 });
    act(() => {
        finger('pointerDown', 1, 0);
        finger('pointerDown', 2, 100);
        finger('pointerMove', 2, 200);
    });
    expect(screen.getByText('detail')).toBeInTheDocument();
});

it('FlipView moves, announces its position and hides the other slides', async () => {
    const user = userEvent.setup();
    renderHv(
        <FlipView label="Photos">
            <p>one</p>
            <p>two</p>
        </FlipView>,
    );
    expect(screen.getByText('two').parentElement).toHaveAttribute('inert');
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('status')).toHaveTextContent('2 of 2');
    expect(screen.getByText('two').parentElement).not.toHaveAttribute('inert');
});

it('FlipView shows the last item when the one on show is removed', () => {
    const view = (count: number) => (
        <ThemeProvider>
            <FlipView label="Photos" defaultIndex={4}>
                {Array.from({ length: count }, (_, i) => (
                    <div key={i}>slide {i}</div>
                ))}
            </FlipView>
        </ThemeProvider>
    );
    const { rerender, container } = render(view(5));
    rerender(view(2));
    expect(screen.getByRole('status')).toHaveTextContent('2 of 2');
    expect(container.querySelectorAll('.hv-flip-slide:not([inert])')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled();
});

it('a forced form reaches the items of a List', () => {
    renderHv(
        <List platform="phone">
            <ListItem title="Row" onClick={() => {}} />
        </List>,
    );
    expect(screen.getByRole('button')).toHaveAttribute('data-platform', 'phone');
});
