import { screen } from '@testing-library/react';
import { AddIcon, Box, Divider, Grid, Link, Stack, Surface, Typography } from '../index.js';
import { itBehavesLikeAComponent, renderHv } from '../test/harness.js';

itBehavesLikeAComponent('Typography', <Typography variant="header">Hello</Typography>);
itBehavesLikeAComponent('Link', <Link href="#">Go</Link>);
itBehavesLikeAComponent('Stack', <Stack>x</Stack>);
itBehavesLikeAComponent('Grid', <Grid>x</Grid>);
itBehavesLikeAComponent('Box', <Box p={2}>x</Box>);
itBehavesLikeAComponent('Surface', <Surface tone="accent">x</Surface>);
itBehavesLikeAComponent('Divider', <Divider />);
itBehavesLikeAComponent('Icon', <AddIcon label="Add" />);

it('headers are h1, and `as` overrides', () => {
    renderHv(
        <>
            <Typography variant="header">A</Typography>
            <Typography variant="header" as="h2">
                B
            </Typography>
        </>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('A');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('B');
});
it('icons are decorative unless labelled', () => {
    const { container } = renderHv(
        <>
            <AddIcon />
            <AddIcon label="Add" />
        </>,
    );
    expect(container.querySelectorAll('svg')[0]).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('img', { name: 'Add' })).toBeInTheDocument();
});
it('spacing follows the theme scale and the platform', () => {
    renderHv(
        <Stack data-testid="s" gap={{ desktop: 4, phone: 2 }}>
            x
        </Stack>,
        { platform: 'phone' },
    );
    expect(screen.getByTestId('s').style.gap).toBe('calc(var(--hv-space) * 2)');
});
