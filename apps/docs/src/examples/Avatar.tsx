import { Avatar, Stack } from 'helvetile';
import { night } from '../pictures';

/** Picture, initials or icon. */
export function Basic() {
    return (
        <Stack direction="row" gap={2} align="center">
            <Avatar name="Marla Harvey" src={night} />
            <Avatar name="Ed Bradley" />
            <Avatar />
            <Avatar name="Ingrid Berg" size={72} />
        </Stack>
    );
}
