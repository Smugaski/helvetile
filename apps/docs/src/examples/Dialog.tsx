import { Button, Dialog, TextField, useMessage, useToast } from 'helvetile';
import { useState } from 'react';

/** A band across the window. On phones it drops from the top. */
export function Basic() {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    return (
        <>
            <Button onClick={() => setOpen(true)}>Rename</Button>
            <Dialog
                open={open}
                onOpenChange={setOpen}
                title="Rename this playlist"
                actions={
                    <>
                        <Button variant="primary" onClick={close}>
                            Rename
                        </Button>
                        <Button onClick={close}>Cancel</Button>
                    </>
                }
            >
                <TextField label="Name" defaultValue="Road trip" />
            </Dialog>
        </>
    );
}

/** Ask a question. useMessage needs a MessageProvider around the app. */
export function Message() {
    const message = useMessage();
    const toast = useToast();
    const ask = async () => {
        const answer = await message({
            title: 'Delete 3 photos?',
            message: 'They cannot be recovered.',
            actions: [
                { id: 'delete', label: 'Delete', danger: true },
                { id: 'cancel', label: 'Cancel' },
            ],
            cancelId: 'cancel',
        });
        toast.show({ title: answer === 'delete' ? 'Deleted' : 'Kept' });
    };
    return <Button onClick={ask}>Delete photos</Button>;
}
