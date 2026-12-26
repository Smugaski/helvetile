import { MosaicTile, Stack } from 'helvetile';
import { dunes, lake, night } from '../pictures';

/** Pictures that turn over one at a time. */
export function Basic() {
    return (
        <Stack direction="row" gap={2.5} wrap>
            <MosaicTile title="Photos" pictures={[lake, dunes, night]} onClick={() => {}} />
            <MosaicTile
                size="wide"
                title="Trips"
                color="teal"
                pictures={[lake, dunes, night]}
                onClick={() => {}}
            />
        </Stack>
    );
}
