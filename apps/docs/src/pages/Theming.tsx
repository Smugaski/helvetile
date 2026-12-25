import {
    Button,
    Checkbox,
    Grid,
    ProgressBar,
    Stack,
    Surface,
    ThemeProvider,
    Typography,
    useTheme,
} from 'helvetile';
import { AccentPicker } from '../site/ThemePicker';
import { Code } from '../site/Code';
import { DocLink } from '../site/router';

/** The same content in a given mode. */
function Sample({ mode }: { mode: 'dark' | 'light' }) {
    return (
        <ThemeProvider mode={mode}>
            <Stack gap={4} p={5}>
                <Typography variant="title" as="p">
                    {mode}
                </Typography>
                <Checkbox defaultChecked>Use accent colour</Checkbox>
                <ProgressBar label={`Example in ${mode}`} value={60} />
                <Button variant="primary">Save</Button>
            </Stack>
        </ThemeProvider>
    );
}

/** Modes, accents and custom themes. */
export default function Theming() {
    const { accent, setAccent } = useTheme();
    return (
        <>
            <Typography variant="header" as="h1">
                Theming
            </Typography>
            <p className="lead">
                As on Windows Phone, a theme is a background, dark or light, and one accent colour.
                Everything else follows from those two.
            </p>
            <AccentPicker value={accent} onChange={setAccent} />
            <Grid minColumnWidth={220} gap={0}>
                <Sample mode="dark" />
                <Sample mode="light" />
            </Grid>
            <Code
                label="Theme provider"
                source={`<ThemeProvider mode="dark" accent="violet">…</ThemeProvider>`}
            />
            <p>
                <code>mode</code> is <code>dark</code>, <code>light</code> or <code>system</code>.{' '}
                <code>accent</code> is one of the 20 names or any hex colour. Shades for hover and
                press are worked out for you, and text on the accent turns black or white, whichever
                reads better.
            </p>
            <h2>Let people choose</h2>
            <Code
                label="Reading and changing the theme"
                source={`
function ThemeSettings() {
    const { mode, accent, setMode, setAccent } = useTheme();
    return <ToggleSwitch label="Dark" checked={mode === 'dark'}
        onChange={(on) => setMode(on ? 'dark' : 'light')} />;
}

<ThemeProvider storageKey="my-app-theme">…</ThemeProvider>`}
            />
            <p>
                With <code>storageKey</code> the choice is remembered on the device. If you render
                on the server, put this script in the document head so the right colours are there
                from the first paint.
            </p>
            <Code
                label="Script against flashing"
                source={`<script dangerouslySetInnerHTML={{ __html: getThemeScript({ storageKey: 'my-app-theme' }) }} />`}
            />
            <h2>Your own theme</h2>
            <p>
                <code>createTheme</code> changes any part of the stock theme and keeps the rest. The{' '}
                <DocLink to="/theme-builder">theme builder</DocLink> writes this for you.
            </p>
            <Code
                label="Custom theme"
                source={`
const theme = createTheme({
    accent: '#0b6e4f',
    colors: { dark: { background: '#101418' } },
    typography: { desktop: { header: { size: 48 } } },
    breakpoint: 720,
    components: {
        Button: { defaultProps: { block: true } },
    },
});

<ThemeProvider theme={theme}>…</ThemeProvider>`}
            />
            <h2>Part of a page</h2>
            <p>
                Providers can be nested. The inner one changes only what you give it. Menus and
                dialogs opened inside keep its theme.
            </p>
            <ThemeProvider accent="orange">
                <Surface tone="accent" p={4}>
                    This part is orange.
                </Surface>
            </ThemeProvider>
            <h2>Use the colours in your own CSS</h2>
            <Code
                label="CSS variables"
                source={`
.my-panel {
    background: var(--hv-chrome);
    color: var(--hv-foreground);
    border-inline-start: 4px solid var(--hv-accent);
}`}
            />
            <p>
                For accent-coloured text use <code>--hv-accent-text</code>. It is adjusted until it
                can be read on the background.
            </p>
        </>
    );
}
