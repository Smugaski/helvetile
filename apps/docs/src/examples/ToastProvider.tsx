import { Button, MailIcon, Stack, useToast } from 'helvetile';

/** Show a toast. useToast needs a ToastProvider around the app. */
export function Basic() {
    const toast = useToast();
    return (
        <Stack direction="row" gap={2} wrap>
            <Button
                onClick={() =>
                    toast.show({
                        title: 'Marla Harvey',
                        message: 'Are we still on for lunch?',
                        icon: <MailIcon />,
                    })
                }
            >
                New message
            </Button>
            <Button
                onClick={() =>
                    toast.show({ title: 'Could not send', severity: 'error', duration: 10000 })
                }
            >
                Error
            </Button>
            <Button
                onClick={() =>
                    toast.show({
                        title: 'Photo deleted',
                        action: (
                            <Button onClick={() => toast.show({ title: 'Restored' })}>Undo</Button>
                        ),
                    })
                }
            >
                With an action
            </Button>
        </Stack>
    );
}
