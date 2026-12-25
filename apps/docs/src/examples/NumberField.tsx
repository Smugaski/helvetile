import { NumberField } from 'helvetile';

/** Limits and steps. */
export function Basic() {
    return (
        <NumberField
            label="Copies"
            defaultValue={1}
            min={1}
            max={99}
            description="Between 1 and 99"
        />
    );
}
