import { Button, MessageBar, Stack } from 'helvetile';
import { useState } from 'react';

/** Kinds of message. */
export function Severities() {
    return (
        <Stack gap={2}>
            <MessageBar title="Update ready">Restart to finish.</MessageBar>
            <MessageBar severity="success" title="Saved" />
            <MessageBar severity="warning" title="Storage is almost full" />
            <MessageBar severity="error" title="No connection" actions={<Button>Try again</Button>}>
                Check your network.
            </MessageBar>
        </Stack>
    );
}

/** One that can be closed. */
export function Closable() {
    const [open, setOpen] = useState(true);
    if (!open) return <Button onClick={() => setOpen(true)}>Show it again</Button>;
    return <MessageBar title="New: live tiles" onDismiss={() => setOpen(false)} />;
}
