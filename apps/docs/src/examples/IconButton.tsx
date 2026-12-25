import { BackButton, DeleteIcon, EditIcon, IconButton, ShareIcon, Stack } from 'helvetile';

/** The ringed icon of Windows app bars. */
export function Shapes() {
    return (
        <Stack direction="row" gap={3} align="center" wrap>
            <IconButton label="Edit">
                <EditIcon />
            </IconButton>
            <IconButton label="Share" shape="square">
                <ShareIcon />
            </IconButton>
            <IconButton label="Delete" shape="plain">
                <DeleteIcon />
            </IconButton>
            <IconButton label="Edit" size="small">
                <EditIcon />
            </IconButton>
            <IconButton label="Edit" disabled>
                <EditIcon />
            </IconButton>
        </Stack>
    );
}

/** Back button. */
export function Back() {
    return <BackButton onClick={() => {}} />;
}
