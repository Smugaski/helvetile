import { DatePicker, Stack } from 'helvetile';

/** Dropdowns on desktop, wheels on phones. */
export function Basic() {
    return (
        <DatePicker label="Date of birth" defaultValue={new Date(1990, 5, 15)} max={new Date()} />
    );
}

/** Other languages. Names and order come from the browser. */
export function Locales() {
    return (
        <Stack gap={4}>
            <DatePicker label="Deutsch" locale="de-DE" defaultValue={new Date(2025, 2, 1)} />
            <DatePicker label="日本語" locale="ja-JP" defaultValue={new Date(2025, 2, 1)} />
        </Stack>
    );
}
