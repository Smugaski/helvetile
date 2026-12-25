import { Link, Stack, Typography } from 'helvetile';

/** Type ramp. The sizes change with the platform, so the same markup reads well on both. */
export function Ramp() {
    return (
        <Stack gap={2}>
            <Typography variant="header" as="p">
                Header
            </Typography>
            <Typography variant="subheader" as="p">
                Subheader
            </Typography>
            <Typography variant="title" as="p">
                Title
            </Typography>
            <Typography variant="subtitle" as="p">
                Subtitle
            </Typography>
            <Typography>Body text for reading.</Typography>
            <Typography variant="caption">Caption</Typography>
        </Stack>
    );
}

/** Tones and links. */
export function Tones() {
    return (
        <Stack gap={1}>
            <Typography tone="subtle">Subtle, for less important text</Typography>
            <Typography tone="accent">Accent, always readable on the background</Typography>
            <Typography tone="error">Error</Typography>
            <Typography>
                Text with{' '}
                <Link href="https://en.wikipedia.org/wiki/Metro_(design_language)">a link</Link>.
            </Typography>
        </Stack>
    );
}
