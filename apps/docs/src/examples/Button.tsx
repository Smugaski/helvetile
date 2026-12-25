import { AddIcon, Button, HyperlinkButton, Stack } from 'helvetile';
import { useState } from 'react';

/** Variants. Use one primary button for the main action. Phones tilt a button toward the finger. */
export function Variants() {
    return (
        <Stack direction="row" gap={2} wrap>
            <Button variant="primary">Install</Button>
            <Button>Not now</Button>
            <Button variant="danger">Delete</Button>
            <Button icon={<AddIcon />}>Add</Button>
            <Button disabled>Unavailable</Button>
        </Stack>
    );
}

/** Loading. */
export function Loading() {
    const [loading, setLoading] = useState(false);
    const save = () => {
        setLoading(true);
        setTimeout(() => setLoading(false), 2500);
    };
    return (
        <Button variant="primary" loading={loading} onClick={save}>
            Save
        </Button>
    );
}

/** Link that looks like a button. Mark the current one with `aria-current`. */
export function AsLink() {
    return (
        <Stack direction="row" gap={2} wrap>
            <Button href="#week" aria-current="page">
                Week
            </Button>
            <Button href="#month">Month</Button>
        </Stack>
    );
}

/** Link that looks like Metro's hyperlink button. */
export function Hyperlink() {
    return <HyperlinkButton href="https://github.com">Privacy statement</HyperlinkButton>;
}
