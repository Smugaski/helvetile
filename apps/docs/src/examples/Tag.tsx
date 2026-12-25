import { Stack, Tag } from 'helvetile';
import { useState } from 'react';

/** Labels and filters. */
export function Basic() {
    const [filters, setFilters] = useState(['Rock', 'Jazz', 'Live']);
    return (
        <Stack direction="row" gap={2} wrap>
            <Tag accent>New</Tag>
            {filters.map((name) => (
                <Tag key={name} onRemove={() => setFilters(filters.filter((f) => f !== name))}>
                    {name}
                </Tag>
            ))}
        </Stack>
    );
}
