import { HomeIcon, MusicIcon, NavBar, SettingsIcon } from 'helvetile';

/** Links to the main pages. On phones they move behind a button. */
export function Basic() {
    return (
        <NavBar
            brand="Contoso Music"
            items={[
                { id: 'home', label: 'Home', icon: <HomeIcon />, href: '#home', current: true },
                { id: 'albums', label: 'Albums', icon: <MusicIcon />, href: '#albums' },
                { id: 'settings', label: 'Settings', icon: <SettingsIcon />, href: '#settings' },
            ]}
        />
    );
}
