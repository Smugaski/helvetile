import {
    AddIcon,
    AppBar,
    CopyIcon,
    CutIcon,
    DeleteIcon,
    EditIcon,
    PasteIcon,
    ShareIcon,
    ToolBar,
    type Command,
} from 'helvetile';

/** Shared data. */
const commands: Command[] = [
    { id: 'add', label: 'Add', icon: <AddIcon /> },
    { id: 'edit', label: 'Edit', icon: <EditIcon /> },
    { id: 'share', label: 'Share', icon: <ShareIcon /> },
    { id: 'delete', label: 'Delete', icon: <DeleteIcon /> },
];

/** Commands for the page. Phones show four icons, and the dots show their names and the rest. */
export function Basic() {
    return (
        <AppBar
            commands={commands}
            secondaryCommands={[
                { id: 'select', label: 'Select all' },
                { id: 'settings', label: 'Settings' },
            ]}
        />
    );
}

/** Tool bar. Commands that do not fit move into a menu. */
export function Tools() {
    return (
        <ToolBar
            commands={[
                ...commands,
                { id: 'cut', label: 'Cut', icon: <CutIcon /> },
                { id: 'copy', label: 'Copy', icon: <CopyIcon /> },
                { id: 'paste', label: 'Paste', icon: <PasteIcon /> },
            ]}
        />
    );
}
