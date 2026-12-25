import {
    accents,
    Button,
    Flyout,
    RadioGroup,
    Radio,
    ToggleSwitch,
    useTheme,
    type ModeSetting,
} from 'helvetile';

/** The 20 phone accents as squares, plus any other colour. */
export function AccentPicker({
    value,
    onChange,
}: {
    value: string;
    onChange: (accent: string) => void;
}) {
    return (
        <fieldset className="accents">
            <legend>Accent</legend>
            {Object.entries(accents).map(([name, color]) => (
                <button
                    key={name}
                    type="button"
                    title={name}
                    aria-label={name}
                    aria-pressed={value === name}
                    style={{ background: color }}
                    onClick={() => onChange(name)}
                />
            ))}
            <label className="accent-custom">
                <input
                    type="color"
                    value={value.startsWith('#') ? value : accents[value as keyof typeof accents]}
                    onChange={(e) => onChange(e.target.value)}
                />
                Any other colour
            </label>
        </fieldset>
    );
}

/** The site's own theme settings. */
export function ThemePicker({
    dir,
    onDirChange,
}: {
    dir: 'ltr' | 'rtl';
    onDirChange: (dir: 'ltr' | 'rtl') => void;
}) {
    const { mode, accent, setMode, setAccent } = useTheme();
    return (
        <Flyout label="Theme" trigger={<Button>Theme</Button>} placement="bottom-end">
            <div className="theme-picker">
                <RadioGroup
                    label="Background"
                    value={mode}
                    onChange={(next) => setMode(next as ModeSetting)}
                >
                    <Radio value="dark">Dark</Radio>
                    <Radio value="light">Light</Radio>
                    <Radio value="system">Same as device</Radio>
                </RadioGroup>
                <AccentPicker value={accent} onChange={setAccent} />
                <ToggleSwitch
                    label="Right to left"
                    checked={dir === 'rtl'}
                    onChange={(on) => onDirChange(on ? 'rtl' : 'ltr')}
                />
            </div>
        </Flyout>
    );
}
