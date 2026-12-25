import { Checkbox, Stack } from 'helvetile';
import { useState } from 'react';

/** Checkboxes. */
export function Basic() {
    return (
        <Stack gap={2}>
            <Checkbox defaultChecked>Send me the newsletter</Checkbox>
            <Checkbox description="You can change this later.">Share usage data</Checkbox>
            <Checkbox disabled>Not available</Checkbox>
        </Stack>
    );
}

/** A parent of several boxes. It shows a mixed state when only some are ticked. */
export function Mixed() {
    const [days, setDays] = useState({ Saturday: true, Sunday: false });
    const values = Object.values(days);
    const all = values.every(Boolean);
    return (
        <Stack gap={2}>
            <Checkbox
                checked={all}
                indeterminate={!all && values.some(Boolean)}
                onChange={() => setDays({ Saturday: !all, Sunday: !all })}
            >
                Weekend
            </Checkbox>
            {Object.entries(days).map(([day, checked]) => (
                <Checkbox
                    key={day}
                    checked={checked}
                    onChange={(next) => setDays({ ...days, [day]: next })}
                >
                    {day}
                </Checkbox>
            ))}
        </Stack>
    );
}
