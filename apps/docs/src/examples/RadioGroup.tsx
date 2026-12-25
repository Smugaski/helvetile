import { Radio, RadioGroup } from 'helvetile';

/** One of a few. */
export function Basic() {
    return (
        <RadioGroup label="Download over" defaultValue="wifi">
            <Radio value="wifi">Wi-Fi only</Radio>
            <Radio value="any">Wi-Fi and mobile data</Radio>
            <Radio value="never" disabled>
                Never
            </Radio>
        </RadioGroup>
    );
}
