import { Button, List, ListItem, SplitView, Stack } from 'helvetile';
import { useState } from 'react';

/** A pane beside the content. On phones it slides over. */
export function Basic() {
    const [open, setOpen] = useState(false);
    return (
        <SplitView
            open={open}
            onOpenChange={setOpen}
            paneLabel="Folders"
            paneWidth={200}
            pane={
                <List>
                    <ListItem title="Inbox" onClick={() => {}} />
                    <ListItem title="Sent" onClick={() => {}} />
                </List>
            }
        >
            <Stack p={3} align="flex-start">
                <Button onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'} folders</Button>
            </Stack>
        </SplitView>
    );
}
