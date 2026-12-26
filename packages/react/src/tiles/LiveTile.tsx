'use client';
import { forwardRef, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx, on, useEvent, useIsoLayoutEffect } from '../internal/util.js';
import { play, prefersReducedMotion } from '../motion/animations.js';
import { chain } from '../motion/tilt-effect.js';
import { useComponentProps } from '../theme/context.js';
import { Tile, type TileProps, type TileSize } from './Tile.js';

/** Whether the page is visible, so tiles rest in background tabs. */
function usePageVisible(): boolean {
    const [visible, setVisible] = useState(true);
    useEffect(() => {
        const update = () => setVisible(!document.hidden);
        update();
        document.addEventListener('visibilitychange', update);
        return () => document.removeEventListener('visibilitychange', update);
    }, []);
    return visible;
}

/** Rests a tile while someone points at it or focuses it, and while the page is hidden. */
function useResting(paused: boolean) {
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const visible = usePageVisible();
    return {
        resting: paused || hovered || focused || !visible,
        handlers: {
            onPointerEnter: () => setHovered(true),
            onPointerLeave: () => setHovered(false),
            onFocus: () => setFocused(true),
            onBlur: () => setFocused(false),
        },
    };
}

/** Props for {@link LiveTile}. */
export interface LiveTileProps extends Omit<
    TileProps,
    'children' | 'icon' | 'count' | 'countLabel'
> {
    /**
     * The faces to turn through. `TileFigure`, `TileText`, `TileChart` and plain images fit. When
     * the text of a face changes, the tile turns to it.
     */
    faces: ReactNode[];
    /** `flip` turns over, `peek` slides up, `cycle` fades between pictures that drift slowly. */
    effect?: 'flip' | 'peek' | 'cycle';
    /** Milliseconds each face stays up. */
    interval?: number;
    /** Holds the current face. */
    paused?: boolean;
}

/**
 * A tile that turns through several faces, and turns over when there is news. It rests while
 * hovered, focused, in a background tab and under reduced motion. Only the face on show is read
 * out, and changes are not announced.
 */
export const LiveTile = forwardRef<HTMLElement, LiveTileProps>(function LiveTile(props, ref) {
    const {
        faces,
        effect = 'flip',
        interval = 6000,
        paused = false,
        className,
        ...rest
    } = useComponentProps('LiveTile', props);
    const [index, setIndex] = useState(0);
    const { resting, handlers } = useResting(paused);
    const box = useRef<HTMLSpanElement>(null);
    // Tiles start at different moments, so a wall of them does not turn at once.
    const wait = useRef(0);
    const running = faces.length > 1 && !resting;
    useEffect(() => {
        if (!running || prefersReducedMotion()) return;
        wait.current ||= Math.random() * interval * 0.5;
        const timer = setTimeout(() => {
            wait.current = 0.001;
            setIndex((i) => (i + 1) % faces.length);
        }, interval + wait.current);
        return () => clearTimeout(timer);
    }, [running, index, interval, faces.length]);
    const current = faces.length ? index % faces.length : 0;

    // Faces are new elements on every render, so their text tells whether there is news.
    const texts = useRef<string[]>(undefined);
    useIsoLayoutEffect(() => {
        const drawn = [...(box.current?.children ?? [])];
        const before = texts.current;
        const now = drawn.map((face) => face.textContent ?? '');
        texts.current = now;
        if (!before || paused) return;
        const isNews = (text: string, i: number) => i < before.length && text !== before[i];
        if (drawn[current] && isNews(now[current]!, current)) {
            play(drawn[current], 'turnOver');
            return;
        }
        const news = now.findIndex(isNews);
        if (news >= 0 && !resting && !prefersReducedMotion()) setIndex(news);
    });
    return (
        <Tile
            {...rest}
            {...handlers}
            {...chain(handlers, rest)}
            ref={ref}
            className={cx('hv-live-tile', className)}
        >
            <span
                ref={box}
                className="hv-tile-faces"
                data-effect={effect}
                data-resting={on(resting)}
            >
                {faces.map((face, i) => (
                    <span
                        key={i}
                        className="hv-tile-face"
                        aria-hidden={i !== current}
                        data-state={faceState(i, current, faces.length)}
                    >
                        {face}
                    </span>
                ))}
            </span>
        </Tile>
    );
});

/** Whether a face is on show, just left, or waits for its turn. */
function faceState(index: number, current: number, count: number) {
    if (index === current) return 'current';
    return index === (current - 1 + count) % count ? 'past' : 'next';
}

/** Columns and rows of each size's mosaic. */
const MOSAIC: Record<TileSize, [columns: number, rows: number]> = {
    small: [2, 2],
    medium: [3, 3],
    wide: [6, 3],
    large: [6, 6],
};

/** Props for {@link MosaicTile}. */
export interface MosaicTileProps extends Omit<
    TileProps,
    'children' | 'icon' | 'count' | 'countLabel' | 'image'
> {
    /**
     * Addresses of the pictures. They are decoration, so `title` has to say what they are. Each
     * shows up once it has loaded.
     */
    pictures: string[];
    /** Milliseconds between two squares turning over. */
    interval?: number;
    /** Holds the squares still. */
    paused?: boolean;
}

/** Loads pictures ahead of time. Gives the ones that are ready, so none is shown half loaded. */
function useLoaded(pictures: string[]): string[] {
    const [loaded, setLoaded] = useState<ReadonlySet<string>>(new Set());
    // Holding on to the images keeps the browser from dropping them again.
    const images = useRef(new Map<string, HTMLImageElement>());
    useEffect(() => {
        for (const src of pictures) {
            if (images.current.has(src)) continue;
            const image = new Image();
            images.current.set(src, image);
            image.src = src;
            image.decode?.().then(
                () => setLoaded((all) => new Set(all).add(src)),
                () => {},
            );
        }
    }, [pictures]);
    return pictures.filter((src) => loaded.has(src));
}

/** The first picture of a square, or -1 for a plain one. Every third is plain, on a diagonal. */
function firstPicture(cell: number, columns: number, count: number): number {
    const plain = (cell + Math.floor(cell / columns)) % 3 === 2;
    return plain || !count ? -1 : cell % count;
}

/** Fills a square with a picture. */
const background = (src: string): CSSProperties =>
    src ? { backgroundImage: `url(${JSON.stringify(src)})` } : {};

/**
 * Small pictures that turn over one at a time, like the People tile of Windows Phone. It rests at
 * the same moments as `LiveTile`.
 */
export const MosaicTile = forwardRef<HTMLElement, MosaicTileProps>(function MosaicTile(props, ref) {
    const {
        pictures,
        interval = 1800,
        paused = false,
        size = 'medium',
        className,
        ...rest
    } = useComponentProps('MosaicTile', props);
    const { resting, handlers } = useResting(paused);
    const box = useRef<HTMLSpanElement>(null);
    const ready = useLoaded(pictures);
    /** Squares that have turned: what they show, and what was there before. Empty is plain. */
    const [turned, setTurned] = useState<Record<number, { now: string; before: string }>>({});
    const last = useRef(-1);
    const [columns, rows] = MOSAIC[size];
    const known = (src = '') => (ready.includes(src) ? src : '');
    const cells = Array.from({ length: columns * rows }, (_, cell) => {
        const first = known(pictures[firstPicture(cell, columns, pictures.length)]);
        const turn = turned[cell];
        return turn
            ? { now: known(turn.now), before: known(turn.before) }
            : { now: first, before: first };
    });
    const turnOne = useEvent(() => {
        const cell = Math.floor(Math.random() * cells.length);
        const { now } = cells[cell]!;
        const any = (from: string[]) => from[Math.floor(Math.random() * from.length)];
        // Pictures that are not up yet go first. A square turns plain when all are.
        const waiting = ready.filter((src) => !cells.some((shown) => shown.now === src));
        const next = any(waiting) ?? (now ? '' : any(ready)!);
        last.current = cell;
        setTurned((all) => ({ ...all, [cell]: { now: next, before: now } }));
    });
    const running = !resting && ready.length > 0;
    useEffect(() => {
        if (!running || prefersReducedMotion()) return;
        const timer = setTimeout(turnOne, interval * (0.5 + Math.random()));
        return () => clearTimeout(timer);
    }, [running, interval, turned, turnOne]);
    useEffect(() => {
        const square = box.current?.children[last.current]?.firstElementChild;
        if (square) play(square, 'turnOver');
    }, [turned]);
    return (
        <Tile
            {...rest}
            {...handlers}
            {...chain(handlers, rest)}
            ref={ref}
            size={size}
            className={cx('hv-mosaic-tile', className)}
        >
            <span
                ref={box}
                className="hv-tile-mosaic"
                aria-hidden="true"
                style={{ '--hv-mosaic': columns } as CSSProperties}
            >
                {cells.map(({ now, before }, cell) => (
                    <span
                        key={cell}
                        style={
                            {
                                '--hv-shade': `${(cell * 7) % 24}%`,
                                ...background(before),
                            } as CSSProperties
                        }
                    >
                        <span className="hv-tile-square" style={background(now)} />
                    </span>
                ))}
            </span>
        </Tile>
    );
});
