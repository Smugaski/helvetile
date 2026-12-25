import {
    Button,
    ContextMenu,
    CopyIcon,
    Menu,
    MenuDivider,
    MenuGroup,
    MenuItem,
    SubMenu,
    Surface,
} from 'helvetile';
import { useState } from 'react';

/** Commands. */
export function Basic() {
    return (
        <Menu trigger={<Button>Options</Button>}>
            <MenuItem icon={<CopyIcon />} shortcut="Ctrl+C">
                Copy
            </MenuItem>
            <SubMenu label="Send to">
                <MenuItem>Phone</MenuItem>
                <MenuItem>Printer</MenuItem>
            </SubMenu>
            <MenuDivider />
            <MenuItem disabled>Move</MenuItem>
        </Menu>
    );
}

/** Choices. */
export function Choices() {
    const [sort, setSort] = useState('date');
    return (
        <Menu trigger={<Button>Sort by {sort}</Button>}>
            <MenuGroup label="Sort by">
                {['date', 'name', 'size'].map((key) => (
                    <MenuItem key={key} checked={sort === key} onSelect={() => setSort(key)}>
                        {key}
                    </MenuItem>
                ))}
            </MenuGroup>
        </Menu>
    );
}

/** Context menu. Right click, press Shift+F10, or hold a finger on it. */
export function Context() {
    return (
        <ContextMenu
            label="Photo"
            menu={
                <>
                    <MenuItem>Open</MenuItem>
                    <MenuItem>Set as background</MenuItem>
                </>
            }
        >
            <Surface tone="chrome" p={8} tabIndex={0} role="group" aria-label="Photo">
                Right click here
            </Surface>
        </ContextMenu>
    );
}
