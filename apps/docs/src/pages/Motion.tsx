import { animate, animations, Grid, Tile, Typography, type AnimationName } from 'helvetile';
import { Code } from '../site/Code';
import { DocLink } from '../site/router';

/** The animation library. */
export default function Motion() {
    return (
        <>
            <Typography variant="header" as="h1">
                Motion
            </Typography>
            <p className="lead">
                Metro moves quickly at first and settles slowly. These are the Windows and Windows
                Phone animations, with their original timings.
            </p>
            <p>Press a tile to play its animation.</p>
            <Grid minColumnWidth={150} gap={2.5}>
                {(Object.keys(animations) as AnimationName[]).map((name) => (
                    <Tile
                        key={name}
                        className="motion-tile"
                        title={name}
                        onClick={(e) => {
                            const el = e.currentTarget;
                            void animate(el, name);
                        }}
                    />
                ))}
            </Grid>
            <h2>In your app</h2>
            <p>
                Use <DocLink to="/components/transition">Transition</DocLink> for things that appear
                and disappear, and <code>PageTransition</code> between pages. For anything else,
                call <code>animate</code>.
            </p>
            <Code
                label="Animating an element"
                source={`
import { animate } from 'helvetile';

await animate(element, 'turnstileForwardOut');`}
            />
            <h2>Faster, slower or off</h2>
            <p>
                <code>motion.scale</code> in the theme multiplies the length of every CSS
                transition, and 0 turns them off. When the device asks for reduced motion, nothing
                moves.
            </p>
        </>
    );
}
