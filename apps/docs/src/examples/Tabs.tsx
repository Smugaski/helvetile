import { Tabs } from 'helvetile';

/** Tabs on desktop, a swiping Pivot on phones. */
export function Basic() {
    return (
        <Tabs
            label="Mail"
            items={[
                { value: 'all', label: 'all', content: 'Everything in the inbox.' },
                { value: 'unread', label: 'unread', content: 'Only what you have not read.' },
                { value: 'urgent', label: 'urgent', content: 'Nothing urgent today.' },
                { value: 'later', label: 'later', content: 'Not ready yet.', disabled: true },
            ]}
        />
    );
}
