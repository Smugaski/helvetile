import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import {
    AddIcon,
    BackButton,
    Button,
    HyperlinkButton,
    IconButton,
    MenuItem,
    SplitButton,
    ToggleButton,
} from '../index.js';
import { itBehavesLikeAComponent, renderHv } from '../test/harness.js';

itBehavesLikeAComponent('Button', <Button icon={<AddIcon />}>Save</Button>);
itBehavesLikeAComponent('Button loading', <Button loading>Save</Button>);
itBehavesLikeAComponent('Button link', <Button href="#">Sign in</Button>);
itBehavesLikeAComponent(
    'IconButton',
    <IconButton label="Add">
        <AddIcon />
    </IconButton>,
);
itBehavesLikeAComponent('BackButton', <BackButton />);
itBehavesLikeAComponent('ToggleButton', <ToggleButton>Bold</ToggleButton>);
itBehavesLikeAComponent('HyperlinkButton', <HyperlinkButton href="#">More</HyperlinkButton>);
itBehavesLikeAComponent(
    'SplitButton',
    <SplitButton menu={<MenuItem>Save as</MenuItem>}>Save</SplitButton>,
);

it('does not submit a form unless asked to', () => {
    renderHv(<Button>Save</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
});

it('loading blocks clicks and form submission but keeps focus', async () => {
    const user = userEvent.setup();
    const click = vi.fn();
    const submit = vi.fn((e: React.FormEvent) => e.preventDefault());
    renderHv(
        <form onSubmit={submit}>
            <Button type="submit" loading onClick={click}>
                Save
            </Button>
        </form>,
    );
    const button = screen.getByRole('button');
    await user.click(button);
    expect(click).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveFocus();
});

it('ToggleButton reports its state', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    renderHv(<ToggleButton onChange={change}>Bold</ToggleButton>);
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(change).toHaveBeenCalledWith(true);
});

it('SplitButton keeps its two actions apart', async () => {
    const user = userEvent.setup();
    const main = vi.fn();
    const other = vi.fn();
    renderHv(
        <SplitButton onClick={main} menu={<MenuItem onSelect={other}>Save as</MenuItem>}>
            Save
        </SplitButton>,
    );
    await user.click(screen.getByRole('button', { name: 'More options' }));
    expect(main).not.toHaveBeenCalled();
    await user.click(screen.getByRole('menuitem', { name: 'Save as' }));
    expect(other).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(main).toHaveBeenCalledOnce();
});

it('Button with an address is a link, and can be the current one', async () => {
    const user = userEvent.setup();
    const click = vi.fn((e: React.MouseEvent) => e.preventDefault());
    renderHv(
        <Button href="/inbox" aria-current="page" onClick={click}>
            Inbox
        </Button>,
    );
    const link = screen.getByRole('link', { name: 'Inbox' });
    expect(link).toHaveAttribute('href', '/inbox');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).not.toHaveAttribute('type');
    await user.click(link);
    expect(click).toHaveBeenCalledOnce();
});

it('Button that is disabled does not become a link', () => {
    renderHv(
        <Button href="/inbox" disabled>
            Inbox
        </Button>,
    );
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('button', { name: 'Inbox' })).toBeDisabled();
});
