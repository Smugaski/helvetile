import { Button, Flyout, Stack, Typography } from 'helvetile';

/** A small panel beside its button. */
export function Basic() {
    return (
        <Flyout label="Empty the basket" trigger={<Button>Empty basket</Button>}>
            {(close) => (
                <Stack gap={3}>
                    <Typography>Every item will be removed.</Typography>
                    <Button variant="primary" onClick={close}>
                        Empty it
                    </Button>
                </Stack>
            )}
        </Flyout>
    );
}
