import { Divider, Stack, Typography } from 'helvetile';

/** Between blocks, or between items in a row. */
export function Both() {
    return (
        <Stack gap={3}>
            <Typography>Above</Typography>
            <Divider />
            <Stack direction="row" gap={3}>
                <Typography>Left</Typography>
                <Divider orientation="vertical" />
                <Typography>Right</Typography>
            </Stack>
        </Stack>
    );
}
