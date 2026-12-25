import { Skeleton, Stack } from 'helvetile';

/** Holds the place of content that is loading. */
export function Basic() {
    return (
        <Stack direction="row" gap={3} aria-busy>
            <Skeleton width={56} height={56} />
            <Stack gap={2}>
                <Skeleton width={180} height={18} />
                <Skeleton width={120} height={14} />
            </Stack>
        </Stack>
    );
}
