import { LongListSelector } from 'helvetile';

/** Shared data. */
const people = [
    'Aaron Painter',
    'Adam Barr',
    'Andrew Dixon',
    'Ben Smith',
    'Carole Poland',
    'Dan Jump',
    'Ed Bradley',
    'Garth Fort',
    'Ingrid Berg',
    'Karen Archer',
    'Marla Harvey',
    'Tina Makovec',
];

/** Press a letter to jump. */
export function Basic() {
    return (
        <LongListSelector
            label="People"
            items={people}
            getLabel={(name) => name}
            onItemClick={() => {}}
            style={{ height: 320 }}
        />
    );
}
