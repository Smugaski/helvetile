import {
    Button,
    List,
    ListItem,
    MenuIcon,
    MessageProvider,
    PageTransition,
    SearchBox,
    SplitView,
    IconButton,
    ThemeProvider,
    ToastProvider,
    Typography,
    usePlatform,
} from 'helvetile';
import { lazy, Suspense, useEffect, useMemo, useState, type ComponentType } from 'react';
import { catalog, componentPath, findEntry, guides } from './site/catalog';
import { loneExample } from './site/examples';
import { DocLink, follow, navigate, url, useRoute } from './site/router';
import { ThemePicker } from './site/ThemePicker';

// The frame's theme comes from its address, not from what this browser remembers.
if (location.pathname.includes('/embed/')) document.getElementById('hv-theme-script')?.remove();

const pages: Record<string, ComponentType> = {
    '/': lazy(() => import('./pages/Home')),
    '/getting-started': lazy(() => import('./pages/GettingStarted')),
    '/theming': lazy(() => import('./pages/Theming')),
    '/theme-builder': lazy(() => import('./pages/ThemeBuilder')),
    '/phones': lazy(() => import('./pages/Phones')),
    '/accessibility': lazy(() => import('./pages/Accessibility')),
    '/motion': lazy(() => import('./pages/Motion')),
    '/icons': lazy(() => import('./pages/Icons')),
    '/demos/start': lazy(() => import('./pages/DemoStart')),
    '/demos/mail': lazy(() => import('./pages/DemoMail')),
};
const ComponentPage = lazy(() => import('./pages/Component'));

/** Shown for addresses that lead nowhere. */
function NotFound() {
    return (
        <>
            <Typography variant="header" as="h1">
                Page not found
            </Typography>
            <Button onClick={() => navigate('/')}>Go to the front page</Button>
        </>
    );
}

/** Picks the page for a path. */
function Page({ path }: { path: string }) {
    const entry = path.startsWith('/components/') ? findEntry(path.slice(12)) : undefined;
    if (entry) return <ComponentPage key={entry.name} entry={entry} />;
    const Known = pages[path] ?? NotFound;
    return <Known />;
}

/** The list of pages, with a filter. */
function Navigation({ path }: { path: string }) {
    const [query, setQuery] = useState('');
    const matches = (title: string) => title.toLowerCase().includes(query.trim().toLowerCase());
    const groups = [
        { title: 'Guide', links: guides },
        ...catalog.map((group) => ({
            title: group.title,
            links: group.entries.flatMap((entry) =>
                [entry.name, ...(entry.parts ?? []), ...(entry.hook ? [entry.hook] : [])]
                    // Parts share a page, so they only show up when someone looks for them.
                    .filter((name) => name === entry.name || query)
                    .map((title) => ({ title, path: componentPath(entry.name) })),
            ),
        })),
    ]
        .map((group) => ({ ...group, links: group.links.filter((l) => matches(l.title)) }))
        .filter((group) => group.links.length);
    return (
        <nav aria-label="Site" className="site-nav">
            <SearchBox
                aria-label="Find a page"
                placeholder="Find"
                value={query}
                onChange={setQuery}
            />
            {groups.map((group) => (
                <section key={group.title}>
                    <h2>{group.title}</h2>
                    <List>
                        {group.links.map((link) => (
                            <ListItem
                                key={link.title}
                                platform="desktop"
                                title={link.title}
                                href={url(link.path)}
                                aria-current={link.path === path ? 'page' : undefined}
                                onClick={follow(link.path)}
                            />
                        ))}
                    </List>
                </section>
            ))}
            {!groups.length && <p role="status">No page has that name.</p>}
        </nav>
    );
}

/** Header, navigation and the current page. */
function Site({ dir, setDir }: { dir: 'ltr' | 'rtl'; setDir: (dir: 'ltr' | 'rtl') => void }) {
    const path = useRoute();
    const phone = usePlatform() === 'phone';
    const [open, setOpen] = useState(false);
    useEffect(() => {
        const page = guides.find((g) => g.path === path)?.title;
        const name = page ?? findEntry(path.slice(12))?.name ?? 'Page not found';
        document.title = path === '/' ? 'Helvetile' : `${name} - Helvetile`;
        setOpen(false);
    }, [path]);
    return (
        <>
            <a className="skip" href="#content">
                Skip to content
            </a>
            <header className="site-header">
                {phone && (
                    <IconButton label="Pages" shape="plain" onClick={() => setOpen(true)}>
                        <MenuIcon />
                    </IconButton>
                )}
                <DocLink to="/" className="brand">
                    helvetile
                </DocLink>
                <ThemePicker dir={dir} onDirChange={setDir} />
            </header>
            <SplitView
                className="site-body"
                open={!phone || open}
                onOpenChange={setOpen}
                paneLabel="Pages"
                paneWidth={250}
                pane={<Navigation path={path} />}
            >
                <main id="content" tabIndex={-1}>
                    <PageTransition transitionKey={path} name="enterPage">
                        <Suspense fallback={null}>
                            <Page path={path} />
                        </Suspense>
                    </PageTransition>
                </main>
            </SplitView>
        </>
    );
}

/** One example alone on a page, for the phone frame. */
function Embed({ path }: { path: string }) {
    const [, , component = '', id = ''] = path.split('/');
    const Example = useMemo(() => loneExample(component, id), [component, id]);
    return (
        <main className="embed">
            <Suspense fallback={null}>
                <Example />
            </Suspense>
        </main>
    );
}

/** The documentation site. */
export function App() {
    const path = useRoute();
    const [dir, setDir] = useState<'ltr' | 'rtl'>('ltr');
    if (path.startsWith('/embed/')) {
        const query = new URLSearchParams(location.search);
        return (
            <ThemeProvider
                mode={(query.get('mode') as 'dark' | 'light' | null) ?? 'dark'}
                accent={query.get('accent') ?? 'cobalt'}
                dir={query.get('dir') === 'rtl' ? 'rtl' : 'ltr'}
                className="page"
            >
                <ToastProvider>
                    <MessageProvider>
                        <Embed path={path} />
                    </MessageProvider>
                </ToastProvider>
            </ThemeProvider>
        );
    }
    return (
        <ThemeProvider storageKey="helvetile-docs" dir={dir} className="page">
            <ToastProvider>
                <MessageProvider>
                    <Site dir={dir} setDir={setDir} />
                </MessageProvider>
            </ToastProvider>
        </ThemeProvider>
    );
}
