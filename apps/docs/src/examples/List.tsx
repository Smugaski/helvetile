import { Avatar, List, ListItem, SettingsIcon, ToggleSwitch } from 'helvetile';

/** Rows that open something. */
export function Links() {
    return (
        <List>
            <ListItem
                href="#marla"
                start={<Avatar name="Marla Harvey" decorative />}
                title="Marla Harvey"
                description="Website updates"
                end="8:30"
            />
            <ListItem
                href="#ed"
                start={<Avatar name="Ed Bradley" decorative />}
                title="Ed Bradley"
                description="Lunch?"
                end="Mon"
            />
        </List>
    );
}

/** Rows with a control. */
export function Controls() {
    return (
        <List>
            <ListItem
                start={<SettingsIcon />}
                title="Automatic updates"
                end={<ToggleSwitch aria-label="Automatic updates" defaultChecked />}
            />
        </List>
    );
}
