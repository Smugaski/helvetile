import { Stack, TimePicker } from 'helvetile';

/** A time of day. The value is a string such as 07:30. */
export function Basic() {
    return (
        <Stack gap={4}>
            <TimePicker label="Alarm" defaultValue="07:30" minuteStep={5} hourCycle={12} />
            <TimePicker label="24 hours" defaultValue="18:00" hourCycle={24} />
        </Stack>
    );
}
