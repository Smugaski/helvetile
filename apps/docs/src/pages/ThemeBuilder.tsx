import {
    Button,
    Checkbox,
    createTheme,
    defaultTheme,
    MailIcon,
    NumberField,
    Radio,
    RadioGroup,
    Slider,
    Stack,
    TextField,
    ThemeProvider,
    Tile,
    ToggleSwitch,
    Typography,
    type ColorMode,
    type Palette,
    type ThemeOverrides,
} from 'helvetile';
import { useMemo, useState } from 'react';
import { Code } from '../site/Code';
import { AccentPicker } from '../site/ThemePicker';

const COLOURS: [keyof Palette, string][] = [
    ['background', 'Page'],
    ['phoneBackground', 'Page on phones'],
    ['foreground', 'Text'],
    ['subtle', 'Secondary text'],
    ['chrome', 'Bars and cards'],
    ['surface', 'Menus and dialogs'],
];

/** Writes an object as source, with quotes only where they are needed. */
function print(value: unknown, indent = ''): string {
    if (typeof value !== 'object' || value === null)
        return typeof value === 'string' ? `'${value.replace(/[\\']/g, '\\$&')}'` : String(value);
    const inner = `${indent}    `;
    const lines = Object.entries(value).map(
        ([key, item]) => `${inner}${key}: ${print(item, inner)},\n`,
    );
    return `{\n${lines.join('')}${indent}}`;
}

/** Edits a theme with a live preview, and writes the code for it. */
export default function ThemeBuilder() {
    const [mode, setMode] = useState<ColorMode>('dark');
    const [accent, setAccent] = useState('cobalt');
    const [white, setWhite] = useState(false);
    const [colors, setColors] = useState<Partial<Record<ColorMode, Partial<Palette>>>>({});
    const [font, setFont] = useState('');
    const [breakpoint, setBreakpoint] = useState<number | null>(defaultTheme.breakpoint);
    const [speed, setSpeed] = useState(1);

    const overrides = useMemo(() => {
        const out: ThemeOverrides = { mode, accent };
        if (white) out.accentForeground = '#ffffff';
        if (Object.values(colors).some((c) => Object.keys(c).length)) out.colors = colors;
        if (font.trim()) out.typography = { fontFamily: font.trim() };
        if (breakpoint && breakpoint !== defaultTheme.breakpoint) out.breakpoint = breakpoint;
        if (speed !== 1) out.motion = { scale: speed };
        return out;
    }, [mode, accent, white, colors, font, breakpoint, speed]);
    const theme = useMemo(() => createTheme(overrides), [overrides]);
    const source = `import { createTheme } from 'helvetile';\n\nexport const theme = createTheme(${print(overrides)});`;

    const setColor = (key: keyof Palette, value: string) =>
        setColors({ ...colors, [mode]: { ...colors[mode], [key]: value } });

    return (
        <>
            <Typography variant="header" as="h1">
                Theme builder
            </Typography>
            <p className="lead">Change the settings, then copy the code into your app.</p>
            <div className="builder">
                <Stack gap={5}>
                    <RadioGroup
                        label="Mode"
                        orientation="horizontal"
                        value={mode}
                        onChange={(next) => setMode(next as ColorMode)}
                    >
                        <Radio value="dark">Dark</Radio>
                        <Radio value="light">Light</Radio>
                    </RadioGroup>
                    <AccentPicker value={accent} onChange={setAccent} />
                    <ToggleSwitch
                        label="Always white text on the accent"
                        checked={white}
                        onChange={setWhite}
                    />
                    <fieldset className="colours">
                        <legend>Colours in {mode} mode</legend>
                        {COLOURS.map(([key, label]) => (
                            <label key={key}>
                                <input
                                    type="color"
                                    value={theme.colors[mode][key]}
                                    onChange={(e) => setColor(key, e.target.value)}
                                />
                                {label}
                            </label>
                        ))}
                    </fieldset>
                    <TextField
                        label="Font"
                        placeholder="Segoe UI, or Selawik"
                        value={font}
                        onChange={setFont}
                    />
                    <NumberField
                        label="Phone forms below"
                        description="Width in pixels"
                        min={0}
                        value={breakpoint}
                        onChange={setBreakpoint}
                    />
                    <Slider
                        label="Length of transitions"
                        min={0}
                        max={2}
                        step={0.25}
                        value={speed}
                        onChange={setSpeed}
                        formatValue={(value) => `${value} times`}
                        showValue
                    />
                </Stack>
                <ThemeProvider theme={theme} className="builder-preview" data-testid="preview">
                    <Stack gap={5} p={6}>
                        <Typography variant="header" as="h2">
                            preview
                        </Typography>
                        <Stack direction="row" gap={2.5} wrap>
                            <Tile
                                title="Mail"
                                icon={<MailIcon />}
                                count={4}
                                countLabel="4 unread"
                            />
                            <Tile title="Calendar" />
                        </Stack>
                        <Checkbox defaultChecked>Show this on the lock screen</Checkbox>
                        <Slider label="Text size" defaultValue={50} />
                        <Typography tone="accent">Accent text</Typography>
                        <Typography tone="subtle">Secondary text</Typography>
                        <Stack direction="row" gap={2}>
                            <Button variant="primary">Save</Button>
                            <Button>Cancel</Button>
                        </Stack>
                    </Stack>
                </ThemeProvider>
            </div>
            <Code source={source} label="Theme code" />
        </>
    );
}
