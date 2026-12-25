import { IconButton, SyncIcon, Tooltip } from 'helvetile';

/** Explains a control. */
export function Basic() {
    return (
        <Tooltip content="Last synced 5 minutes ago">
            <IconButton label="Sync">
                <SyncIcon />
            </IconButton>
        </Tooltip>
    );
}
