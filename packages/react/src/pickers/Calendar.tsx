'use client';
import { forwardRef, useRef, useState, type HTMLAttributes, type KeyboardEvent } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../icons/index.js';
import {
    addDays,
    clampDate,
    clampedDate,
    firstWeekday,
    isoDate,
    sameDay,
    startOfDay,
    useLocale,
} from '../internal/date.js';
import { swiped, useSwipe } from '../internal/swipe.js';
import {
    cx,
    useControlled,
    useDomId,
    useIsoLayoutEffect,
    useMergedRef,
    type BaseProps,
    isRtl,
} from '../internal/util.js';
import { useComponentProps, usePlatform } from '../theme/context.js';

/** Props for {@link Calendar}. */
export interface CalendarProps
    extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, BaseProps {
    /** Chosen day, when you control it. Null means none. */
    value?: Date | null;
    /** Day chosen at the start. */
    defaultValue?: Date | null;
    /** Called with the new day, at local midnight. */
    onChange?: (value: Date) => void;
    /** Earliest day that can be chosen. */
    min?: Date;
    /** Latest day that can be chosen. */
    max?: Date;
    /** Returns true for days that cannot be chosen. */
    isDisabled?: (date: Date) => boolean;
    /** BCP 47 locale for names and the first weekday. Defaults to the device's. */
    locale?: string;
    /** Accessible name of the previous month button. */
    previousLabel?: string;
    /** Accessible name of the next month button. */
    nextLabel?: string;
}

/** A month grid for choosing a day. Swipe sideways on phones to change the month. */
export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(props, ref) {
    const {
        value: valueProp,
        defaultValue = null,
        onChange,
        min,
        max,
        isDisabled,
        locale: localeProp,
        previousLabel = 'Previous month',
        nextLabel = 'Next month',
        platform: platformProp,
        className,
        ...rest
    } = useComponentProps('Calendar', props);
    const platform = usePlatform(platformProp);
    const locale = useLocale(localeProp);
    const id = useDomId();
    const own = useRef<HTMLDivElement>(null);
    const merged = useMergedRef(own, ref);
    const [value, setValue] = useControlled<Date | null>(valueProp, defaultValue, (next) => {
        if (next) onChange?.(next);
    });
    const [today] = useState(() => startOfDay(new Date()));
    // The day that holds the tab stop. The month on screen always contains it.
    const [cursor, setCursor] = useState(() => clampDate(startOfDay(value ?? today), min, max));
    // A value set from outside turns the calendar to its month.
    const [seen, setSeen] = useState(value);
    if (seen?.getTime() !== value?.getTime()) {
        setSeen(value);
        if (value) setCursor(clampDate(startOfDay(value), min, max));
    }
    const moveFocus = useRef(false);
    useIsoLayoutEffect(() => {
        if (!moveFocus.current) return;
        moveFocus.current = false;
        own.current?.querySelector<HTMLElement>('[data-cursor]')?.focus();
    }, [cursor]);

    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const first = new Date(year, month, 1);
    const lead = (first.getDay() - firstWeekday(locale) + 7) % 7;
    const start = addDays(first, -lead);
    const weeks = Array.from({ length: 6 }, (_, week) =>
        Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)),
    );

    const outside = (date: Date) =>
        !!((min && date < startOfDay(min)) || (max && date > startOfDay(max)));
    const disabled = (date: Date) => outside(date) || !!isDisabled?.(date);
    const go = (date: Date, focus: boolean) => {
        moveFocus.current = focus;
        setCursor(clampDate(date, min, max));
    };
    const turn = (by: number) => go(clampedDate(year, month + by, cursor.getDate()), false);
    const previousOff = outside(addDays(first, -1));
    const nextOff = outside(new Date(year, month + 1, 1));

    const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
        const rtl = isRtl(e.currentTarget);
        const weekday = (cursor.getDay() - firstWeekday(locale) + 7) % 7;
        const months = e.shiftKey ? 12 : 1;
        const targets: Record<string, () => Date> = {
            ArrowRight: () => addDays(cursor, rtl ? -1 : 1),
            ArrowLeft: () => addDays(cursor, rtl ? 1 : -1),
            ArrowDown: () => addDays(cursor, 7),
            ArrowUp: () => addDays(cursor, -7),
            Home: () => addDays(cursor, -weekday),
            End: () => addDays(cursor, 6 - weekday),
            PageDown: () => clampedDate(year, month + months, cursor.getDate()),
            PageUp: () => clampedDate(year, month - months, cursor.getDate()),
        };
        const target = targets[e.key];
        if (!target) return;
        e.preventDefault();
        go(target(), true);
    };
    const swipe = useSwipe({
        axis: 'x',
        disabled: platform === 'desktop',
        onEnd: (by, speed) => {
            if (!swiped(by, speed, own.current?.offsetWidth ?? 300)) return;
            const rtl = isRtl(own.current);
            const forward = rtl ? by > 0 : by < 0;
            if (forward ? !nextOff : !previousOff) turn(forward ? 1 : -1);
        },
    });

    const format = (options: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat(locale, { calendar: 'gregory', ...options });
    const title = format({ month: 'long', year: 'numeric' }).format(first);
    const long = format({ dateStyle: 'full' });
    const shortDay = format({ weekday: 'short' });
    const longDay = format({ weekday: 'long' });
    return (
        <div
            {...rest}
            ref={merged}
            className={cx('hv-calendar', className)}
            data-platform={platform}
        >
            <div className="hv-calendar-header">
                <button
                    type="button"
                    className="hv-calendar-turn"
                    aria-label={previousLabel}
                    disabled={previousOff}
                    onClick={() => turn(-1)}
                >
                    <ChevronLeftIcon size={16} />
                </button>
                <span id={id} className="hv-calendar-title" aria-live="polite">
                    {title}
                </span>
                <button
                    type="button"
                    className="hv-calendar-turn"
                    aria-label={nextLabel}
                    disabled={nextOff}
                    onClick={() => turn(1)}
                >
                    <ChevronRightIcon size={16} />
                </button>
            </div>
            <table {...swipe} role="grid" aria-labelledby={id} className="hv-calendar-grid">
                <thead>
                    <tr>
                        {weeks[0]!.map((day) => (
                            <th key={day.getDay()} scope="col" abbr={longDay.format(day)}>
                                {shortDay.format(day)}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody onKeyDown={onKeyDown}>
                    {weeks.map((week) => (
                        <tr key={isoDate(week[0]!)}>
                            {week.map((day) => {
                                const chosen = sameDay(day, value);
                                const atCursor = sameDay(day, cursor);
                                return (
                                    <td key={isoDate(day)} role="gridcell" aria-selected={chosen}>
                                        <button
                                            type="button"
                                            className="hv-calendar-day"
                                            tabIndex={atCursor ? 0 : -1}
                                            aria-label={long.format(day)}
                                            aria-current={sameDay(day, today) ? 'date' : undefined}
                                            // Not the native attribute, so arrow keys can pass over the day.
                                            aria-disabled={disabled(day) || undefined}
                                            data-cursor={atCursor ? '' : undefined}
                                            data-other={day.getMonth() !== month ? '' : undefined}
                                            data-selected={chosen ? '' : undefined}
                                            onClick={() => {
                                                if (disabled(day)) return;
                                                go(day, true);
                                                if (!chosen) setValue(day);
                                            }}
                                        >
                                            {day.getDate()}
                                        </button>
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
});
