'use client';
import {
    Children,
    createContext,
    cloneElement,
    createElement,
    forwardRef,
    isValidElement,
    useContext,
    useEffect,
    useRef,
    useState,
    type CSSProperties,
    type HTMLAttributes,
    type KeyboardEvent,
    type MouseEventHandler,
    type PointerEvent,
    type ReactElement,
    type ReactNode,
} from 'react';
import { accents, resolveAccent, type AccentName } from '../theme/accents.js';
import { pickForeground } from '../theme/color.js';
import { claimMove } from '../internal/swipe.js';
import { cx, on, useDomId, useMergedRef, type BaseProps, isRtl } from '../internal/util.js';
import { prefersReducedMotion } from '../motion/animations.js';
import { chain, tiltHandlers } from '../motion/tilt-effect.js';
import { useComponentProps, usePlatform } from '../theme/context.js';

/** Tile sizes, in the names Windows 8.1 used. */
export type TileSize = 'small' | 'medium' | 'wide' | 'large';

/** Props shared by {@link Tile} and {@link LiveTile}. */
export interface TileProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'color'>, BaseProps {
    /** Small and medium are square, wide is two mediums across, and large is two by two. */
    size?: TileSize;
    /** Name at the bottom of the tile. Small tiles hide it but still speak it. */
    title?: string;
    /** Icon in the middle. */
    icon?: ReactNode;
    /** Number beside the icon. */
    count?: number;
    /** Text for the number, for screen readers, such as "2 missed calls". */
    countLabel?: string;
    /** Accent name or hex colour. Defaults to the theme's accent. */
    color?: AccentName | (string & {});
    /** Picture that fills the tile. The title gets a dark strip so it stays readable. */
    image?: string;
    /** Makes the tile a link. */
    href?: string;
    /** Makes the tile a button. */
    onClick?: MouseEventHandler<HTMLElement>;
    /** Greys it out and stops it from being pressed. */
    disabled?: boolean;
    /** Custom content, in place of the icon and number. */
    children?: ReactNode;
}

/** Works out a tile's own colours when it does not use the theme's accent. */
function tileColors(color: string | undefined): CSSProperties {
    if (!color) return {};
    const known = resolveAccent(color);
    const solid = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(known) ? known : accents.cobalt;
    return {
        '--hv-tile': solid,
        '--hv-tile-foreground': pickForeground(solid),
    } as CSSProperties;
}

/** A flat square of colour that opens something and can show a little live information. */
export const Tile = forwardRef<HTMLElement, TileProps>(function Tile(props, ref) {
    const {
        size = 'medium',
        title,
        icon,
        count,
        countLabel,
        color,
        image,
        href,
        disabled,
        platform: platformProp,
        className,
        style,
        children,
        ...rest
    } = useComponentProps('Tile', props);
    const platform = usePlatform(platformProp);
    const interactive = !!(href || rest.onClick);
    let element = 'div';
    if (href && !disabled) element = 'a';
    else if (interactive) element = 'button';
    const content = children ?? (
        <span className="hv-tile-center">
            {icon}
            {!!count && (
                <span className="hv-tile-count">
                    <span aria-hidden={countLabel ? true : undefined}>
                        {count > 99 ? '99+' : count}
                    </span>
                    {countLabel && <span className="hv-sr-only">{countLabel}</span>}
                </span>
            )}
        </span>
    );
    return createElement(
        element,
        {
            ...rest,
            ...chain(tiltHandlers(interactive && !disabled), rest),
            ref,
            href: element === 'a' ? href : undefined,
            type: element === 'button' ? 'button' : undefined,
            disabled: element === 'button' ? disabled : undefined,
            className: cx('hv-tile', className),
            'data-size': size,
            'data-image': on(image),
            'data-platform': platform,
            style: {
                ...tileColors(color),
                ...(image && { backgroundImage: `url(${JSON.stringify(image)})` }),
                ...style,
            },
        },
        content,
        // Keeps the count and the title apart in the accessible name.
        count ? ' ' : null,
        title && (
            <span className={cx('hv-tile-title', size === 'small' && 'hv-sr-only')}>{title}</span>
        ),
    );
});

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

/** Props for {@link LiveTile}. */
export interface LiveTileProps extends Omit<
    TileProps,
    'children' | 'icon' | 'count' | 'countLabel'
> {
    /** The faces to turn through. */
    faces: ReactNode[];
    /** `flip` turns over, `peek` slides up, `cycle` fades between pictures. */
    effect?: 'flip' | 'peek' | 'cycle';
    /** Milliseconds each face stays up. */
    interval?: number;
    /** Holds the current face. */
    paused?: boolean;
}

/**
 * A tile that turns through several faces. It rests while hovered, focused, in a background tab
 * and under reduced motion. Only the face on show is read out, and changes are not announced.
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
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const visible = usePageVisible();
    // Tiles start at different moments, so a wall of them does not turn at once.
    const wait = useRef(0);
    const running = faces.length > 1 && !paused && !hovered && !focused && visible;
    useEffect(() => {
        if (!running || prefersReducedMotion()) return;
        wait.current ||= Math.random() * interval * 0.5;
        const timer = setTimeout(() => {
            wait.current = 0.001;
            setIndex((i) => (i + 1) % faces.length);
        }, interval + wait.current);
        return () => clearTimeout(timer);
    }, [running, index, interval, faces.length]);
    const current = index % faces.length;
    const own = {
        onPointerEnter: () => setHovered(true),
        onPointerLeave: () => setHovered(false),
        onFocus: () => setFocused(true),
        onBlur: () => setFocused(false),
    };
    return (
        <Tile
            {...rest}
            {...own}
            {...chain(own, rest)}
            ref={ref}
            className={cx('hv-live-tile', className)}
        >
            <span className="hv-tile-faces" data-effect={effect}>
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

const GridContext = createContext<{ platform: 'desktop' | 'phone' }>({ platform: 'desktop' });

/** Props for {@link TileGrid}. */
export interface TileGridProps extends HTMLAttributes<HTMLDivElement>, BaseProps {
    /** `TileGroup` elements. */
    children?: ReactNode;
}

/** A Start screen: groups of tiles side by side on desktop, and one column scaled to fit on phones. */
export const TileGrid = forwardRef<HTMLDivElement, TileGridProps>(function TileGrid(props, ref) {
    const { platform: platformProp, className, ...rest } = useComponentProps('TileGrid', props);
    const platform = usePlatform(platformProp);
    return (
        <GridContext.Provider value={{ platform }}>
            <div
                {...rest}
                ref={ref}
                className={cx('hv-tile-grid', className)}
                data-platform={platform}
            />
        </GridContext.Provider>
    );
});

/** Props for {@link TileGroup}. */
export interface TileGroupProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
    /** Heading above the group. */
    title?: string;
    /** Columns of small tiles on desktop. A medium tile takes two. Phones always use four. */
    columns?: number;
    /**
     * Lets people move tiles, by dragging or with Shift and the arrow keys. Called with the tiles'
     * React keys in their new order, so every tile needs a key.
     */
    onReorder?: (keys: string[]) => void;
    /** Writes the announcement after a move, for screen readers. */
    formatMove?: (title: string, position: number, count: number) => string;
    /** Instructions for screen readers when tiles can be moved. */
    moveHint?: string;
    /** `Tile` and `LiveTile` elements. */
    children?: ReactNode;
}

/** A group of tiles that pack together without gaps. */
export const TileGroup = forwardRef<HTMLElement, TileGroupProps>(function TileGroup(props, ref) {
    const {
        title,
        columns = 8,
        onReorder,
        formatMove = (name: string, at: number, of: number) =>
            `${name} moved to position ${at} of ${of}`,
        moveHint = 'Hold Shift and press an arrow key to move this tile.',
        className,
        children,
        ...rest
    } = props;
    const { platform } = useContext(GridContext);
    const own = useRef<HTMLElement>(null);
    const merged = useMergedRef(own, ref);
    const id = useDomId();
    const [message, setMessage] = useState('');
    const [dragging, setDragging] = useState<string | null>(null);
    const drag = useRef<{
        key: string;
        x: number;
        y: number;
        touch: boolean;
        /** Tile under the pointer at the last move. */
        over?: string;
        timer?: ReturnType<typeof setTimeout>;
        /** Ends the drag and removes its listeners. */
        end: () => void;
    }>(undefined);
    const moved = useRef(false);
    const focusKey = useRef<string | null>(null);

    const tiles = Children.toArray(children).filter(isValidElement) as ReactElement<TileProps>[];
    // `toArray` prefixes keys; callers expect the ones they wrote.
    const raw: string[] = [];
    Children.forEach(children, (child) => {
        if (isValidElement(child)) raw.push(String(child.key ?? raw.length));
    });

    const move = (key: string, to: number) => {
        const from = raw.indexOf(key);
        if (from < 0 || to < 0 || to >= raw.length || from === to) return false;
        const next = [...raw];
        next.splice(from, 1);
        next.splice(to, 0, key);
        const name = tiles[from]?.props.title ?? 'Tile';
        setMessage(formatMove(name, to + 1, raw.length));
        onReorder?.(next);
        return true;
    };
    useEffect(() => {
        // React may move the focused element while reordering, which drops its focus.
        const key = focusKey.current;
        focusKey.current = null;
        if (!key) return;
        const slot = own.current?.querySelector(`[data-tile-key="${CSS.escape(key)}"]`);
        (slot?.firstElementChild as HTMLElement | null)?.focus();
    });

    const keyAt = (target: EventTarget) =>
        (target as Element).closest<HTMLElement>('[data-tile-key]')?.dataset.tileKey;
    const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
        const key = keyAt(e.target);
        if (!e.shiftKey || !key) return;
        const rtl = isRtl(e.currentTarget);
        const steps: Record<string, number> = {
            ArrowRight: rtl ? -1 : 1,
            ArrowLeft: rtl ? 1 : -1,
            ArrowDown: 1,
            ArrowUp: -1,
        };
        if (!(e.key in steps)) return;
        e.preventDefault();
        if (move(key, raw.indexOf(key) + steps[e.key]!)) focusKey.current = key;
    };
    const start = (e: PointerEvent<HTMLElement>) => {
        const key = keyAt(e.target);
        moved.current = false;
        if (!key || e.button !== 0) return;
        const touch = e.pointerType !== 'mouse';
        const end = () => {
            clearTimeout(drag.current?.timer);
            drag.current = undefined;
            setDragging(null);
            // The click that ends a drag comes right away. Do not swallow a later one.
            setTimeout(() => (moved.current = false), 50);
            window.removeEventListener('pointerup', end);
            window.removeEventListener('pointercancel', end);
        };
        // The pointer can be let go anywhere.
        window.addEventListener('pointerup', end);
        window.addEventListener('pointercancel', end);
        drag.current?.end();
        drag.current = { key, x: e.clientX, y: e.clientY, touch, end };
        // Touch needs a hold first, so that swiping still scrolls the page.
        if (touch) drag.current.timer = setTimeout(() => setDragging(key), 500);
    };
    const track = (e: PointerEvent<HTMLElement>) => {
        const d = drag.current;
        if (!d) return;
        const far = Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8;
        if (e.pointerType === 'mouse' && !e.buttons) return d.end();
        if (!dragging) {
            if (!far) return;
            if (d.touch) return d.end();
            setDragging(d.key);
        }
        claimMove(e);
        moved.current = true;
        const over = document.elementFromPoint(e.clientX, e.clientY);
        const target = over && own.current?.contains(over) ? keyAt(over) : undefined;
        // After a move the pointer can still be over the same tile. Moving again would undo it.
        if (target && target !== d.key && target !== d.over) move(d.key, raw.indexOf(target));
        d.over = target;
    };
    useEffect(() => () => drag.current?.end(), []);
    useEffect(() => {
        if (!dragging) return;
        // Once a tile is held, the finger moves it instead of scrolling.
        const block = (e: TouchEvent) => e.preventDefault();
        document.addEventListener('touchmove', block, { passive: false });
        return () => document.removeEventListener('touchmove', block);
    }, [dragging]);

    const handlers = onReorder && {
        onKeyDown,
        onPointerDown: start,
        onPointerMove: track,
        onDragStart: (e: { preventDefault: () => void }) => e.preventDefault(),
        onClickCapture: (e: { preventDefault: () => void; stopPropagation: () => void }) => {
            if (!moved.current) return;
            moved.current = false;
            e.preventDefault();
            e.stopPropagation();
        },
    };
    return (
        <section
            aria-labelledby={title ? `${id}-title` : undefined}
            {...rest}
            ref={merged}
            className={cx('hv-tile-group', className)}
        >
            {title && (
                <h2 id={`${id}-title`} className="hv-tile-group-title">
                    {title}
                </h2>
            )}
            <div
                {...handlers}
                className="hv-tile-group-grid"
                data-dragging={on(dragging)}
                style={{ '--hv-columns': platform === 'phone' ? 4 : columns } as CSSProperties}
            >
                {tiles.map((tile, i) => (
                    <div
                        key={tile.key}
                        className="hv-tile-slot"
                        data-size={tile.props.size ?? 'medium'}
                        data-tile-key={raw[i]}
                        data-held={on(dragging === raw[i])}
                    >
                        {onReorder
                            ? cloneElement(tile, {
                                  'aria-describedby': cx(
                                      tile.props['aria-describedby'],
                                      `${id}-hint`,
                                  ),
                              })
                            : tile}
                    </div>
                ))}
            </div>
            {onReorder && (
                <>
                    <span id={`${id}-hint`} hidden>
                        {moveHint}
                    </span>
                    <span className="hv-sr-only" role="status">
                        {message}
                    </span>
                </>
            )}
        </section>
    );
});
