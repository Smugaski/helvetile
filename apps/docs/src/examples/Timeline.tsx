import { CheckIcon, Timeline } from 'helvetile';

/** Events in order. */
export function Basic() {
    return (
        <Timeline
            items={[
                { time: '09:10', title: 'Ordered', icon: <CheckIcon /> },
                { time: '13:45', title: 'Packed', description: 'Two boxes', icon: <CheckIcon /> },
                { time: 'Now', title: 'On its way', current: true },
                { title: 'Delivered' },
            ]}
        />
    );
}
