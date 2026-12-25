import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import {
    Accordion,
    AddIcon,
    AppBar,
    Breadcrumbs,
    Expander,
    Hub,
    HubSection,
    NavBar,
    Pagination,
    Panorama,
    PanoramaItem,
    SplitView,
    Stepper,
    Tabs,
    ToolBar,
} from '../index.js';
import { itBehavesLikeAComponent, renderHv } from '../test/harness.js';
import { pageRange } from './Wayfinding.js';

const commands = ['Add', 'Edit', 'Share', 'Pin', 'Delete'].map((label) => ({
    id: label,
    label,
    icon: <AddIcon />,
    onClick: vi.fn(),
}));
const tabs = ['All', 'Unread', 'Urgent'].map((label) => ({
    value: label,
    label,
    content: `${label} mail`,
}));
const sections = [
    { id: 'a', title: 'A', content: 'first' },
    { id: 'b', title: 'B', content: 'second' },
];

itBehavesLikeAComponent('AppBar', <AppBar commands={commands} />);
itBehavesLikeAComponent('ToolBar', <ToolBar commands={commands} />);
itBehavesLikeAComponent(
    'NavBar',
    <NavBar brand="Mail" items={[{ id: 'x', label: 'Inbox', href: '#', current: true }]} />,
);
itBehavesLikeAComponent(
    'SplitView',
    <SplitView defaultOpen pane="links" paneLabel="Folders">
        page
    </SplitView>,
);
itBehavesLikeAComponent('Tabs', <Tabs label="Mail" items={tabs} />);
itBehavesLikeAComponent(
    'Hub',
    <Hub label="News">
        <HubSection title="Top" onTitleClick={() => {}}>
            x
        </HubSection>
    </Hub>,
);
itBehavesLikeAComponent(
    'Panorama',
    <Panorama title="Music">
        <PanoramaItem title="Recent">x</PanoramaItem>
    </Panorama>,
);
itBehavesLikeAComponent(
    'Breadcrumbs',
    <Breadcrumbs items={[{ label: 'Home', href: '#' }, { label: 'Tiles' }]} />,
);
itBehavesLikeAComponent('Pagination', <Pagination count={12} defaultPage={5} />);
itBehavesLikeAComponent(
    'Stepper',
    <Stepper active={1} steps={[{ label: 'Cart' }, { label: 'Pay' }, { label: 'Done' }]} />,
);
itBehavesLikeAComponent(
    'Expander',
    <Expander defaultOpen title="More">
        x
    </Expander>,
);
itBehavesLikeAComponent('Accordion', <Accordion items={sections} defaultValue={['a']} />);

describe('AppBar', () => {
    it('phone: a fifth command moves to the raised menu, and Escape lowers it', async () => {
        const user = userEvent.setup();
        renderHv(<AppBar commands={commands} />, { platform: 'phone' });
        expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
        await user.click(screen.getByRole('button', { name: 'More commands' }));
        await user.click(screen.getByRole('button', { name: 'Delete' }));
        expect(commands[4]!.onClick).toHaveBeenCalledOnce();
        expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
        await user.click(screen.getByRole('button', { name: 'More commands' }));
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
    });

    it('is one tab stop', async () => {
        const user = userEvent.setup();
        renderHv(<AppBar commands={commands} />);
        await user.tab();
        expect(screen.getByRole('button', { name: 'Add' })).toHaveFocus();
        await user.keyboard('{End}');
        expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus();
    });
});

it('ToolBar moves what does not fit into a menu', async () => {
    const user = userEvent.setup();
    const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
    const room = vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(260);
    renderHv(<ToolBar commands={commands} />);
    expect(screen.getAllByRole('button')).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: 'More tools' }));
    expect(screen.getAllByRole('menuitem').map((i) => i.textContent)).toEqual([
        'Share',
        'Pin',
        'Delete',
    ]);
    width.mockRestore();
    room.mockRestore();
});

describe('Tabs', () => {
    it.each(['desktop', 'phone'])('%s: arrows change the tab and its panel', async (platform) => {
        const user = userEvent.setup();
        renderHv(<Tabs label="Mail" items={tabs} />, { platform });
        await user.tab();
        await user.keyboard('{ArrowRight}');
        expect(screen.getByRole('tab', { name: 'Unread' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        expect(screen.getByRole('tab', { name: 'Unread' })).toHaveFocus();
        expect(screen.getByRole('tabpanel', { name: 'Unread' })).toHaveTextContent('Unread mail');
        expect(screen.getAllByRole('tab')).toHaveLength(3);
    });

    it('phone: swiping moves on and wraps round, mirrored in RTL', () => {
        const swipe = (to: number) => {
            const panel = screen.getByRole('tabpanel');
            act(() => {
                fireEvent.pointerDown(panel, { pointerId: 1, clientX: 200, button: 0 });
                fireEvent.pointerMove(panel, { pointerId: 1, clientX: to });
                fireEvent.pointerUp(panel, { pointerId: 1, clientX: to });
            });
        };
        const { unmount } = renderHv(<Tabs label="Mail" items={tabs} />, { platform: 'phone' });
        swipe(20);
        expect(screen.getByRole('tabpanel')).toHaveTextContent('Unread');
        swipe(380);
        swipe(380);
        expect(screen.getByRole('tabpanel')).toHaveTextContent('Urgent');
        unmount();
        renderHv(<Tabs label="Mail" items={tabs} />, { platform: 'phone', dir: 'rtl' });
        swipe(380);
        expect(screen.getByRole('tabpanel')).toHaveTextContent('Unread');
    });
});

it('Hub turns the wheel sideways only while it can still move', () => {
    renderHv(
        <Hub label="News">
            <HubSection title="Top">x</HubSection>
        </Hub>,
    );
    const hub = screen.getByRole('region', { name: 'News' });
    Object.defineProperties(hub, { scrollWidth: { value: 1000 }, clientWidth: { value: 400 } });
    const wheel = (deltaY: number) => !fireEvent.wheel(hub, { deltaY });
    expect(wheel(-100)).toBe(false);
    expect(wheel(100)).toBe(true);
    expect(hub.scrollLeft).toBe(100);
    hub.scrollLeft = 600;
    expect(wheel(100)).toBe(false);
});

it.each([
    [1, 1, [1]],
    [7, 4, [1, 2, 3, 4, 5, 6, 7]],
    [100, 1, [1, 2, 3, 4, 5, null, 100]],
    [100, 4, [1, 2, 3, 4, 5, null, 100]],
    [100, 5, [1, null, 4, 5, 6, null, 100]],
    [100, 50, [1, null, 49, 50, 51, null, 100]],
    [100, 98, [1, null, 96, 97, 98, 99, 100]],
])('pagination of %i pages at %i', (count, page, expected) => {
    expect(pageRange(count, page, 1)).toEqual(expected);
});

it('Pagination marks the page, and phones show the position', async () => {
    const user = userEvent.setup();
    const { unmount } = renderHv(<Pagination count={3} />);
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByRole('button', { current: 'page' })).toHaveTextContent('2');
    unmount();
    renderHv(<Pagination count={3} defaultPage={3} />, { platform: 'phone' });
    expect(screen.getByText('3 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
});

it('Accordion keeps one section open unless told otherwise', async () => {
    const user = userEvent.setup();
    renderHv(<Accordion items={sections} defaultValue={['a']} />);
    await user.click(screen.getByRole('button', { name: 'B' }));
    expect(screen.getByRole('button', { name: 'A' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('group', { name: 'B' })).toHaveTextContent('second');
});

it('a phone Stepper goes back one step', async () => {
    const step = vi.fn();
    const steps = ['Cart', 'Address', 'Pay'].map((label) => ({ label }));
    const view = renderHv(<Stepper steps={steps} active={2} onStepClick={step} />, {
        platform: 'phone',
    });
    await userEvent.click(screen.getByRole('button', { name: 'Address' }));
    expect(step).toHaveBeenCalledExactlyOnceWith(1);
    view.unmount();
    renderHv(<Stepper steps={steps} active={0} onStepClick={step} />, { platform: 'phone' });
    expect(screen.queryByRole('button')).toBeNull();
});

it('Stepper can translate the mark of a finished step', () => {
    renderHv(<Stepper steps={[{ label: 'A' }, { label: 'B' }]} active={1} doneLabel="Klaar" />);
    expect(screen.getByRole('img', { name: 'Klaar' })).toBeInTheDocument();
});

it('Expander with keepMounted hides its content but keeps what was typed', () => {
    renderHv(
        <Expander title="More" keepMounted>
            <input aria-label="note" />
        </Expander>,
    );
    const header = screen.getByRole('button', { name: 'More' });
    expect(screen.queryByRole('textbox')).toBeNull();
    fireEvent.click(header);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'draft' } });
    fireEvent.click(header);
    expect(screen.queryByRole('textbox')).toBeNull();
    fireEvent.click(header);
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('draft');
});
