'use client';
import {
    Children,
    forwardRef,
    useEffect,
    useRef,
    type CSSProperties,
    type HTMLAttributes,
    type PointerEvent,
    type ReactNode,
} from 'react';
import { ChevronLeftIcon, ChevronRightIcon, RemoveIcon, ZoomInIcon } from '../icons/index.js';
import { swiped, useSwipe } from '../internal/swipe.js';
import {
    clamp,
    cx,
    useControlled,
    useEvent,
    useMergedRef,
    type BaseProps,
    isRtl,
} from '../internal/util.js';
import { useComponentProps, usePlatform } from '../theme/context.js';

/** Props for {@link SemanticZoom}. */
export interface SemanticZoomProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, BaseProps {
    /** The detailed view. */
    zoomedIn: ReactNode;
    /** The overview. Call `zoomIn` when a group is chosen, then scroll to that group. */
    zoomedOut: ReactNode | ((zoomIn: () => void) => ReactNode);
    /** Whether the overview shows, when you control it. */
    out?: boolean;
    /** Whether it starts on the overview. */
    defaultOut?: boolean;
    /** Called when the view changes. */
    onOutChange?: (out: boolean) => void;
    /** Accessible name of the button that opens the overview. */
    zoomOutLabel?: string;
    /** Accessible name of the button that goes back. */
    zoomInLabel?: string;
    /** Accessible name of the detailed view. */
    detailLabel?: string;
    /** Accessible name of the overview. */
    overviewLabel?: string;
}

/** Two views of the same content, detail and overview. Pinch, Ctrl and the wheel, or the button switch. */
export const SemanticZoom = forwardRef<HTMLDivElement, SemanticZoomProps>(
    function SemanticZoom(props, ref) {
        const {
            zoomedIn,
            zoomedOut,
            out: outProp,
            defaultOut = false,
            onOutChange,
            zoomOutLabel = 'Zoom out',
            zoomInLabel = 'Zoom in',
            detailLabel = 'Details',
            overviewLabel = 'Overview',
            platform: platformProp,
            className,
            ...rest
        } = useComponentProps('SemanticZoom', props);
        const platform = usePlatform(platformProp);
        const own = useRef<HTMLDivElement>(null);
        const merged = useMergedRef(own, ref);
        const [out, setOut] = useControlled(outProp, defaultOut, onOutChange);
        const change = useEvent((next: boolean) => {
            if (next !== out) setOut(next);
        });
        useEffect(() => {
            const el = own.current!;
            const onWheel = (e: WheelEvent) => {
                if (!e.ctrlKey) return;
                e.preventDefault(); // or the browser zooms the whole page
                change(e.deltaY > 0);
            };
            el.addEventListener('wheel', onWheel, { passive: false });
            return () => el.removeEventListener('wheel', onWheel);
        }, [change]);

        const fingers = useRef(new Map<number, { x: number; y: number }>());
        const spread = useRef(0);
        const distance = () => {
            const [a, b] = [...fingers.current.values()];
            return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
        };
        const lift = (e: PointerEvent) => {
            fingers.current.delete(e.pointerId);
            spread.current = 0;
        };
        return (
            <div
                {...rest}
                ref={merged}
                className={cx('hv-zoom', className)}
                data-platform={platform}
                data-out={out ? '' : undefined}
                onPointerDown={(e) => {
                    rest.onPointerDown?.(e);
                    if (e.pointerType !== 'touch') return;
                    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                    spread.current = distance();
                }}
                onPointerMove={(e) => {
                    rest.onPointerMove?.(e);
                    if (!fingers.current.has(e.pointerId)) return;
                    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                    const now = distance();
                    if (!spread.current || !now) return;
                    const inwards = now < spread.current * 0.7;
                    if (!inwards && now < spread.current * 1.4) return;
                    // Each pinch switches once.
                    spread.current = 0;
                    change(inwards);
                }}
                onPointerUp={(e) => {
                    rest.onPointerUp?.(e);
                    lift(e);
                }}
                onPointerCancel={(e) => {
                    rest.onPointerCancel?.(e);
                    lift(e);
                }}
            >
                <div
                    key={out ? 'out' : 'in'}
                    className="hv-zoom-view"
                    // Takes focus so that it can be scrolled from the keyboard.
                    tabIndex={0}
                    role="group"
                    aria-label={out ? overviewLabel : detailLabel}
                >
                    {out &&
                        (typeof zoomedOut === 'function'
                            ? zoomedOut(() => setOut(false))
                            : zoomedOut)}
                    {!out && zoomedIn}
                </div>
                <button
                    type="button"
                    className="hv-zoom-button"
                    aria-label={out ? zoomInLabel : zoomOutLabel}
                    onClick={() => setOut(!out)}
                >
                    {out ? <ZoomInIcon size={14} /> : <RemoveIcon size={14} />}
                </button>
            </div>
        );
    },
);

/** Props for {@link FlipView}. */
export interface FlipViewProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'>, BaseProps {
    /** Accessible name. */
    label: string;
    /** Index of the item on show, when you control it. */
    index?: number;
    /** Index shown at the start. */
    defaultIndex?: number;
    /** Called with the new index. */
    onChange?: (index: number) => void;
    /** Goes from the last item back to the first. */
    loop?: boolean;
    /** Shows a dot for each item. */
    indicator?: boolean;
    /** Accessible name of the back arrow. */
    previousLabel?: string;
    /** Accessible name of the forward arrow. */
    nextLabel?: string;
    /** Writes the position, for screen readers. */
    formatPosition?: (position: number, count: number) => string;
    /** The items, one element each. */
    children?: ReactNode;
}

/** Shows one item at a time. Desktop has arrows, phones are swiped, and the arrow keys work on both. */
export const FlipView = forwardRef<HTMLDivElement, FlipViewProps>(function FlipView(props, ref) {
    const {
        label,
        index: indexProp,
        defaultIndex = 0,
        onChange,
        loop = false,
        indicator = true,
        previousLabel = 'Previous',
        nextLabel = 'Next',
        formatPosition = (p: number, c: number) => `${p} of ${c}`,
        platform: platformProp,
        className,
        children,
        ...rest
    } = useComponentProps('FlipView', props);
    const platform = usePlatform(platformProp);
    const own = useRef<HTMLDivElement>(null);
    const merged = useMergedRef(own, ref);
    const strip = useRef<HTMLDivElement>(null);
    const slides = Children.toArray(children);
    const count = slides.length;
    const [wanted, setIndex] = useControlled(indexProp, defaultIndex, onChange);
    // Items can go away while a later one is on show.
    const index = clamp(wanted, 0, Math.max(0, count - 1));
    const target = (by: number) => {
        const next = index + by;
        if (loop && count) return (next + count) % count;
        return next >= 0 && next < count ? next : index;
    };
    const go = (by: number) => {
        const next = target(by);
        if (next !== index) setIndex(next);
    };
    const rtl = () => isRtl(own.current);
    const drag = (x: number) => strip.current?.style.setProperty('--hv-drag', `${x}px`);
    const release = () => {
        drag(0);
        strip.current?.removeAttribute('data-moving');
    };
    const swipe = useSwipe({
        axis: 'x',
        onMove: (by) => {
            strip.current?.setAttribute('data-moving', '');
            // Past the ends it gives a little, to show there is nothing more.
            const stuck = target(by < 0 === !rtl() ? 1 : -1) === index;
            drag(stuck ? by / 4 : by);
        },
        onCancel: release,
        onEnd: (by, speed) => {
            release();
            if (swiped(by, speed, own.current?.offsetWidth ?? 300)) go(by < 0 === !rtl() ? 1 : -1);
        },
    });
    const arrow = (by: 1 | -1) => (
        <button
            type="button"
            className="hv-flip-arrow"
            data-direction={by < 0 ? 'previous' : 'next'}
            data-no-swipe=""
            aria-label={by < 0 ? previousLabel : nextLabel}
            disabled={target(by) === index}
            onClick={() => go(by)}
        >
            {by < 0 ? (
                <ChevronLeftIcon className="hv-mirror" />
            ) : (
                <ChevronRightIcon className="hv-mirror" />
            )}
        </button>
    );
    return (
        <div
            {...rest}
            ref={merged}
            role="group"
            aria-roledescription="carousel"
            aria-label={label}
            tabIndex={0}
            className={cx('hv-flip', className)}
            data-platform={platform}
            onKeyDown={(e) => {
                rest.onKeyDown?.(e);
                if (e.defaultPrevented || e.target !== e.currentTarget) return;
                const forward = rtl() ? 'ArrowLeft' : 'ArrowRight';
                const back = rtl() ? 'ArrowRight' : 'ArrowLeft';
                if (e.key === forward) go(1);
                else if (e.key === back) go(-1);
                else return;
                e.preventDefault();
            }}
        >
            <div className="hv-flip-window" {...swipe}>
                <div
                    ref={strip}
                    className="hv-flip-strip"
                    style={{ '--hv-index': index } as CSSProperties}
                >
                    {slides.map((slide, i) => (
                        <div
                            key={i}
                            role="group"
                            aria-roledescription="slide"
                            aria-label={formatPosition(i + 1, count)}
                            className="hv-flip-slide"
                            // Items out of sight must not take focus or be read out.
                            // Set by hand because React 18 drops the `inert` prop.
                            ref={(el) => {
                                el?.toggleAttribute('inert', i !== index);
                            }}
                        >
                            {slide}
                        </div>
                    ))}
                </div>
            </div>
            {platform === 'desktop' && count > 1 && (
                <>
                    {arrow(-1)}
                    {arrow(1)}
                </>
            )}
            {indicator && count > 1 && (
                <div className="hv-flip-dots" aria-hidden="true">
                    {slides.map((_, i) => (
                        <i key={i} data-current={i === index ? '' : undefined} />
                    ))}
                </div>
            )}
            <span className="hv-sr-only" role="status">
                {formatPosition(index + 1, count)}
            </span>
        </div>
    );
});
