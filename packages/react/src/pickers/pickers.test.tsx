import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { vi } from 'vitest';
import { AutoSuggest, Calendar, DatePicker, Select, ThemeProvider, TimePicker } from '../index.js';
import { datePartOrder, firstWeekday } from '../internal/date.js';
import { itBehavesLikeAComponent, renderHv, setViewport } from '../test/harness.js';

const fruit = ['Apple', 'Banana', 'Blueberry', 'Cherry', 'Grape', 'Lemon', 'Mango'].map(
    (label) => ({
        value: label.toLowerCase(),
        label,
        disabled: label === 'Cherry',
    }),
);
const few = fruit.slice(0, 3);

itBehavesLikeAComponent('Select', <Select label="Fruit" options={fruit} defaultValue="apple" />);
itBehavesLikeAComponent('AutoSuggest', <AutoSuggest label="City" getSuggestions={() => []} />);
itBehavesLikeAComponent('DatePicker', <DatePicker label="Born" name="d" />);
itBehavesLikeAComponent('TimePicker', <TimePicker label="Alarm" defaultValue="07:30" />);
itBehavesLikeAComponent('Calendar', <Calendar defaultValue={new Date(2024, 1, 29)} />);

describe('Select', () => {
    it('keyboard: opens on the current value, skips disabled options, types ahead', async () => {
        const user = userEvent.setup();
        const change = vi.fn();
        renderHv(
            <Select label="Fruit" options={fruit} defaultValue="blueberry" onChange={change} />,
        );
        const box = screen.getByRole('combobox', { name: 'Fruit' });
        await user.tab();
        await user.keyboard('{ArrowDown}');
        const active = () =>
            document.getElementById(box.getAttribute('aria-activedescendant')!)?.textContent;
        expect(active()).toBe('Blueberry');
        await user.keyboard('{ArrowDown}');
        expect(active()).toBe('Grape');
        await user.keyboard('ma');
        expect(active()).toBe('Mango');
        await user.keyboard('{Enter}');
        expect(change).toHaveBeenCalledWith('mango');
        expect(box).toHaveTextContent('Mango');
        expect(screen.queryByRole('listbox')).toBeNull();
        expect(box).toHaveFocus();
    });

    it('multiple keeps option order and submits every value', async () => {
        const user = userEvent.setup();
        renderHv(
            <form data-testid="f">
                <Select multiple name="fruit" label="Fruit" options={few} />
            </form>,
        );
        await user.click(screen.getByRole('combobox'));
        await user.click(screen.getByRole('option', { name: 'Blueberry' }));
        await user.click(screen.getByRole('option', { name: 'Apple' }));
        expect(screen.getByRole('combobox')).toHaveTextContent('Apple, Blueberry');
        const data = new FormData(screen.getByTestId<HTMLFormElement>('f'));
        expect(data.getAll('fruit')).toEqual(['apple', 'blueberry']);
    });

    it('phone: a short list opens in place, a long one fills the screen', async () => {
        const user = userEvent.setup();
        const { unmount } = renderHv(<Select label="Fruit" options={few} />, { platform: 'phone' });
        await user.click(screen.getByRole('combobox'));
        expect(screen.queryByRole('dialog')).toBeNull();
        await user.click(screen.getByRole('option', { name: 'Banana' }));
        expect(screen.getByRole('combobox')).toHaveTextContent('Banana');
        unmount();
        renderHv(<Select label="Fruit" options={fruit} />, { platform: 'phone' });
        await user.click(screen.getByRole('combobox'));
        expect(screen.getByRole('dialog', { name: 'Fruit' })).toBeInTheDocument();
        expect(screen.getByRole('listbox')).toHaveFocus();
        await user.keyboard('{End}{Enter}');
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(screen.getByRole('combobox')).toHaveTextContent('Mango');
    });

    it('phone: cancelling a multiple choice keeps the old one', async () => {
        const user = userEvent.setup();
        renderHv(<Select multiple label="Fruit" options={fruit} defaultValue={['apple']} />, {
            platform: 'phone',
        });
        await user.click(screen.getByRole('combobox'));
        await user.click(screen.getByRole('option', { name: 'Mango' }));
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(screen.getByRole('combobox')).toHaveTextContent(/^Apple$/);
        await user.click(screen.getByRole('combobox'));
        await user.click(screen.getByRole('option', { name: 'Mango' }));
        await user.click(screen.getByRole('button', { name: 'Done' }));
        expect(screen.getByRole('combobox')).toHaveTextContent('Apple, Mango');
    });

    it('stays open with focus and value when the window crosses 640px', async () => {
        const user = userEvent.setup();
        renderHv(<Select label="Fruit" options={fruit} defaultValue="mango" />);
        await user.click(screen.getByRole('combobox'));
        setViewport({ width: 400 });
        const dialog = screen.getByRole('dialog');
        expect(dialog).toContainElement(document.activeElement as HTMLElement);
        expect(within(dialog).getByRole('option', { selected: true })).toHaveTextContent('Mango');
        setViewport({ width: 1024 });
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(screen.getByRole('listbox')).toBeInTheDocument();
        expect(screen.getByRole('combobox')).toHaveFocus();
        await user.keyboard('{Home}{Enter}');
        expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
    });

    it('resets with its form', async () => {
        const user = userEvent.setup();
        renderHv(
            <form data-testid="f">
                <Select label="Fruit" options={few} defaultValue="apple" />
            </form>,
        );
        await user.click(screen.getByRole('combobox'));
        await user.click(screen.getByRole('option', { name: 'Banana' }));
        await act(async () => screen.getByTestId<HTMLFormElement>('f').reset());
        expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
    });
});

describe('AutoSuggest', () => {
    it('ignores answers to old text', async () => {
        const user = userEvent.setup();
        const answers: Record<string, (v: string[]) => void> = {};
        renderHv(
            <AutoSuggest
                label="City"
                getSuggestions={(q) => new Promise<string[]>((r) => (answers[q] = r))}
            />,
        );
        const input = screen.getByRole('combobox');
        await user.type(input, 'a');
        await waitFor(() => expect(answers.a).toBeDefined());
        await user.type(input, 'b');
        await waitFor(() => expect(answers.ab).toBeDefined());
        await act(async () => answers.ab!(['Abu Dhabi']));
        await act(async () => answers.a!(['Athens']));
        expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Abu Dhabi']);
        await user.keyboard('{ArrowDown}{Enter}');
        expect(input).toHaveValue('Abu Dhabi');
        expect(screen.queryByRole('listbox')).toBeNull();
    });

    it('undoes unknown text when free text is off', async () => {
        const user = userEvent.setup();
        renderHv(
            <AutoSuggest
                label="City"
                freeText={false}
                defaultValue="Oslo"
                getSuggestions={() => []}
            />,
        );
        await user.type(screen.getByRole('combobox'), 'x');
        await user.tab();
        expect(screen.getByRole('combobox')).toHaveValue('Oslo');
    });
});

describe('DatePicker', () => {
    it('follows the locale', () => {
        expect(datePartOrder('en-US')).toEqual(['month', 'day', 'year']);
        expect(datePartOrder('de-DE')).toEqual(['day', 'month', 'year']);
        expect(datePartOrder('ja-JP')).toEqual(['year', 'month', 'day']);
        expect(firstWeekday('en-US')).toBe(0);
        expect(firstWeekday('de-DE')).toBe(1);
    });

    it('moves 29 February back in a common year', async () => {
        const user = userEvent.setup();
        const change = vi.fn();
        renderHv(
            <DatePicker
                label="Born"
                locale="en-US"
                defaultValue={new Date(2024, 1, 29)}
                onChange={change}
            />,
        );
        await user.click(screen.getByRole('combobox', { name: 'Year' }));
        await user.click(screen.getByRole('option', { name: '2023' }));
        expect(change).toHaveBeenCalledWith(new Date(2023, 1, 28));
    });

    it('reports nothing until all three parts are chosen', async () => {
        const user = userEvent.setup();
        const change = vi.fn();
        renderHv(<DatePicker label="Born" locale="en-US" onChange={change} />);
        for (const [part, option] of [
            ['Month', 'March'],
            ['Day', '31'],
            ['Year', '2000'],
        ] as const) {
            expect(change).not.toHaveBeenCalled();
            await user.click(screen.getByRole('combobox', { name: part }));
            await user.click(screen.getByRole('option', { name: option }));
        }
        expect(change).toHaveBeenCalledWith(new Date(2000, 2, 31));
    });

    it('phone: wheels change a draft, which cancel throws away and done keeps', async () => {
        const user = userEvent.setup();
        renderHv(
            <form data-testid="f">
                <DatePicker
                    name="d"
                    label="Born"
                    locale="en-US"
                    defaultValue={new Date(2024, 0, 31)}
                />
            </form>,
            { platform: 'phone' },
        );
        const value = () => new FormData(screen.getByTestId<HTMLFormElement>('f')).get('d');
        const open = () => user.click(screen.getByRole('button', { name: /Born/ }));
        await open();
        expect(screen.getByRole('spinbutton', { name: 'Month' })).toHaveFocus();
        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('spinbutton', { name: 'Day' })).toHaveAttribute(
            'aria-valuetext',
            '29 Thursday',
        );
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(value()).toBe('2024-01-31');
        await open();
        await user.keyboard('{ArrowUp}');
        await user.click(screen.getByRole('button', { name: 'Done' }));
        expect(value()).toBe('2024-12-31');
    });
});

it('TimePicker reports 24-hour time from a 12-hour clock', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    renderHv(
        <TimePicker
            label="T"
            locale="en-US"
            defaultValue="00:07"
            minuteStep={15}
            onChange={change}
        />,
    );
    expect(screen.getByRole('combobox', { name: 'Hour' })).toHaveTextContent('12');
    expect(screen.getByRole('combobox', { name: 'Minute' })).toHaveTextContent('07');
    await user.click(screen.getByRole('combobox', { name: 'AM or PM' }));
    await user.click(screen.getByRole('option', { name: 'PM' }));
    expect(change).toHaveBeenLastCalledWith('12:07');
});

it('Calendar moves by keyboard across months and respects its limits', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    renderHv(
        <Calendar
            locale="en-US"
            defaultValue={new Date(2024, 0, 31)}
            max={new Date(2024, 2, 10)}
            onChange={change}
        />,
    );
    act(() => screen.getByRole('button', { name: /January 31/ }).focus());
    await user.keyboard('{PageDown}');
    expect(screen.getByRole('button', { name: /February 29/ })).toHaveFocus();
    await user.keyboard('{ArrowRight}{Enter}');
    expect(change).toHaveBeenCalledWith(new Date(2024, 2, 1));
    await user.keyboard('{PageDown}');
    expect(screen.getByRole('button', { name: /March 10/ })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
});

it('disabled pickers are left out of forms', () => {
    const { container } = renderHv(
        <form>
            <Select name="fruit" label="Fruit" disabled defaultValue="apple" options={fruit} />
            <DatePicker name="day" label="Day" disabled defaultValue={new Date(2024, 0, 1)} />
            <TimePicker name="at" label="At" disabled defaultValue="07:30" />
        </form>,
    );
    expect([...new FormData(container.querySelector('form')!)]).toEqual([]);
});

it('Calendar turns to a value set from outside', () => {
    const calendar = (value: Date) => (
        <ThemeProvider>
            <Calendar locale="en-US" value={value} onChange={() => {}} />
        </ThemeProvider>
    );
    const view = render(calendar(new Date(2024, 0, 5)));
    expect(screen.getByText('January 2024')).toBeInTheDocument();
    view.rerender(calendar(new Date(2024, 5, 9)));
    expect(screen.getByText('June 2024')).toBeInTheDocument();
});

it('AutoSuggest without free text keeps values set from outside', async () => {
    const user = userEvent.setup();
    /** A form that loads its value later. */
    function Later() {
        const [city, setCity] = useState('');
        return (
            <>
                <AutoSuggest
                    label="City"
                    freeText={false}
                    value={city}
                    onChange={setCity}
                    getSuggestions={() => []}
                />
                <button onClick={() => setCity('Paris')}>load</button>
            </>
        );
    }
    renderHv(<Later />);
    const box = screen.getByRole('combobox');
    const load = screen.getByRole('button', { name: 'load' });
    await user.click(load);
    await user.click(box);
    await user.click(load);
    expect(box).toHaveValue('Paris');
    // Half-typed text still goes back to it.
    await user.type(box, 'x');
    await user.tab();
    expect(box).toHaveValue('Paris');
});

it('Select passes extra attributes and handlers to its button', async () => {
    const blur = vi.fn();
    renderHv(<Select label="Fruit" options={few} data-testid="fruit" title="Pick" onBlur={blur} />);
    const button = screen.getByTestId('fruit');
    expect(button).toHaveAttribute('role', 'combobox');
    expect(button).toHaveAttribute('title', 'Pick');
    await userEvent.click(button);
    await userEvent.tab();
    expect(blur).toHaveBeenCalledOnce();
});

it('Select keeps unconfirmed phone choices when it switches to desktop', async () => {
    setViewport({ width: 400 });
    const change = vi.fn();
    renderHv(<Select multiple label="Fruit" options={fruit} onChange={change} />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
    expect(change).not.toHaveBeenCalled();
    setViewport({ width: 1024 });
    expect(change).toHaveBeenCalledExactlyOnceWith(['apple']);
});

it('picker texts can be translated', async () => {
    setViewport({ width: 400 });
    renderHv(
        <>
            <DatePicker label="Dag" placeholder="Kies een dag" />
            <TimePicker label="Tijd" placeholder="Kies een tijd" />
            <AutoSuggest label={<b>Stad</b>} listLabel="Steden" getSuggestions={() => ['Oslo']} />
        </>,
    );
    expect(screen.getByText('Kies een dag')).toBeInTheDocument();
    expect(screen.getByText('Kies een tijd')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('combobox'), 'o');
    expect(await screen.findByRole('listbox', { name: 'Steden' })).toBeInTheDocument();
});
