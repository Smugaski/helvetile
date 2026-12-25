import { Stack, Surface } from 'helvetile';

/** Tones. Metro has no shadows, so colour alone separates one surface from another. */
export function Tones() {
    return (
        <Stack gap={2}>
            <Surface p={4} bordered>
                Surface, with a border
            </Surface>
            <Surface p={4} tone="chrome">
                Chrome
            </Surface>
            <Surface p={4} tone="accent">
                Accent
            </Surface>
            <Surface p={4} tone="inverse">
                Inverse
            </Surface>
        </Stack>
    );
}
