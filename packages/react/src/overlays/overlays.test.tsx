import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import {
    Button,
    CharmsBar,
    ContextMenu,
    Dialog,
    Flyout,
    HomeIcon,
    Menu,
    MenuDivider,
    MenuGroup,
    MenuItem,
    MessageProvider,
    SettingsFlyout,
    SubMenu,
    Tooltip,
    useMessage,
} from '../index.js';
import { itBehavesLikeAComponent, renderHv } from '../test/harness.js';

const items = (
    <>
        <MenuGroup label="File">
            <MenuItem>Open</MenuItem>
            <MenuItem checked>Autosave</MenuItem>
        </MenuGroup>
        <MenuDivider />
        <SubMenu label="Export">
            <MenuItem>PDF</MenuItem>
        </SubMenu>
        <MenuItem disabled>Close</MenuItem>
    </>
);
const plain = { ref: false, className: false };

itBehavesLikeAComponent(
    'Dialog',
    <Dialog open title="Delete?" actions={<Button>OK</Button>}>
        Gone forever.
    </Dialog>,
);
itBehavesLikeAComponent('SettingsFlyout', <SettingsFlyout open title="Options" />);
itBehavesLikeAComponent(
    'CharmsBar',
    <CharmsBar
        open
        onOpenChange={() => {}}
        onSelect={() => {}}
        items={[{ id: 'home', label: 'Start', icon: <HomeIcon /> }]}
    />,
);
itBehavesLikeAComponent(
    'Menu',
    <Menu defaultOpen trigger={<Button>File</Button>}>
        {items}
    </Menu>,
    { ref: false },
);
itBehavesLikeAComponent(
    'ContextMenu',
    <ContextMenu label="Photo" menu={items}>
        photo
    </ContextMenu>,
);
itBehavesLikeAComponent(
    'Flyout',
    <Flyout defaultOpen label="Options" trigger={<Button>Open</Button>}>
        <Button>Do it</Button>
    </Flyout>,
    { ref: false },
);
itBehavesLikeAComponent(
    'Tooltip',
    <Tooltip content="Saves the file">
        <Button>Save</Button>
    </Tooltip>,
    plain,
);

describe('Dialog', () => {
    it('is a labelled modal that isolates the page, and Escape closes it', async () => {
        const user = userEvent.setup();
        const change = vi.fn();
        const { container } = renderHv(
            <Dialog defaultOpen onOpenChange={change} title="Delete?">
                Gone forever.
            </Dialog>,
        );
        const dialog = screen.getByRole('dialog', { name: 'Delete?' });
        expect(dialog).toHaveAttribute('aria-modal', 'true');
        expect(dialog).toHaveAccessibleDescription('Gone forever.');
        expect(container).toHaveAttribute('inert');
        await user.keyboard('{Escape}');
        expect(change).toHaveBeenCalledWith(false);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(container).not.toHaveAttribute('inert');
        expect(document.body.style.overflow).toBe('');
    });

    it('persistent ignores Escape', async () => {
        const user = userEvent.setup();
        renderHv(<Dialog defaultOpen persistent title="Choose" actions={<Button>A</Button>} />);
        await user.keyboard('{Escape}');
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
});

describe('Menu', () => {
    it('keyboard: opens, moves, jumps by letter, uses submenus and returns focus', async () => {
        const user = userEvent.setup();
        renderHv(<Menu trigger={<Button>File</Button>}>{items}</Menu>);
        await user.tab();
        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('menuitem', { name: 'Open' })).toHaveFocus();
        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('menuitemcheckbox', { name: 'Autosave' })).toHaveFocus();
        await user.keyboard('e');
        expect(screen.getByRole('menuitem', { name: 'Export' })).toHaveFocus();
        await user.keyboard('{ArrowRight}');
        expect(screen.getByRole('menuitem', { name: 'PDF' })).toHaveFocus();
        await user.keyboard('{ArrowLeft}');
        expect(screen.queryByRole('menuitem', { name: 'PDF' })).toBeNull();
        expect(screen.getByRole('menuitem', { name: 'Export' })).toHaveFocus();
        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('menuitem', { name: 'Open' })).toHaveFocus();
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('menu')).toBeNull();
        expect(screen.getByRole('button')).toHaveFocus();
    });

    it('choosing in a submenu closes every level', async () => {
        const user = userEvent.setup();
        renderHv(<Menu trigger={<Button>File</Button>}>{items}</Menu>);
        await user.click(screen.getByRole('button'));
        await user.click(screen.getByRole('menuitem', { name: 'Export' }));
        await user.click(screen.getByRole('menuitem', { name: 'PDF' }));
        expect(screen.queryByRole('menu')).toBeNull();
    });

    it('phone: submenus expand in place', async () => {
        const user = userEvent.setup();
        renderHv(<Menu trigger={<Button>File</Button>}>{items}</Menu>, { platform: 'phone' });
        await user.click(screen.getByRole('button'));
        await user.click(screen.getByRole('menuitem', { name: 'Export' }));
        expect(screen.getAllByRole('menu')).toHaveLength(1);
        expect(screen.getByRole('menuitem', { name: 'PDF' })).toBeInTheDocument();
    });

    it('ContextMenu opens by right click and by press and hold', () => {
        vi.useFakeTimers();
        renderHv(
            <ContextMenu label="Photo" menu={items}>
                <p>photo</p>
            </ContextMenu>,
        );
        fireEvent.contextMenu(screen.getByText('photo'), { clientX: 5, clientY: 5 });
        expect(screen.getByRole('menu', { name: 'Photo' })).toBeInTheDocument();
        fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
        expect(screen.queryByRole('menu')).toBeNull();
        fireEvent.pointerDown(screen.getByText('photo'), { pointerType: 'touch' });
        act(() => void vi.advanceTimersByTime(499));
        expect(screen.queryByRole('menu')).toBeNull();
        act(() => void vi.advanceTimersByTime(1));
        expect(screen.getByRole('menu')).toBeInTheDocument();
        vi.useRealTimers();
    });
});

it('Menu and Flyout give focus back to a trigger that the click itself did not focus', () => {
    // Safari does not focus a button on click, and neither does fireEvent.
    renderHv(
        <>
            <Menu trigger={<Button>menu</Button>}>
                <MenuItem>one</MenuItem>
            </Menu>
            <Flyout trigger={<Button>flyout</Button>} label="More">
                <Button>two</Button>
            </Flyout>
        </>,
    );
    for (const [name, inside] of [
        ['menu', 'menuitem'],
        ['flyout', 'dialog'],
    ] as const) {
        const trigger = screen.getByRole('button', { name });
        fireEvent.click(trigger);
        fireEvent.keyDown(screen.getByRole(inside), { key: 'Escape' });
        expect(document.activeElement).toBe(trigger);
    }
});

it('Tooltip describes its control on focus and Escape hides it', async () => {
    const user = userEvent.setup();
    const matches = Element.prototype.matches;
    Element.prototype.matches = function (selector) {
        return selector === ':focus-visible' ? true : matches.call(this, selector);
    };
    renderHv(
        <Tooltip content="Saves the file">
            <Button>Save</Button>
        </Tooltip>,
    );
    await user.tab();
    expect(screen.getByRole('button')).toHaveAccessibleDescription('Saves the file');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
    Element.prototype.matches = matches;
});

it('useMessage resolves with the chosen action, one message at a time', async () => {
    const user = userEvent.setup();
    const results: string[] = [];
    const Ask = () => {
        const show = useMessage();
        const ask = () => {
            void show({
                title: 'First',
                actions: [
                    { id: 'yes', label: 'Yes' },
                    { id: 'no', label: 'No' },
                ],
            }).then((r) => results.push(r));
            void show({ title: 'Second' }).then((r) => results.push(r));
        };
        return <Button onClick={ask}>Ask</Button>;
    };
    renderHv(
        <MessageProvider>
            <Ask />
        </MessageProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Ask' }));
    expect(screen.getAllByRole('alertdialog')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Yes' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'No' }));
    expect(screen.getByRole('alertdialog', { name: 'Second' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(results).toEqual(['no', 'cancel']));
    expect(screen.queryByRole('alertdialog')).toBeNull();
});
