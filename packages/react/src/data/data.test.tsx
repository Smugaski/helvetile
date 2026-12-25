import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import {
    Avatar,
    Button,
    Card,
    Table,
    Tag,
    Timeline,
    TreeView,
    type TableColumn,
    type TreeNode,
} from '../index.js';
import { itBehavesLikeAComponent, renderHv } from '../test/harness.js';

interface Song {
    name: string;
    plays: number | null;
}
const songs: Song[] = [
    { name: 'Track 10', plays: 3 },
    { name: 'Track 2', plays: null },
    { name: 'Track 1', plays: 20 },
];
const columns: TableColumn<Song>[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'plays', header: 'Plays', sortable: true, align: 'end' },
];
const table = { columns, rows: songs, getId: (s: Song) => s.name, caption: 'Songs' };
const nodes: TreeNode[] = [
    {
        id: 'music',
        label: 'Music',
        children: [
            { id: 'rock', label: 'Rock' },
            { id: 'pop', label: 'Pop' },
        ],
    },
    { id: 'off', label: 'Offline', disabled: true },
    { id: 'videos', label: 'Videos' },
];

itBehavesLikeAComponent('Table', <Table {...table} selectable pageSize={2} />);
itBehavesLikeAComponent('Table without rows', <Table {...table} rows={[]} />);
itBehavesLikeAComponent(
    'TreeView',
    <TreeView nodes={nodes} label="Library" defaultExpanded={['music']} />,
);
itBehavesLikeAComponent(
    'Card',
    <Card title="Seattle" subtitle="Rain" actions={<Button>Open</Button>}>
        Eight degrees
    </Card>,
);
itBehavesLikeAComponent('Card link', <Card title="Seattle" href="#" />);
itBehavesLikeAComponent('Avatar', <Avatar name="Marla Harvey" />);
itBehavesLikeAComponent('Tag', <Tag onRemove={() => {}}>Rock</Tag>);
itBehavesLikeAComponent(
    'Timeline',
    <Timeline
        items={[
            { title: 'Ordered', time: '9:00' },
            { title: 'Sent', current: true },
        ]}
    />,
);

describe('Table', () => {
    const names = () => screen.getAllByRole('rowheader').map((c) => c.textContent);

    it('sorts up, down and back, with numbers in order and blanks last', async () => {
        const user = userEvent.setup();
        renderHv(<Table {...table} />);
        const header = (name: string) => screen.getByRole('columnheader', { name });
        await user.click(screen.getByRole('button', { name: 'Name' }));
        expect(names()).toEqual(['Track 1', 'Track 2', 'Track 10']);
        expect(header('Name')).toHaveAttribute('aria-sort', 'ascending');
        await user.click(screen.getByRole('button', { name: 'Name' }));
        expect(names()).toEqual(['Track 10', 'Track 2', 'Track 1']);
        await user.click(screen.getByRole('button', { name: 'Name' }));
        expect(header('Name')).toHaveAttribute('aria-sort', 'none');
        await user.click(screen.getByRole('button', { name: 'Plays' }));
        expect(names().at(-1)).toBe('Track 2');
        await user.click(screen.getByRole('button', { name: 'Plays' }));
        expect(names()).toEqual(['Track 1', 'Track 10', 'Track 2']);
    });

    it('selects rows on every page, and shows a mixed state', async () => {
        const user = userEvent.setup();
        const change = vi.fn();
        renderHv(<Table {...table} selectable pageSize={2} onSelectedChange={change} />);
        const all = screen.getByRole('checkbox', { name: 'Select all rows' });
        await user.click(screen.getByRole('checkbox', { name: 'Select Track 2' }));
        expect(change).toHaveBeenLastCalledWith(['Track 2']);
        expect((all as HTMLInputElement).indeterminate).toBe(true);
        await user.click(all);
        expect(change).toHaveBeenLastCalledWith(['Track 10', 'Track 2', 'Track 1']);
        await user.click(screen.getByRole('button', { name: 'Next page' }));
        expect(names()).toEqual(['Track 1']);
    });

    it('on phones shows headings beside values and sorts with a picker', async () => {
        const user = userEvent.setup();
        renderHv(<Table {...table} platform="phone" />);
        const row = screen.getAllByRole('row')[1]!;
        expect(within(row).getByText('Plays')).toBeVisible();
        await user.click(screen.getByRole('combobox', { name: /Sort by/ }));
        await user.click(screen.getByRole('option', { name: 'Plays ↓' }));
        expect(names()).toEqual(['Track 1', 'Track 10', 'Track 2']);
    });
});

it('TreeView opens, moves and selects from the keyboard', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    renderHv(<TreeView nodes={nodes} label="Library" onSelectedChange={change} />);
    const item = (name: string) => screen.getByRole('treeitem', { name });
    await user.tab();
    expect(item('Music')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(item('Music')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowRight}');
    expect(item('Rock')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(change).toHaveBeenCalledWith('rock');
    await user.keyboard('{ArrowLeft}');
    expect(item('Music')).toHaveFocus();
    await user.keyboard('v');
    expect(item('Videos')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(item('Pop')).toHaveFocus();
    fireEvent.click(screen.getByText('Offline'));
    expect(change).toHaveBeenCalledTimes(1);
});

it('Avatar falls back from picture to initials to icon', () => {
    const { container } = renderHv(
        <>
            <Avatar name="Marla de la Harvey" src="x.png" />
            <Avatar />
        </>,
    );
    fireEvent.error(container.querySelector('img')!);
    expect(screen.getByRole('img', { name: 'Marla de la Harvey' })).toHaveTextContent('MH');
    expect(container.querySelector('.hv-avatar svg')).not.toBeNull();
});

it('Tag names what it removes', async () => {
    const remove = vi.fn();
    renderHv(<Tag onRemove={remove}>Rock</Tag>);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Rock' }));
    expect(remove).toHaveBeenCalledOnce();
});

it('TreeView steps over a disabled first child', async () => {
    const nodes = [
        {
            id: 'p',
            label: 'Parent',
            children: [
                { id: 'd', label: 'Locked', disabled: true },
                { id: 'e', label: 'Open' },
            ],
        },
    ];
    renderHv(<TreeView label="Files" defaultExpanded={['p']} nodes={nodes} />);
    act(() => screen.getByRole('treeitem', { name: 'Parent' }).focus());
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('treeitem', { name: 'Open' })).toHaveFocus();
});
