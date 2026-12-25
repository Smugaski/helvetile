import {
    CalendarIcon,
    CameraIcon,
    GlobeIcon,
    LiveTile,
    MailIcon,
    MapIcon,
    MessageIcon,
    MusicIcon,
    PeopleIcon,
    PhoneIcon,
    SettingsIcon,
    Tile,
    TileGrid,
    TileGroup,
    Typography,
} from 'helvetile';
import { useState, type ReactElement } from 'react';
import { dunes, lake, night } from '../pictures';

const open = () => {};
const tiles: ReactElement[] = [
    <Tile
        key="phone"
        title="Phone"
        icon={<PhoneIcon />}
        count={2}
        countLabel="2 missed calls"
        onClick={open}
    />,
    <Tile key="people" title="People" icon={<PeopleIcon />} onClick={open} />,
    <Tile
        key="messages"
        title="Messages"
        icon={<MessageIcon />}
        count={3}
        countLabel="3 new"
        onClick={open}
    />,
    <Tile
        key="mail"
        title="Mail"
        icon={<MailIcon />}
        count={8}
        countLabel="8 unread"
        onClick={open}
    />,
    <LiveTile
        key="calendar"
        size="wide"
        title="Calendar"
        onClick={open}
        faces={[
            <Typography key="a" variant="title" as="span">
                Lunch with Marla, 12:30
            </Typography>,
            <Typography key="b" variant="title" as="span">
                Dentist, 15:00
            </Typography>,
        ]}
    />,
    <Tile key="web" size="small" title="Web" icon={<GlobeIcon />} onClick={open} />,
    <Tile key="camera" size="small" title="Camera" icon={<CameraIcon />} onClick={open} />,
    <Tile key="maps" size="small" title="Maps" icon={<MapIcon />} onClick={open} />,
    <Tile key="settings" size="small" title="Settings" icon={<SettingsIcon />} onClick={open} />,
    <Tile key="music" title="Music" icon={<MusicIcon />} onClick={open} />,
    <LiveTile
        key="photos"
        size="wide"
        title="Photos"
        effect="cycle"
        onClick={open}
        faces={[lake, dunes, night].map((src) => (
            <img key={src} src={src} alt="" />
        ))}
    />,
    <Tile key="date" title="Agenda" icon={<CalendarIcon />} onClick={open} />,
];

/** A Start screen whose tiles can be moved. */
export default function DemoStart() {
    const [order, setOrder] = useState(tiles.map((tile) => String(tile.key)));
    return (
        <>
            <Typography variant="header" as="h1">
                Start
            </Typography>
            <TileGrid>
                <TileGroup columns={8} onReorder={setOrder}>
                    {order.map((key) => tiles.find((tile) => tile.key === key))}
                </TileGroup>
            </TileGrid>
        </>
    );
}
