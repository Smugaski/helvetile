import { Badge, Stack, WarningIcon } from 'helvetile';

/** Numbers and icons. */
export function Basic() {
    return (
        <Stack direction="row" gap={3} align="center">
            <Badge count={5} label="5 unread" />
            <Badge count={240} label="240 unread" />
            <Badge icon={<WarningIcon />} label="Needs attention" />
        </Stack>
    );
}
