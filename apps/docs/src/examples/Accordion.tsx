import { Accordion, Checkbox, Expander, SettingsIcon } from 'helvetile';

/** Sections, one open at a time. */
export function Basic() {
    return (
        <Accordion
            defaultValue={['delivery']}
            items={[
                { id: 'delivery', title: 'Delivery', content: 'Two to four working days.' },
                { id: 'returns', title: 'Returns', content: 'Within 30 days, free of charge.' },
                { id: 'help', title: 'Help', content: 'Write to us at any time.' },
            ]}
        />
    );
}

/** A single section. */
export function Single() {
    return (
        <Expander title="Advanced" description="Rarely needed" icon={<SettingsIcon />}>
            <Checkbox>Write a log</Checkbox>
        </Expander>
    );
}
