import {
    accents,
    Button,
    CalendarIcon,
    LiveTile,
    MailIcon,
    MusicIcon,
    PhoneIcon,
    PictureIcon,
    Stack,
    SunIcon,
    Tile,
    TileGrid,
    TileGroup,
    Typography,
    useTheme,
} from 'helvetile';
import { dunes, lake } from '../pictures';
import { Code } from '../site/Code';
import { DocLink, navigate } from '../site/router';

/** The front page. */
export default function Home() {
    const { setAccent } = useTheme();
    return (
        <>
            <Typography variant="header" as="h1">
                Helvetile
            </Typography>
            <p className="lead">
                React components in Microsoft's Metro design language. Each one has two forms:
                Windows 8.1 on desktop and Windows Phone on small screens. They switch by
                themselves.
            </p>
            <TileGrid className="home-tiles" aria-label="Example tiles">
                <TileGroup columns={8}>
                    <LiveTile
                        size="wide"
                        title="Calendar"
                        faces={[
                            <Agenda key="a" title="Lunch with Marla" time="12:30" />,
                            <Agenda key="b" title="Dentist" time="15:00" />,
                        ]}
                    />
                    <Tile title="Mail" icon={<MailIcon />} count={4} countLabel="4 unread" />
                    <Tile size="small" title="Phone" icon={<PhoneIcon />} />
                    <Tile size="small" title="Music" icon={<MusicIcon />} />
                    <Tile size="small" title="Weather" icon={<SunIcon />} />
                    <Tile size="small" title="Calendar" icon={<CalendarIcon />} />
                    <LiveTile
                        title="Photos"
                        effect="cycle"
                        faces={[
                            <img key="a" src={lake} alt="" />,
                            <img key="b" src={dunes} alt="" />,
                        ]}
                    />
                    <Tile size="wide" title="Pictures" icon={<PictureIcon />} />
                    <Tile title="Your accent" onClick={() => setAccent(nextAccent())} />
                </TileGroup>
            </TileGrid>
            <Stack direction="row" gap={3} wrap>
                <Button variant="primary" onClick={() => navigate('/getting-started')}>
                    Get started
                </Button>
                <Button onClick={() => navigate('/theme-builder')}>Build a theme</Button>
            </Stack>
            <Code source="npm install helvetile" label="Install command" />
            <ul className="facts">
                <li>
                    <strong>Two forms.</strong> A select is a dropdown on desktop and a full-screen
                    list on a phone. Tabs become a Pivot.{' '}
                    <DocLink to="/phones">Phone forms</DocLink>
                </li>
                <li>
                    <strong>Themes.</strong> Dark or light, 20 phone accents or any colour of yours.{' '}
                    <DocLink to="/theming">Theming</DocLink>
                </li>
                <li>
                    <strong>Accessible.</strong> Keyboard, screen readers, reduced motion and high
                    contrast. <DocLink to="/accessibility">Accessibility</DocLink>
                </li>
                <li>
                    <strong>Small.</strong> React is the only dependency. Styles are plain CSS and
                    unused components are left out of your bundle.
                </li>
            </ul>
        </>
    );
}

let turn = 0;

/** Goes through the phone accents in order. */
function nextAccent(): string {
    const names = Object.keys(accents);
    turn = (turn + 1) % names.length;
    return names[turn]!;
}

/** One face of the calendar tile. */
function Agenda({ title, time }: { title: string; time: string }) {
    return (
        <>
            <Typography variant="title" as="span">
                {title}
            </Typography>
            <span>{time}</span>
        </>
    );
}
