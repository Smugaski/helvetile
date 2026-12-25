import { ListView, Stack, Typography } from 'helvetile';
import { useState } from 'react';

/** Shared data. */
const songs = Array.from({ length: 10000 }, (_, i) => ({ id: `${i}`, title: `Song ${i + 1}` }));

/** Ten thousand rows. Only the ones on screen are drawn. */
export function Long() {
    const [selected, setSelected] = useState<string[]>([]);
    return (
        <Stack gap={2}>
            <ListView
                label="Songs"
                items={songs}
                getId={(song) => song.id}
                renderItem={(song) => song.title}
                itemHeight={40}
                selectionMode="multiple"
                selected={selected}
                onSelectedChange={setSelected}
                style={{ height: 280 }}
            />
            <Typography tone="subtle">{selected.length} selected</Typography>
        </Stack>
    );
}

/** Grid. */
export function Tiled() {
    return (
        <ListView
            label="Albums"
            layout="grid"
            itemWidth={130}
            items={songs.slice(0, 8)}
            getId={(song) => song.id}
            renderItem={(song) => song.title}
            selectionMode="single"
        />
    );
}
