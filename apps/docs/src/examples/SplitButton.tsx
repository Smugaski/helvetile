import { MenuItem, SplitButton, useToast } from 'helvetile';

/** A main action with alternatives. */
export function Basic() {
    const toast = useToast();
    const say = (title: string) => () => void toast.show({ title });
    return (
        <SplitButton
            variant="primary"
            onClick={say('Saved')}
            menuLabel="More ways to save"
            menu={
                <>
                    <MenuItem onSelect={say('Saved a copy')}>Save a copy</MenuItem>
                    <MenuItem onSelect={say('Exported')}>Export</MenuItem>
                </>
            }
        >
            Save
        </SplitButton>
    );
}
