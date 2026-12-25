import { Button, Stack, Stepper } from 'helvetile';
import { useState } from 'react';

/** Progress through a task. */
export function Basic() {
    const [active, setActive] = useState(1);
    return (
        <Stack gap={5}>
            <Stepper
                active={active}
                onStepClick={setActive}
                steps={[
                    { label: 'Account' },
                    { label: 'Address', description: 'For delivery' },
                    { label: 'Payment' },
                ]}
            />
            <Stack direction="row" gap={2}>
                <Button disabled={active === 0} onClick={() => setActive(active - 1)}>
                    Back
                </Button>
                <Button
                    variant="primary"
                    disabled={active === 2}
                    onClick={() => setActive(active + 1)}
                >
                    Next
                </Button>
            </Stack>
        </Stack>
    );
}
