import {
    Button,
    CharmsBar,
    HomeIcon,
    SearchIcon,
    SettingsIcon,
    ShareIcon,
    useToast,
} from 'helvetile';
import { useState } from 'react';

/** App-wide commands. */
export function Basic() {
    const [open, setOpen] = useState(false);
    const toast = useToast();
    return (
        <>
            <Button onClick={() => setOpen(true)}>Show charms</Button>
            <CharmsBar
                open={open}
                onOpenChange={setOpen}
                onSelect={(id) => {
                    setOpen(false);
                    toast.show({ title: `You chose ${id}` });
                }}
                items={[
                    { id: 'search', label: 'Search', icon: <SearchIcon /> },
                    { id: 'share', label: 'Share', icon: <ShareIcon /> },
                    { id: 'start', label: 'Start', icon: <HomeIcon /> },
                    { id: 'settings', label: 'Settings', icon: <SettingsIcon /> },
                ]}
            />
        </>
    );
}
