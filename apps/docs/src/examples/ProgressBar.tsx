import { ProgressBar, ProgressRing, Stack } from 'helvetile';

/** How much is done. */
export function Known() {
    return (
        <Stack gap={5}>
            <ProgressBar label="Downloading" value={65} />
            <ProgressBar label="Paused download" value={40} status="paused" />
            <ProgressBar label="Failed download" value={25} status="error" />
        </Stack>
    );
}

/** The travelling dots, for when the time is unknown. */
export function Dots() {
    return <ProgressBar label="Connecting" />;
}

/** Ring. */
export function Ring() {
    return (
        <Stack direction="row" gap={6} align="center">
            <ProgressRing label="Loading" size="small" />
            <ProgressRing label="Loading" size="medium" />
            <ProgressRing label="Loading" size="large" />
        </Stack>
    );
}
