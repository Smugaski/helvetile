import { Breadcrumbs } from 'helvetile';

/** Where you are. Phones show only the way back up. */
export function Basic() {
    return (
        <Breadcrumbs
            items={[
                { label: 'Pictures', href: '#pictures' },
                { label: '2025', href: '#2025' },
                { label: 'Summer' },
            ]}
        />
    );
}
