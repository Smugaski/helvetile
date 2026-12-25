import { Typography } from 'helvetile';
import { Code } from '../site/Code';
import { DocLink } from '../site/router';

/** Install and first use. */
export default function GettingStarted() {
    return (
        <>
            <Typography variant="header" as="h1">
                Getting started
            </Typography>
            <p className="lead">Install one package, load one stylesheet and wrap your app.</p>
            <h2>Install</h2>
            <Code source="npm install helvetile" label="Install command" />
            <p>React 18 or later is needed.</p>
            <h2>Set up</h2>
            <Code
                label="Setup"
                source={`
import { createRoot } from 'react-dom/client';
import { Button, ThemeProvider } from 'helvetile';
import 'helvetile/styles.css';
import 'helvetile/fonts.css'; // optional, see below

createRoot(document.getElementById('root')!).render(
    <ThemeProvider mode="system" accent="cobalt">
        <Button variant="primary">Hello</Button>
    </ThemeProvider>,
);`}
            />
            <p>
                Also set the viewport in your HTML, or phones will report a desktop width and get
                the desktop form.
            </p>
            <p>
                Helvetile's styles sit in a cascade layer, so your own CSS always wins. That
                includes resets: a reset outside a layer, such as Tailwind 3's preflight, also
                removes padding and borders from the components. Put such a reset in a layer that
                comes before <code>hv</code>.
            </p>
            <p>
                For right-to-left text, set <code>dir="rtl"</code> on your page, or on a{' '}
                <code>ThemeProvider</code> to turn only one part around.
            </p>
            <Code
                label="Viewport tag"
                source={`<meta name="viewport" content="width=device-width, initial-scale=1" />`}
            />
            <h2>Font</h2>
            <p>
                Metro uses Segoe UI, which may only be used where Windows is installed. On other
                systems Helvetile uses Selawik, Microsoft's open font with the same widths. Loading{' '}
                <code>helvetile/fonts.css</code> makes it available. Leave it out to use your own
                font.
            </p>
            <h2>Toasts and message boxes</h2>
            <p>
                <code>useToast</code> and <code>useMessage</code> need their providers inside{' '}
                <code>ThemeProvider</code>.
            </p>
            <Code
                label="Providers"
                source={`
<ThemeProvider>
    <ToastProvider>
        <MessageProvider>
            <App />
        </MessageProvider>
    </ToastProvider>
</ThemeProvider>`}
            />
            <h2>Conventions</h2>
            <ul>
                <li>
                    Values work controlled (<code>value</code>) or on their own (
                    <code>defaultValue</code>).
                </li>
                <li>
                    <code>onChange</code> gives you the new value first, so{' '}
                    <code>onChange={'{setName}'}</code> is enough.
                </li>
                <li>
                    Inputs take <code>name</code> and work in ordinary forms, including reset.
                </li>
                <li>
                    Components pass <code>ref</code>, <code>className</code>, <code>style</code> and
                    other attributes to their element.
                </li>
                <li>
                    The styles are in CSS layers, so your own rules win without{' '}
                    <code>!important</code>.
                </li>
            </ul>
            <h2>Server rendering</h2>
            <p>
                Every component renders on the server, and works with React Server Components as a
                client component. The server cannot know the screen width, so it renders the desktop
                form unless <code>defaultPlatform</code> says otherwise. To avoid a flash of the
                wrong theme, see <DocLink to="/theming">Theming</DocLink>.
            </p>
        </>
    );
}
