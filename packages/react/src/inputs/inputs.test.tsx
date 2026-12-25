import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import {
    Checkbox,
    Field,
    FileUpload,
    NumberField,
    PasswordField,
    Radio,
    RadioGroup,
    Rating,
    SearchBox,
    Slider,
    TextArea,
    TextField,
    ToggleSwitch,
} from '../index.js';
import { itBehavesLikeAComponent, renderHv } from '../test/harness.js';

const radios = [
    <Radio key="a" value="a">
        A
    </Radio>,
    <Radio key="b" value="b">
        B
    </Radio>,
];
itBehavesLikeAComponent('Field', <Field label="X">{(c) => <input id={c.id} />}</Field>);
itBehavesLikeAComponent(
    'TextField',
    <TextField label="Name" error="Required" description="Full" />,
);
itBehavesLikeAComponent('PasswordField', <PasswordField label="Password" />);
itBehavesLikeAComponent('TextArea', <TextArea label="Notes" />);
itBehavesLikeAComponent('NumberField', <NumberField label="Age" min={0} defaultValue={3} />);
itBehavesLikeAComponent('SearchBox', <SearchBox />);
itBehavesLikeAComponent('Checkbox', <Checkbox>Agree</Checkbox>);
itBehavesLikeAComponent('RadioGroup', <RadioGroup label="Pick">{radios}</RadioGroup>);
itBehavesLikeAComponent('ToggleSwitch', <ToggleSwitch label="Wi-Fi" />);
itBehavesLikeAComponent('Slider', <Slider label="Volume" />);
itBehavesLikeAComponent('Rating', <Rating label="Score" />);
itBehavesLikeAComponent('Rating read only', <Rating readOnly value={3.5} />);
itBehavesLikeAComponent('FileUpload', <FileUpload label="Photo" />);

it('an error marks the control invalid and describes it', () => {
    renderHv(<TextField label="Name" error="Too short" description="Your full name" />);
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Too short Your full name');
});

it('TextField stays controlled, and clears', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    renderHv(<TextField label="Name" value="Ann" onChange={change} />);
    await user.type(screen.getByRole('textbox'), 'a');
    expect(change).toHaveBeenLastCalledWith('Anna', expect.anything());
    expect(screen.getByRole('textbox')).toHaveValue('Ann');
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(change).toHaveBeenLastCalledWith('');
});

it('NumberField steps cleanly, keeps drafts and corrects on blur', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    renderHv(
        <NumberField label="N" defaultValue={0.1} step={0.2} min={0} max={5} onChange={change} />,
    );
    const input = screen.getByRole('spinbutton');
    await user.click(input);
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('0.3');
    await user.clear(input);
    expect(change).toHaveBeenLastCalledWith(null);
    await user.type(input, '1.');
    expect(input).toHaveValue('1.');
    await user.clear(input);
    await user.type(input, '99');
    await user.tab();
    expect(input).toHaveValue('5');
    expect(change).toHaveBeenLastCalledWith(5);
});

it('PasswordField reveals while held, and toggles by keyboard', async () => {
    const user = userEvent.setup();
    renderHv(<PasswordField label="Password" />);
    const input = screen.getByLabelText('Password');
    const eye = screen.getByRole('button', { name: 'Show password' });
    fireEvent.pointerDown(eye);
    expect(input).toHaveAttribute('type', 'text');
    fireEvent.pointerUp(eye);
    expect(input).toHaveAttribute('type', 'password');
    act(() => eye.focus());
    await user.keyboard('{Enter}');
    expect(input).toHaveAttribute('type', 'text');
});

it('SearchBox searches on Enter and by button', async () => {
    const user = userEvent.setup();
    const search = vi.fn();
    renderHv(<SearchBox onSearch={search} />);
    await user.type(screen.getByRole('searchbox'), 'tiles{Enter}');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(search.mock.calls).toEqual([['tiles'], ['tiles']]);
});

it('ToggleSwitch is a switch that can be dragged', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { container } = renderHv(<ToggleSwitch label="Wi-Fi" onChange={change} />);
    const input = screen.getByRole('switch', { name: 'Wi-Fi' });
    await user.click(input);
    expect(input).toBeChecked();
    const track = container.querySelector('.hv-toggle-track')!;
    fireEvent.pointerDown(track, { pointerId: 1, clientX: 50, button: 0 });
    fireEvent.pointerMove(track, { pointerId: 1, clientX: 10 });
    fireEvent.pointerUp(track, { pointerId: 1, clientX: 10 });
    expect(change).toHaveBeenLastCalledWith(false);
});

it('Rating sets and clears', async () => {
    const user = userEvent.setup();
    renderHv(<Rating label="Score" />);
    const three = screen.getByRole('radio', { name: '3 of 5 stars' });
    await user.click(three);
    expect(three).toBeChecked();
    await user.click(three);
    expect(three).not.toBeChecked();
});

it('every control submits its value and goes back to its default on reset', async () => {
    const user = userEvent.setup();
    renderHv(
        <form data-testid="form">
            <TextField label="Text" name="text" defaultValue="a" />
            <TextArea label="Area" name="area" defaultValue="b" />
            <NumberField label="Number" name="number" defaultValue={1} />
            <Checkbox name="check" value="yes">
                Check
            </Checkbox>
            <RadioGroup label="Radio" name="radio" defaultValue="a">
                {radios}
            </RadioGroup>
            <ToggleSwitch label="Switch" name="switch" defaultChecked />
            <Slider label="Slider" name="slider" defaultValue={10} />
            <Rating label="Rating" name="rating" defaultValue={2} />
        </form>,
    );
    const form = screen.getByTestId<HTMLFormElement>('form');
    const data = () => Object.fromEntries(new FormData(form));
    const initial = {
        text: 'a',
        area: 'b',
        number: '1',
        radio: 'a',
        switch: 'on',
        slider: '10',
        rating: '2',
    };
    expect(data()).toEqual(initial);
    await user.type(screen.getByLabelText('Text'), 'x');
    await user.type(screen.getByLabelText('Area'), 'x');
    await user.type(screen.getByLabelText('Number'), '5');
    await user.click(screen.getByLabelText('Check'));
    await user.click(screen.getByLabelText('B'));
    await user.click(screen.getByLabelText('Switch'));
    fireEvent.change(screen.getByLabelText('Slider'), { target: { value: '70' } });
    await user.click(screen.getByLabelText('4 of 5 stars'));
    expect(data()).toEqual({
        text: 'ax',
        area: 'bx',
        number: '15',
        check: 'yes',
        radio: 'b',
        slider: '70',
        rating: '4',
    });
    await act(async () => form.reset());
    expect(data()).toEqual(initial);
});

it.each([
    ['en-US', '1,234', 1234],
    ['en-US', '1,234.5', 1234.5],
    ['en-US', '1,234,567', 1234567],
    ['en-US', '0,5', 0.5],
    ['en-US', '0,125', 0.125],
    ['en-US', '1.234', 1.234],
    ['en-US', '-1,234', -1234],
    ['de-DE', '1,234', 1.234],
    ['de-DE', '1.234,5', 1234.5],
    ['de-DE', '1.234.567', 1234567],
    ['fr-FR', '1 234,5', 1234.5],
])('NumberField in %s reads %s as %d', async (locale, text, expected) => {
    const change = vi.fn();
    renderHv(<NumberField label="N" locale={locale} onChange={change} />);
    await userEvent.click(screen.getByRole('spinbutton'));
    await userEvent.paste(text);
    await userEvent.tab();
    expect(change).toHaveBeenLastCalledWith(expected);
    expect(screen.getByRole('spinbutton')).toHaveValue(String(expected));
});

it.each(['1,23,4', '1.2.3', '12,34.5', 'abc'])('NumberField ignores %s', async (text) => {
    const change = vi.fn();
    renderHv(<NumberField label="N" locale="en-US" defaultValue={7} onChange={change} />);
    const box = screen.getByRole('spinbutton');
    await userEvent.clear(box);
    change.mockClear();
    await userEvent.paste(text);
    expect(change).not.toHaveBeenCalled();
});

it('the clear button can be translated', () => {
    renderHv(<TextField label="Naam" defaultValue="x" clearLabel="Wissen" />);
    expect(screen.getByRole('button', { name: 'Wissen', hidden: true })).toBeInTheDocument();
});

it('a forced form reaches the options of a RadioGroup', () => {
    renderHv(
        <RadioGroup label="Size" platform="phone">
            <Radio value="a">a</Radio>
        </RadioGroup>,
    );
    expect(document.querySelector('.hv-choice')).toHaveAttribute('data-platform', 'phone');
});
