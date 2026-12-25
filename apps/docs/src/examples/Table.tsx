import { Table, type TableColumn } from 'helvetile';

/** Shape of a row. */
interface Album {
    title: string;
    artist: string;
    year: number;
    songs: number;
}

/** Shared data. */
const albums: Album[] = [
    { title: 'Bankrupt!', artist: 'Phoenix', year: 2013, songs: 10 },
    { title: 'If You Leave', artist: 'Daughter', year: 2013, songs: 10 },
    { title: 'Bloom', artist: 'Beach House', year: 2012, songs: 10 },
    { title: 'Reflektor', artist: 'Arcade Fire', year: 2013, songs: 13 },
    { title: 'El Pintor', artist: 'Interpol', year: 2014, songs: 10 },
];

/** Shared data. */
const columns: TableColumn<Album>[] = [
    { key: 'title', header: 'Title', sortable: true },
    { key: 'artist', header: 'Artist', sortable: true },
    { key: 'year', header: 'Year', sortable: true, align: 'end' },
    { key: 'songs', header: 'Songs', sortable: true, align: 'end' },
];

/** Sorting, selection and pages. On phones each row becomes a record. */
export function Full() {
    return (
        <Table
            caption="Albums"
            columns={columns}
            rows={albums}
            getId={(album) => album.title}
            selectable
            pageSize={3}
        />
    );
}
