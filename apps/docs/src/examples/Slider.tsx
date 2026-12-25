import { Slider, Stack } from 'helvetile';

/** Pick a value from a range. */
export function Basic() {
    return (
        <Stack gap={4}>
            <Slider label="Volume" defaultValue={40} showValue />
            <Slider
                label="Brightness"
                defaultValue={60}
                step={10}
                formatValue={(value) => `${value}%`}
                showValue
            />
            <Slider label="Balance" defaultValue={50} disabled />
        </Stack>
    );
}

/** Vertical. */
export function Vertical() {
    return <Slider label="Bass" orientation="vertical" defaultValue={30} />;
}
