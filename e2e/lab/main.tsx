import { useState, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import {
    AppBar,
    AutoSuggest,
    Button,
    Calendar,
    ContextMenu,
    Dialog,
    FlipView,
    Flyout,
    ListView,
    LongListSelector,
    Menu,
    MosaicTile,
    MenuItem,
    Radio,
    RadioGroup,
    Select,
    SemanticZoom,
    SubMenu,
    Tabs,
    TextField,
    ThemeProvider,
    Tile,
    TileGrid,
    TileGroup,
    ToggleSwitch,
    Tooltip,
} from 'helvetile';
import 'helvetile/styles.css';

/** What happened, for the tests to read. */
const events: string[] = [];
const lab = { events, rerender: () => {} };
Object.assign(window, { lab });
const log = (text: unknown) => events.push(String(text));

/** A dialog whose field asks for focus itself. */
function DialogAutoFocus() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button onClick={() => setOpen(true)}>open</Button>
            <Dialog open={open} onOpenChange={setOpen} title="Rename">
                <TextField label="Name" autoFocus />
            </Dialog>
        </>
    );
}

/** The same dialog, opened from a menu that closes first. */
function DialogFromMenu() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Menu trigger={<Button>open</Button>}>
                <MenuItem onSelect={() => setOpen(true)}>rename</MenuItem>
            </Menu>
            <Dialog open={open} onOpenChange={setOpen} title="Rename">
                <TextField label="Name" autoFocus />
            </Dialog>
        </>
    );
}

/** A tall flyout with a dialog on top of it. */
function DialogFromFlyout() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Flyout label="tools" placement="bottom" trigger={<Button>open</Button>}>
                <div style={{ height: 420, width: 300 }}>
                    <Button onClick={() => setOpen(true)}>ask</Button>
                </div>
            </Flyout>
            <Dialog open={open} onOpenChange={setOpen} title="Sure?">
                body
            </Dialog>
        </>
    );
}

/** Tiles that log every new order. */
function Tiles() {
    const [order, setOrder] = useState(['w', 'a', 'b', 'c']);
    const [, tick] = useState(0);
    lab.rerender = () => tick((n) => n + 1);
    return (
        <>
            <TileGrid>
                <TileGroup
                    columns={6}
                    title="group"
                    onReorder={(keys) => {
                        log(keys.join(''));
                        setOrder(keys);
                    }}
                >
                    {order.map((key) => (
                        <Tile
                            key={key}
                            title={key}
                            size={key === 'w' ? 'wide' : 'small'}
                            aria-label={`tile ${key}`}
                            onClick={() => log(`click ${key}`)}
                        />
                    ))}
                </TileGroup>
            </TileGrid>
            <input aria-label="other" />
        </>
    );
}

const cities = ['Paris', 'Prague', 'Porto'];
const slides = (count: number) =>
    Array.from({ length: count }, (_, i) => <div key={i}>slide {i}</div>);

/** One small page per behaviour, chosen with `?scene=`. */
const scenes: Record<string, () => ReactElement> = {
    DialogAutoFocus,
    DialogFromMenu,
    DialogFromFlyout,
    Tiles,
    Menu: () => (
        <Menu trigger={<Button>open</Button>}>
            <MenuItem>first</MenuItem>
            <MenuItem>second</MenuItem>
        </Menu>
    ),
    SubMenus: () => (
        <div style={{ paddingInline: 300 }}>
            <Menu trigger={<Button>open</Button>}>
                <SubMenu label="One">
                    <MenuItem>one-a</MenuItem>
                </SubMenu>
                <MenuItem>plain</MenuItem>
                <SubMenu label="Two">
                    <MenuItem>two-a</MenuItem>
                </SubMenu>
            </Menu>
        </div>
    ),
    ContextMenu: () => (
        <ContextMenu label="actions" menu={<MenuItem>copy</MenuItem>}>
            <div style={{ height: 200 }}>area</div>
        </ContextMenu>
    ),
    Flyout: () => (
        <>
            <Flyout label="tools" trigger={<Button>open</Button>}>
                <Button>inside</Button>
                <RadioGroup label="size" defaultValue="a">
                    <Radio value="a">a</Radio>
                    <Radio value="b">b</Radio>
                </RadioGroup>
            </Flyout>
            <button>after</button>
        </>
    ),
    Select: () => (
        <Select
            label="Size"
            options={['small', 'medium', 'large'].map((v) => ({ value: v, label: v }))}
            onChange={log}
        />
    ),
    AutoSuggest: () => (
        <AutoSuggest
            label="City"
            getSuggestions={(text) => cities.filter((c) => c.toLowerCase().startsWith(text))}
            onSelect={(option) => log(option.value)}
        />
    ),
    ListView: () => (
        <ListView
            label="files"
            selectionMode="multiple"
            items={Array.from({ length: 20 }, (_, i) => `i${i}`)}
            getId={(item) => item}
            renderItem={(item) => item}
            onSelectedChange={(ids) => log(ids.join())}
            style={{ height: 300 }}
        />
    ),
    LongList: () => (
        <LongListSelector
            label="people"
            items={[...'ABCDEFG'].flatMap((l) => Array.from({ length: 15 }, (_, i) => l + i))}
            getLabel={(item) => item}
            style={{ height: 300 }}
        />
    ),
    FlipInRtl: () => (
        <ThemeProvider dir="rtl">
            <ThemeProvider dir="ltr">
                <FlipView label="photos" defaultIndex={1}>
                    {slides(3)}
                </FlipView>
            </ThemeProvider>
        </ThemeProvider>
    ),
    Zoom: () => (
        <SemanticZoom
            onOutChange={(out) => log(out ? 'out' : 'in')}
            style={{ height: 400 }}
            zoomedIn={<div style={{ height: 900 }}>details</div>}
            zoomedOut={<div>overview</div>}
        />
    ),
    NestedSwipes: () => (
        <Tabs
            label="mail"
            onChange={(value) => log(`tab ${value}`)}
            items={[
                {
                    value: 'a',
                    label: 'A',
                    content: (
                        <>
                            <ToggleSwitch label="wifi" onChange={(on) => log(`toggle ${on}`)} />
                            <FlipView
                                label="photos"
                                style={{ height: 150 }}
                                onChange={(i) => log(`flip ${i}`)}
                            >
                                {slides(2)}
                            </FlipView>
                            <Calendar locale="en-US" />
                            <div data-testid="plain" style={{ height: 80 }}>
                                plain
                            </div>
                        </>
                    ),
                },
                { value: 'b', label: 'B', content: 'second' },
            ]}
        />
    ),
    /** More headers than fit, over panels that scroll by themselves. */
    LongPivot: () => (
        <>
            <style>{'[role=tabpanel] { height: 300px; overflow-y: auto; }'}</style>
            <Tabs
                label="mail"
                onChange={(value) => log(value)}
                items={['unassigned', 'mine', 'unread', 'everything', 'closed'].map((value) => ({
                    value,
                    label: value,
                    content: <div style={{ height: 900 }}>{`${value} mail`}</div>,
                }))}
            />
        </>
    ),
    SwipeInDialog: () => (
        <Tabs
            label="mail"
            onChange={(value) => log(`tab ${value}`)}
            items={[
                {
                    value: 'a',
                    label: 'A',
                    content: (
                        <Dialog defaultOpen title="Over the tabs">
                            <div style={{ height: 100 }}>body</div>
                        </Dialog>
                    ),
                },
                { value: 'b', label: 'B', content: 'second' },
            ]}
        />
    ),
    Tooltip: () => (
        <div style={{ padding: 100 }}>
            <Tooltip content="hint">
                <Button>hold</Button>
            </Tooltip>
        </div>
    ),
    Mosaic: () => (
        <MosaicTile
            title="People"
            interval={200}
            pictures={[0, 1, 2, 3].map((id) => `/avatar/${id}.svg`)}
        />
    ),
    AppBar: () => (
        <AppBar
            commands={[{ id: 'a', label: 'A' }]}
            secondaryCommands={[{ id: 's', label: 'Second', onClick: () => log('second') }]}
        />
    ),
};

const query = new URLSearchParams(location.search);
const Scene = scenes[query.get('scene')!]!;
if (query.has('rtl')) document.documentElement.dir = 'rtl';
createRoot(document.getElementById('root')!).render(
    <ThemeProvider>
        <Scene />
    </ThemeProvider>,
);
