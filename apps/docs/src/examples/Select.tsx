import { Select, type SelectOption } from 'helvetile';

/** Shared data. */
const cities: SelectOption[] = [
    'Amsterdam',
    'Berlin',
    'Copenhagen',
    'Dublin',
    'Helsinki',
    'Lisbon',
    'Madrid',
    'Oslo',
].map((label) => ({ value: label.toLowerCase(), label }));

/** One of many. A dropdown on desktop, and a full-screen list on phones. */
export function Basic() {
    return <Select label="City" options={cities} placeholder="Choose a city" />;
}

/** Short lists. With five options or fewer, the list opens in place on phones. */
export function Short() {
    return (
        <Select
            label="Ringtone"
            defaultValue="bells"
            options={[
                { value: 'bells', label: 'Bells' },
                { value: 'chimes', label: 'Chimes', description: 'Quiet' },
                { value: 'none', label: 'None' },
            ]}
        />
    );
}

/** Several. */
export function Multiple() {
    return <Select multiple label="Cities to follow" options={cities} defaultValue={['oslo']} />;
}
