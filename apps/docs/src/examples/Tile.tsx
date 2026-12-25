import { MailIcon, MapIcon, PhoneIcon, Stack, SunIcon, Tile } from 'helvetile';
import { lake } from '../pictures';

/** Sizes. */
export function Sizes() {
    return (
        <Stack direction="row" gap={2.5} wrap align="flex-start">
            <Tile size="small" title="Phone" icon={<PhoneIcon />} onClick={() => {}} />
            <Tile
                title="Mail"
                icon={<MailIcon />}
                count={4}
                countLabel="4 unread"
                onClick={() => {}}
            />
            <Tile size="wide" title="Maps" icon={<MapIcon />} onClick={() => {}} />
        </Stack>
    );
}

/** Colours and pictures. */
export function Colours() {
    return (
        <Stack direction="row" gap={2.5} wrap>
            <Tile title="Weather" color="amber" icon={<SunIcon />} onClick={() => {}} />
            <Tile title="Your colour" color="#5b2c6f" onClick={() => {}} />
            <Tile title="Lake" image={lake} onClick={() => {}} />
        </Stack>
    );
}
