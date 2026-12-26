'use client';
import { forwardRef, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { useRovingFocus } from '../internal/roving.js';
import { swiped, useSwipe } from '../internal/swipe.js';
import {
    cx,
    on,
    useControlled,
    useDomId,
    useIsoLayoutEffect,
    useMergedRef,
    type BaseProps,
    isRtl,
} from '../internal/util.js';
import { play, prefersReducedMotion } from '../motion/animations.js';
import { useComponentProps, usePlatform } from '../theme/context.js';

/** One tab and its panel. */
export interface TabItem {
    /** Unique value. */
    value: string;
    /** Header text. */
    label: ReactNode;
    /** Panel content. */
    content?: ReactNode;
    disabled?: boolean;
}

/** Props for {@link Tabs}. */
export interface TabsProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'title'>, BaseProps {
    /** The tabs, in order. */
    items: TabItem[];
    /** Selected value, when you control it. */
    value?: string;
    /** Value selected at the start. Defaults to the first tab. */
    defaultValue?: string;
    /** Called with the new value. */
    onChange?: (value: string) => void;
    /** Accessible name of the tab list. */
    label: string;
    /** Small title above the headers, usually the app's name. */
    title?: ReactNode;
    /** Keeps hidden panels mounted, so their state survives. */
    keepMounted?: boolean;
}

/**
 * Switches between views of the same thing. Phones get the Windows Phone Pivot: large headers
 * that scroll, slide to the start edge when chosen and wrap round, and panels you swipe between.
 */
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(props, ref) {
    const {
        items,
        value: valueProp,
        defaultValue = items.find((t: TabItem) => !t.disabled)?.value ?? '',
        onChange,
        label,
        title,
        keepMounted = false,
        platform: platformProp,
        className,
        ...rest
    } = useComponentProps('Tabs', props);
    const platform = usePlatform(platformProp);
    const phone = platform === 'phone';
    const id = useDomId();
    const own = useRef<HTMLDivElement>(null);
    const merged = useMergedRef(own, ref);
    const strip = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLDivElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const [value, setValue] = useControlled(valueProp, defaultValue, onChange);
    const index = Math.max(
        0,
        items.findIndex((t) => t.value === value),
    );
    const roving = useRovingFocus(list, {
        items: '[role=tab]',
        current: '[aria-selected=true]',
        onMove: (el) => setValue(el.dataset.value!),
    });

    // Slides the headers from where the new one was, and brings its panel in from the same side.
    const lefts = useRef(new Map<string, number>());
    const shown = useRef(value);
    useIsoLayoutEffect(() => {
        const tabs = list.current?.querySelectorAll<HTMLElement>('[role=tab]') ?? [];
        const before = lefts.current.get(value);
        lefts.current = new Map([...tabs].map((t) => [t.dataset.value!, t.offsetLeft]));
        if (shown.current === value) return;
        shown.current = value;
        if (panel.current) play(panel.current, 'enterContent');
        const now = lefts.current.get(value);
        // The new header comes first, so the row goes back to its start.
        const scrolled = strip.current?.scrollLeft ?? 0;
        if (phone && strip.current) strip.current.scrollLeft = 0;
        if (!phone || prefersReducedMotion() || before === undefined || now === undefined) return;
        list.current?.animate?.(
            [{ transform: `translateX(${before - scrolled - now}px)` }, { transform: 'none' }],
            { duration: 367, easing: 'cubic-bezier(0.1, 0.9, 0.2, 1)' },
        );
    });

    const go = (by: 1 | -1) => {
        for (let i = 1; i < items.length; i++) {
            const next = items[(index + by * i + items.length * i) % items.length]!;
            if (!next.disabled) return setValue(next.value);
        }
    };
    const shift = (x: number) => {
        if (panel.current) panel.current.style.translate = x ? `${x}px 0` : '';
    };
    const swipe = useSwipe({
        axis: 'x',
        disabled: !phone,
        onMove: shift,
        onCancel: () => shift(0),
        onEnd: (by, speed) => {
            shift(0);
            if (!swiped(by, speed, own.current?.offsetWidth ?? 300)) return;
            const rtl = isRtl(own.current);
            go(by < 0 === !rtl ? 1 : -1);
        },
    });
    return (
        <div {...rest} ref={merged} className={cx('hv-tabs', className)} data-platform={platform}>
            {title && <div className="hv-tabs-title">{title}</div>}
            <div ref={strip} className="hv-tabs-window">
                <div
                    ref={list}
                    role="tablist"
                    aria-label={label}
                    className="hv-tabs-list"
                    onKeyDown={roving.onKeyDown}
                    onFocus={roving.onFocus}
                >
                    {items.map((tab, i) => (
                        <button
                            key={tab.value}
                            type="button"
                            role="tab"
                            id={`${id}-tab-${i}`}
                            aria-selected={i === index}
                            aria-controls={
                                i === index || keepMounted ? `${id}-panel-${i}` : undefined
                            }
                            data-value={tab.value}
                            disabled={tab.disabled}
                            className="hv-tab"
                            // The pivot shows the selected header first and the others after it.
                            style={
                                phone
                                    ? { order: (i - index + items.length) % items.length }
                                    : undefined
                            }
                            onClick={() => setValue(tab.value)}
                        >
                            {tab.label}
                        </button>
                    ))}
                    {phone && items.length > 1 && (
                        <span className="hv-tab" aria-hidden="true" style={{ order: items.length }}>
                            {items[index]?.label}
                        </span>
                    )}
                </div>
            </div>
            <div className="hv-tabs-panels" {...swipe}>
                {items.map((tab, i) => {
                    if (i !== index && !keepMounted) return null;
                    return (
                        <div
                            key={tab.value}
                            ref={i === index ? panel : undefined}
                            role="tabpanel"
                            id={`${id}-panel-${i}`}
                            aria-labelledby={`${id}-tab-${i}`}
                            tabIndex={0}
                            hidden={i !== index}
                            data-current={on(i === index)}
                            className="hv-tab-panel"
                        >
                            {tab.content}
                        </div>
                    );
                })}
            </div>
        </div>
    );
});
