import { Button, LiveTile, Stack, TileChart, TileFigure, TileText } from 'helvetile';
import { useState } from 'react';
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

/** Ready-made faces: a number, some text and a small chart. */
export function Faces() {
    return (
        <LiveTile
            size="wide"
            title="Mail"
            interval={3000}
            onClick={() => {}}
            faces={[
                <TileFigure key="count" value={8} label="unread" />,
                <TileText
                    key="latest"
                    title="Marla Harvey"
                    lines={['Website updates', 'Here are the pages we spoke about.']}
                />,
                <TileChart key="week" label="Letters this week" values={[4, 9, 6, 12, 3, 5, 8]} />,
            ]}
        />
    );
}

/** News. The tile turns over when its text changes. */
export function News() {
    const [count, setCount] = useState(3);
    return (
        <Stack gap={2.5} align="flex-start">
            <LiveTile
                title="Messages"
                color="crimson"
                onClick={() => {}}
                faces={[<TileFigure key="count" value={count} label="new" />]}
            />
            <Button onClick={() => setCount(count + 1)}>Receive a message</Button>
        </Stack>
    );
}
