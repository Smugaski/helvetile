import { FlipView } from 'helvetile';
import { lake, dunes, night } from '../pictures';

/** One picture at a time. Phones hide the arrows and swipe. */
export function Basic() {
    return (
        <FlipView label="Photos" loop>
            <img src={lake} alt="A lake below mountains" />
            <img src={dunes} alt="Dunes at sunset" />
            <img src={night} alt="Hills under a full moon" />
        </FlipView>
    );
}
