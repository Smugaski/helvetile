import { Button, PageTransition, Stack, Surface, Tilt, Transition, Typography } from 'helvetile';
import { useState } from 'react';

/** Enter and leave. The element stays until its exit has finished. */
export function Basic() {
    const [open, setOpen] = useState(true);
    return (
        <Stack gap={3} align="flex-start">
            <Button onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'}</Button>
            <Transition in={open} enter="swivelIn" exit="swivelOut">
                <Surface tone="accent" p={6}>
                    Swivel
                </Surface>
            </Transition>
        </Stack>
    );
}

/** Pages. The turnstile of Windows Phone. */
export function Pages() {
    const [page, setPage] = useState(1);
    return (
        <Stack gap={3} align="flex-start">
            <Button onClick={() => setPage(page + 1)}>Next page</Button>
            <PageTransition transitionKey={page} name="turnstileForwardIn">
                <Typography variant="header" as="p">
                    Page {page}
                </Typography>
            </PageTransition>
        </Stack>
    );
}

/** Tilt. Press near an edge. */
export function Press() {
    return (
        <Tilt>
            <Surface tone="accent" p={10}>
                Press me
            </Surface>
        </Tilt>
    );
}
