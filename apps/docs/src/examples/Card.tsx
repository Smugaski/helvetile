import { Button, Card, Grid } from 'helvetile';
import { lake, dunes } from '../pictures';

/** With actions, or as one large link. */
export function Basic() {
    return (
        <Grid minColumnWidth={220} gap={4}>
            <Card
                title="Lake house"
                subtitle="4 nights"
                media={<img src={lake} alt="" />}
                actions={<Button variant="primary">Book</Button>}
            >
                Quiet, with a boat.
            </Card>
            <Card
                title="Desert camp"
                subtitle="2 nights"
                media={<img src={dunes} alt="" />}
                href="#camp"
            >
                The whole card is a link.
            </Card>
        </Grid>
    );
}
