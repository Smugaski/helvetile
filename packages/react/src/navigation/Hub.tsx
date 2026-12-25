'use client';
import {
    createContext,
    forwardRef,
    useContext,
    useEffect,
    useRef,
    type CSSProperties,
    type HTMLAttributes,
    type ReactNode,
} from 'react';
import { ChevronRightIcon } from '../icons/index.js';
import { cx, useDomId, useMergedRef, type BaseProps } from '../internal/util.js';
import { useComponentProps, usePlatform } from '../theme/context.js';
import type { Platform } from '../theme/createTheme.js';

/** Whether an element between the target and the root can still scroll down or up itself. */
function innerScroll(target: Element, root: Element, delta: number): boolean {
    for (let el: Element | null = target; el && el !== root; el = el.parentElement) {
        const { overflowY } = getComputedStyle(el);
        if (!/auto|scroll/.test(overflowY) || el.scrollHeight <= el.clientHeight) continue;
        const end = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
        if (delta > 0 ? !end : el.scrollTop > 0) return true;
    }
    return false;
}

/** Lets a vertical mouse wheel move a sideways scroller, until it reaches its end. */
function useSidewaysWheel(ref: { current: HTMLElement | null }, enabled: boolean) {
    useEffect(() => {
        const el = ref.current;
        if (!el || !enabled) return;
        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
            if (innerScroll(e.target as Element, el, e.deltaY)) return;
            const sign = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
            const room = el.scrollWidth - el.clientWidth;
            const at = Math.abs(el.scrollLeft);
            if (e.deltaY > 0 ? at >= room - 1 : at <= 0) return;
            e.preventDefault();
            const pixels = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
            el.scrollLeft += pixels * sign;
        };
        // Not passive, so the page behind can be kept still.
        el.addEventListener('wheel', onWheel, { passive: false });
        return () => el.removeEventListener('wheel', onWheel);
    }, [ref, enabled]);
}

const HubContext = createContext<Platform>('desktop');

/** Props for {@link Hub}. */
export interface HubProps extends HTMLAttributes<HTMLDivElement>, BaseProps {
    /** Accessible name of the hub. */
    label: string;
    /** `HubSection` elements. */
    children?: ReactNode;
}

/** A landing page of sections that scrolls sideways on desktop and downwards on phones. */
export const Hub = forwardRef<HTMLDivElement, HubProps>(function Hub(props, ref) {
    const {
        label,
        platform: platformProp,
        className,
        children,
        ...rest
    } = useComponentProps('Hub', props);
    const platform = usePlatform(platformProp);
    const own = useRef<HTMLDivElement>(null);
    const merged = useMergedRef(own, ref);
    useSidewaysWheel(own, platform === 'desktop');
    return (
        <HubContext.Provider value={platform}>
            <div
                {...rest}
                ref={merged}
                role="region"
                aria-label={label}
                // Scrollable areas need to be reachable, so the arrow keys can scroll them.
                tabIndex={platform === 'desktop' ? 0 : undefined}
                className={cx('hv-hub', className)}
                data-platform={platform}
            >
                {children}
            </div>
        </HubContext.Provider>
    );
});

/** Props for {@link HubSection}. */
export interface HubSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
    /** Section heading. */
    title?: ReactNode;
    /** Turns the heading into a button that leads to the full section. */
    onTitleClick?: () => void;
    /** Section width on desktop, in pixels or any CSS length. */
    width?: number | string;
}

/** One section of a {@link Hub}. */
export const HubSection = forwardRef<HTMLElement, HubSectionProps>(function HubSection(props, ref) {
    const { title, onTitleClick, width, className, style, children, ...rest } = props;
    const platform = useContext(HubContext);
    const id = useDomId();
    const size: CSSProperties =
        platform === 'desktop' && width !== undefined ? { inlineSize: width } : {};
    return (
        <section
            aria-labelledby={title ? id : undefined}
            {...rest}
            ref={ref}
            className={cx('hv-hub-section', className)}
            style={{ ...size, ...style }}
        >
            {title && (
                <h2 id={id} className="hv-hub-title">
                    {onTitleClick ? (
                        <button type="button" onClick={onTitleClick}>
                            {title}
                            <ChevronRightIcon size={16} />
                        </button>
                    ) : (
                        title
                    )}
                </h2>
            )}
            <div className="hv-hub-body">{children}</div>
        </section>
    );
});

/** Props for {@link Panorama}. */
export interface PanoramaProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, BaseProps {
    /** The oversized title. */
    title: ReactNode;
    /** Accessible name. Defaults to the title. */
    label?: string;
    /** URL of a wide background picture. Keep it dark or light enough for the text on top. */
    background?: string;
    /** `PanoramaItem` elements. */
    children?: ReactNode;
}

/**
 * Windows Phone's panorama: a canvas wider than the screen, where the title and background move
 * more slowly than the content and the next item always peeks in.
 */
export const Panorama = forwardRef<HTMLDivElement, PanoramaProps>(function Panorama(props, ref) {
    const {
        title,
        label,
        background,
        platform: platformProp,
        className,
        children,
        ...rest
    } = useComponentProps('Panorama', props);
    const platform = usePlatform(platformProp);
    const id = useDomId();
    const own = useRef<HTMLDivElement>(null);
    const merged = useMergedRef(own, ref);
    const scroller = useRef<HTMLDivElement>(null);
    useSidewaysWheel(scroller, platform === 'desktop');
    const onScroll = () => {
        const el = scroller.current!;
        const room = el.scrollWidth - el.clientWidth;
        own.current?.style.setProperty(
            '--hv-pan',
            String(room > 0 ? Math.abs(el.scrollLeft) / room : 0),
        );
    };
    return (
        <div
            {...rest}
            ref={merged}
            className={cx('hv-panorama', className)}
            data-platform={platform}
        >
            {background && (
                <div
                    className="hv-panorama-background"
                    aria-hidden="true"
                    style={{ backgroundImage: `url(${JSON.stringify(background)})` }}
                />
            )}
            <h1 id={id} className="hv-panorama-title">
                <span>{title}</span>
            </h1>
            <div
                ref={scroller}
                role="region"
                aria-label={label}
                aria-labelledby={label ? undefined : id}
                tabIndex={0}
                className="hv-panorama-items"
                onScroll={onScroll}
            >
                {children}
            </div>
        </div>
    );
});

/** Props for {@link PanoramaItem}. */
export interface PanoramaItemProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
    /** Item heading. */
    title?: ReactNode;
    /** Takes twice the width. */
    wide?: boolean;
}

/** One item of a {@link Panorama}. */
export const PanoramaItem = forwardRef<HTMLElement, PanoramaItemProps>(
    function PanoramaItem(props, ref) {
        const { title, wide, className, children, ...rest } = props;
        const id = useDomId();
        return (
            <section
                aria-labelledby={title ? id : undefined}
                {...rest}
                ref={ref}
                className={cx('hv-panorama-item', className)}
                data-wide={wide ? '' : undefined}
            >
                {title && (
                    <h2 id={id} className="hv-panorama-heading">
                        {title}
                    </h2>
                )}
                {children}
            </section>
        );
    },
);
