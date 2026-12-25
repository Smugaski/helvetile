import { Button, Stack } from 'helvetile';

/** A row on desktop, a column on phones. Any layout prop can take a value for each platform. */
export function Responsive() {
    return (
        <Stack direction={{ desktop: 'row', phone: 'column' }} gap={3}>
            <Button variant="primary">Save</Button>
            <Button>Save a copy</Button>
            <Button>Cancel</Button>
        </Stack>
    );
}
