import { Field, PasswordField, SearchBox, Stack, TextArea, TextField } from 'helvetile';
import { useState } from 'react';

/** Text fields. */
export function Basic() {
    return (
        <Stack gap={4}>
            <TextField label="Name" placeholder="First and last name" />
            <TextField label="Email" type="email" description="We only use it to reply." required />
            <TextField label="Account" defaultValue="Contoso" disabled />
        </Stack>
    );
}

/** Errors. */
export function Errors() {
    const [value, setValue] = useState('marla@');
    const valid = /^\S+@\S+\.\S+$/.test(value);
    return (
        <TextField
            label="Email"
            value={value}
            onChange={setValue}
            error={!valid && 'Enter a full address, such as name@example.com.'}
        />
    );
}

/** Password. The eye shows the text while it is held. */
export function Password() {
    return <PasswordField label="Password" autoComplete="current-password" />;
}

/** Longer text. */
export function Long() {
    return <TextArea label="Message" autoGrow placeholder="Say something" />;
}

/** Search. */
export function Search() {
    const [query, setQuery] = useState('');
    return (
        <Stack gap={2}>
            <SearchBox aria-label="Search songs" placeholder="Search songs" onSearch={setQuery} />
            {query && <span>Searching for “{query}”</span>}
        </Stack>
    );
}

/** Your own control. Field adds the label, description and error to any input. */
export function Custom() {
    return (
        <Field label="Week" description="Uses the browser's own picker.">
            {(control) => (
                <input type="week" id={control.id} aria-describedby={control.describedBy} />
            )}
        </Field>
    );
}
