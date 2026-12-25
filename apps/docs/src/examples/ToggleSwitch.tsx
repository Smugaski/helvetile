import { Stack, ToggleSwitch } from 'helvetile';

/** Settings that apply at once. It can also be dragged. */
export function Basic() {
    return (
        <Stack gap={4}>
            <ToggleSwitch label="Wi-Fi" defaultChecked />
            <ToggleSwitch label="Airplane mode" description="Turns off every radio." />
            <ToggleSwitch label="Location" onLabel="Allowed" offLabel="Blocked" />
        </Stack>
    );
}
