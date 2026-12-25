import { PinIcon, Stack, ToggleButton } from 'helvetile';

/** On and off. */
export function Basic() {
    return (
        <Stack direction="row" gap={2} wrap>
            <ToggleButton defaultPressed>Shuffle</ToggleButton>
            <ToggleButton>Repeat</ToggleButton>
            <ToggleButton icon={<PinIcon />}>Pin</ToggleButton>
        </Stack>
    );
}
