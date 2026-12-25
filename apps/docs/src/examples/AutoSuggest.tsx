import { AutoSuggest } from 'helvetile';

/** Shared data. */
const artists = ['Arcade Fire', 'Beach House', 'Daft Punk', 'Daughter', 'Interpol', 'Phoenix'];

/** Suggestions while typing. Try the letter d. The function may also return a promise. */
export function Basic() {
    return (
        <AutoSuggest
            label="Artist"
            getSuggestions={(query) =>
                artists.filter((a) => a.toLowerCase().includes(query.toLowerCase()))
            }
        />
    );
}
