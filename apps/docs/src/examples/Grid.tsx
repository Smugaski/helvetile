import { Grid, Surface } from 'helvetile';

/** As many columns as fit. */
export function Fit() {
    return (
        <Grid minColumnWidth={140} gap={2}>
            {['One', 'Two', 'Three', 'Four', 'Five', 'Six'].map((name) => (
                <Surface key={name} tone="chrome" p={4}>
                    {name}
                </Surface>
            ))}
        </Grid>
    );
}

/** A set number of columns for each platform. */
export function Columns() {
    return (
        <Grid columns={{ desktop: 3, phone: 1 }} gap={2}>
            <Surface tone="accent" p={4}>
                First
            </Surface>
            <Surface tone="accent" p={4}>
                Second
            </Surface>
            <Surface tone="accent" p={4}>
                Third
            </Surface>
        </Grid>
    );
}
