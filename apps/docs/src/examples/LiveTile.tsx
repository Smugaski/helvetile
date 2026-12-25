import { LiveTile, Stack } from 'helvetile';
import { lake, dunes } from '../pictures';

/** Ways to turn. */
export function Effects() {
    return (
        <Stack direction="row" gap={2.5} wrap>
            <LiveTile
                title="Flip"
                onClick={() => {}}
                interval={3000}
                faces={['Lunch with Marla, 12:30', 'Dentist, 15:00']}
            />
            <LiveTile
                title="Peek"
                effect="peek"
                color="teal"
                onClick={() => {}}
                interval={4000}
                faces={['8° and cloudy', 'Rain after 18:00']}
            />
            <LiveTile
                title="Cycle"
                effect="cycle"
                color="mauve"
                onClick={() => {}}
                interval={5000}
                faces={[
                    <img key="lake" src={lake} alt="" />,
                    <img key="dunes" src={dunes} alt="" />,
                ]}
            />
        </Stack>
    );
}
