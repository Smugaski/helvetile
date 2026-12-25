import { Button, SettingsFlyout, Stack, ToggleSwitch } from 'helvetile';
import { useState } from 'react';

/** Settings at the edge of the window. On phones it fills the screen. */
export function Basic() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button onClick={() => setOpen(true)}>Settings</Button>
            <SettingsFlyout title="Sound" open={open} onOpenChange={setOpen}>
                <Stack gap={4}>
                    <ToggleSwitch label="Key press" defaultChecked />
                    <ToggleSwitch label="Lock and unlock" />
                </Stack>
            </SettingsFlyout>
        </>
    );
}
