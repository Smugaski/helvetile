import {
    AddIcon,
    AppBar,
    Button,
    CalendarIcon,
    CameraIcon,
    DatePicker,
    GlobeIcon,
    ListIcon,
    LiveTile,
    LongListSelector,
    MailIcon,
    MapIcon,
    MessageIcon,
    MusicIcon,
    List,
    ListItem,
    MosaicTile,
    PhoneIcon,
    Rating,
    SearchIcon,
    Select,
    SettingsIcon,
    Slider,
    Stack,
    SyncIcon,
    Table,
    Tabs,
    TextField,
    ThemeProvider,
    Tile,
    TileGrid,
    TileGroup,
    TileChart,
    TileFigure,
    TileText,
    ToggleSwitch,
    Typography,
} from 'helvetile';
import type { CSSProperties, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import 'helvetile/styles.css';
import '../../packages/react/src/fonts.css';
import { dunes, lake, night } from '../../apps/docs/src/pictures';

/** The mockups in the README. `pictures.mjs` photographs them. */

const open = () => {};

/** Simple portraits, so that the mockups need no downloads. */
const faces = ['#f0a30a', '#d80073', '#60a917', '#1ba1e2', '#fa6800'].map((shirt, i) => {
    const skin = ['#f2c9a0', '#8d5a3b', '#e0ac7e', '#c68642', '#ffdbac'][i];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><path fill="#dfe7ea" d="M0 0h50v50H0z"/><path fill="${shirt}" d="M5 50c0-12 9-17 20-17s20 5 20 17z"/><circle cx="25" cy="21" r="11" fill="${skin}"/></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
});

const tiles = {
    phone: (
        <Tile
            key="phone"
            title="Phone"
            icon={<PhoneIcon />}
            count={2}
            countLabel="2 missed calls"
            onClick={open}
        />
    ),
    messages: (
        <Tile
            key="messages"
            title="Messages"
            icon={<MessageIcon />}
            count={3}
            countLabel="3 new"
            onClick={open}
        />
    ),
    mail: (
        <LiveTile
            key="mail"
            size="wide"
            title="Mail"
            interval={2200}
            onClick={open}
            faces={[
                <TileText key="a" title="Marla Harvey" lines={['Website updates']} />,
                <TileText key="b" title="Ed Bradley" lines={['Lunch on Thursday?']} />,
            ]}
        />
    ),
    photos: (
        <LiveTile
            key="photos"
            size="wide"
            title="Photos"
            effect="cycle"
            interval={2600}
            onClick={open}
            faces={[lake, dunes, night].map((src) => (
                <img key={src} src={src} alt="" />
            ))}
        />
    ),
    web: <Tile key="web" size="small" title="Web" icon={<GlobeIcon />} onClick={open} />,
    camera: <Tile key="camera" size="small" title="Camera" icon={<CameraIcon />} onClick={open} />,
    maps: <Tile key="maps" size="small" title="Maps" icon={<MapIcon />} onClick={open} />,
    settings: (
        <Tile key="settings" size="small" title="Settings" icon={<SettingsIcon />} onClick={open} />
    ),
    calendar: (
        <LiveTile
            key="calendar"
            size="wide"
            title="Calendar"
            effect="peek"
            interval={3000}
            onClick={open}
            faces={[
                <TileText key="a" title="Lunch with Marla" lines={['12:30, the usual place']} />,
                <TileText key="b" title="Dentist" lines={['15:00']} />,
            ]}
        />
    ),
};

/** A Start screen. Desktop spreads its groups out, and phones stack them. */
function Start() {
    return (
        <div style={{ padding: '4vw' }}>
            <Typography variant="header" as="h1">
                Start
            </Typography>
            <TileGrid>
                <TileGroup title="People" columns={4}>
                    {tiles.phone}
                    {tiles.messages}
                    {tiles.mail}
                    {tiles.calendar}
                </TileGroup>
                <TileGroup title="Everyday" columns={4}>
                    {tiles.photos}
                    {tiles.web}
                    {tiles.camera}
                    <Tile
                        key="music"
                        title="Music"
                        color="crimson"
                        icon={<MusicIcon />}
                        onClick={open}
                    />
                    {tiles.maps}
                    {tiles.settings}
                    <Tile key="lake" size="wide" title="Lake house" image={lake} onClick={open} />
                </TileGroup>
                <TileGroup title="Work" columns={4}>
                    <MosaicTile
                        key="people"
                        title="People"
                        color="teal"
                        pictures={faces}
                        onClick={open}
                    />
                    <Tile
                        key="agenda"
                        title="Agenda"
                        color="orange"
                        icon={<CalendarIcon />}
                        onClick={open}
                    />
                    <Tile
                        key="inbox"
                        title="Inbox"
                        size="large"
                        color="cyan"
                        icon={<MailIcon />}
                        count={8}
                        countLabel="8 unread"
                        onClick={open}
                    />
                </TileGroup>
            </TileGrid>
        </div>
    );
}

/** Only tiles that move. */
function Live() {
    return (
        <div style={{ padding: 5 }}>
            <TileGrid platform="desktop">
                <TileGroup columns={6}>
                    {tiles.mail}
                    <MosaicTile
                        key="people"
                        title="People"
                        color="teal"
                        interval={900}
                        pictures={faces}
                        onClick={open}
                    />
                    <LiveTile
                        key="steps"
                        title="Steps"
                        color="green"
                        interval={2400}
                        onClick={open}
                        faces={[
                            <TileFigure key="today" value="8 214" label="today" />,
                            <TileChart
                                key="week"
                                label="Steps this week"
                                values={[5, 9, 7, 11, 4, 6, 8]}
                            />,
                        ]}
                    />
                    {tiles.calendar}
                </TileGroup>
            </TileGrid>
        </div>
    );
}

const letters = [
    ['Marla Harvey', 'Website updates', '4:17p'],
    ['Ed Bradley', 'Lunch on Thursday?', '3:50p'],
    ['Tina Makovec', 'The train leaves at six', '1:02p'],
    ['Garth Fort', 'Photos from the lake', '11:24a'],
    ['Carole Poland', 'Budget for next year', 'Wed'],
    ['Dan Jump', 'Welcome, everyone', 'Tue'],
    ['Ingrid Berg', 'Keys', 'Mon'],
    ['Karen Archer', 'Notes from the meeting', 'Sun'],
    ['Adam Barr', 'Tickets for Friday', 'Sat'],
];

/** A phone page: a title, a Pivot and an app bar. */
const phonePage: CSSProperties = { blockSize: '100vh', overflow: 'hidden', paddingBlockStart: 8 };

/** Mail, with a Pivot of filters. */
function Mail() {
    const list = (shown: string[][]) => (
        <List>
            {shown.map(([from, subject, time]) => (
                <ListItem
                    key={from}
                    title={from!}
                    description={subject}
                    end={time}
                    onClick={open}
                />
            ))}
        </List>
    );
    return (
        <div style={phonePage}>
            <Tabs
                label="Mail"
                title="CONTOSO"
                items={[
                    { value: 'inbox', label: 'inbox', content: list(letters) },
                    { value: 'unread', label: 'unread', content: list(letters.slice(0, 3)) },
                    { value: 'urgent', label: 'urgent', content: list(letters.slice(2, 5)) },
                ]}
            />
            <AppBar
                fixed
                commands={[
                    { id: 'new', label: 'new', icon: <AddIcon /> },
                    { id: 'select', label: 'select', icon: <ListIcon /> },
                    { id: 'sync', label: 'sync', icon: <SyncIcon /> },
                    { id: 'search', label: 'search', icon: <SearchIcon /> },
                ]}
                secondaryCommands={[
                    { id: 'folders', label: 'folders' },
                    { id: 'settings', label: 'settings' },
                ]}
            />
        </div>
    );
}

/** Phone settings. */
function Settings() {
    return (
        <div style={phonePage}>
            <Tabs
                label="Settings"
                title="SETTINGS"
                items={[
                    {
                        value: 'system',
                        label: 'system',
                        content: (
                            <Stack gap={5}>
                                <ToggleSwitch label="Wi-Fi" defaultChecked />
                                <ToggleSwitch label="Location" defaultChecked />
                                <Slider label="Brightness" defaultValue={60} showValue />
                                <Select
                                    label="Ringtone"
                                    defaultValue="bells"
                                    options={[
                                        { value: 'bells', label: 'Bells' },
                                        { value: 'chimes', label: 'Chimes' },
                                    ]}
                                />
                                <TextField label="Name of this phone" defaultValue="Lake house" />
                                <Button variant="primary">save</Button>
                            </Stack>
                        ),
                    },
                    { value: 'applications', label: 'applications', content: '' },
                ]}
            />
        </div>
    );
}

const people = [
    'Aaron Painter',
    'Adam Barr',
    'Andrew Dixon',
    'Ben Smith',
    'Carole Poland',
    'Dan Jump',
    'Ed Bradley',
    'Garth Fort',
    'Ingrid Berg',
    'Karen Archer',
    'Marla Harvey',
    'Tina Makovec',
];

/** People by letter. */
function People() {
    return (
        <div style={phonePage}>
            <Tabs
                label="People"
                title="PEOPLE"
                items={[
                    {
                        value: 'all',
                        label: 'all',
                        content: (
                            <LongListSelector
                                label="People"
                                items={people}
                                getLabel={(name) => name}
                                onItemClick={open}
                                style={{ height: 660 }}
                            />
                        ),
                    },
                    { value: 'new', label: "what's new", content: '' },
                ]}
            />
        </div>
    );
}

/** The same form in both shapes. */
function Form() {
    const trip = (
        <Stack gap={5}>
            <TextField label="Where to" defaultValue="Copenhagen" />
            <DatePicker label="Leaving on" defaultValue={new Date(2027, 5, 15)} />
            <Select
                label="Travelling by"
                defaultValue="train"
                options={[
                    { value: 'train', label: 'Train' },
                    { value: 'ferry', label: 'Ferry' },
                    { value: 'plane', label: 'Plane' },
                ]}
            />
            <Rating label="How much we want to go" defaultValue={4} />
            <ToggleSwitch label="Remind me" defaultChecked />
        </Stack>
    );
    return (
        <div style={{ padding: 'max(0px, (100vw - 400px) / 12)', paddingBlockStart: 14 }}>
            <Tabs
                label="Trip"
                items={[
                    { value: 'trip', label: 'trip', content: trip },
                    { value: 'people', label: 'people', content: '' },
                    { value: 'costs', label: 'costs', content: '' },
                ]}
            />
        </div>
    );
}

const albums = [
    ['Bankrupt!', 'Phoenix', 2013, 10],
    ['Bloom', 'Beach House', 2012, 10],
    ['El Pintor', 'Interpol', 2014, 10],
    ['If You Leave', 'Daughter', 2013, 10],
    ['Reflektor', 'Arcade Fire', 2013, 13],
].map(([title, artist, year, songs]) => ({ title, artist, year, songs }));

/** A table on a wide screen. */
function Albums() {
    return (
        <div style={{ padding: 20 }}>
            <Table
                caption="Albums"
                columns={[
                    { key: 'title', header: 'Title', sortable: true },
                    { key: 'artist', header: 'Artist', sortable: true },
                    { key: 'year', header: 'Year', sortable: true, align: 'end' },
                    { key: 'songs', header: 'Songs', align: 'end' },
                ]}
                rows={albums}
                getId={(album) => String(album.title)}
                selectable
            />
        </div>
    );
}

const scenes: Record<string, () => ReactNode> = {
    Start,
    Live,
    Mail,
    Settings,
    People,
    Form,
    Albums,
};
const query = new URLSearchParams(location.search);
const Scene = scenes[query.get('scene') ?? 'Start']!;
createRoot(document.getElementById('root')!).render(
    <ThemeProvider
        mode={query.get('mode') === 'light' ? 'light' : 'dark'}
        accent={query.get('accent') ?? 'cobalt'}
        style={{ minBlockSize: '100vh' }}
    >
        <Scene />
    </ThemeProvider>,
);
