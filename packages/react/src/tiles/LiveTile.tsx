'use client';
import { forwardRef, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx, on, useIsoLayoutEffect } from '../internal/util.js';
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
    /** Addresses of the pictures. They are decoration, so `title` has to say what they are. */
    pictures: string[];
    /** Milliseconds between two squares turning over. */
    interval?: number;
    /** Holds the squares still. */
    paused?: boolean;
}

/** The first picture of a square, or -1 for a plain one. Every third is plain, on a diagonal. */
function firstPicture(cell: number, columns: number, count: number): number {
    const plain = (cell + Math.floor(cell / columns)) % 3 === 2;
    return plain || !count ? -1 : cell % count;
}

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
    /** Squares that have turned, with their picture or -1. */
    const [turned, setTurned] = useState<Record<number, number>>({});
    const last = useRef(-1);
    const [columns, rows] = MOSAIC[size];
    const count = pictures.length;
    const cells = Array.from({ length: columns * rows }, (_, cell) => {
        const picture = turned[cell] ?? firstPicture(cell, columns, count);
        return picture < count ? picture : -1;
    });
    const shown = cells.join();
    useEffect(() => {
        if (resting || !count || prefersReducedMotion()) return;
        const timer = setTimeout(
            () => {
                const now = shown.split(',').map(Number);
                const cell = Math.floor(Math.random() * now.length);
                // Pictures that are not up yet go first. A square turns plain when all are.
                const waiting = pictures.map((_, i) => i).filter((i) => !now.includes(i));
                const next = waiting[Math.floor(Math.random() * waiting.length)];
                const other = now[cell] === -1 ? Math.floor(Math.random() * count) : -1;
                last.current = cell;
                setTurned((all) => ({ ...all, [cell]: next ?? other }));
            },
            interval * (0.5 + Math.random()),
        );
        return () => clearTimeout(timer);
    }, [resting, count, pictures, interval, shown]);
    useEffect(() => {
        const cell = box.current?.children[last.current];
        if (cell) play(cell, 'turnOver');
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
                {cells.map((picture, cell) => (
                    <span
                        key={cell}
                        style={
                            {
                                '--hv-shade': `${(cell * 7) % 24}%`,
                                backgroundImage:
                                    picture < 0
                                        ? undefined
                                        : `url(${JSON.stringify(pictures[picture])})`,
                            } as CSSProperties
                        }
                    />
                ))}
            </span>
        </Tile>
    );
});
