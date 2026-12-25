import { Rating, Stack } from 'helvetile';

/** Rate something, or show a rating. */
export function Basic() {
    return (
        <Stack gap={4}>
            <Rating label="Your rating" defaultValue={3} clearable />
            <Rating label="Average rating" value={4.5} readOnly />
        </Stack>
    );
}
