'use client';
import { forwardRef, useRef, useState, type ReactNode, type Ref } from 'react';
import { IconButton } from '../buttons/Button.js';
import { CheckIcon, CloseIcon } from '../icons/index.js';
import { Field, type FieldControl, type FieldLayoutProps } from '../inputs/Field.js';
import {
    clampDate,
    clampedDate,
    datePartOrder,
    daysInMonth,
    isoDate,
    isoTime,
    monthNames,
    sameDay,
    useLocale,
    type DatePart,
} from '../internal/date.js';
import { useControlled, useFormReset, useMergedRef } from '../internal/util.js';
import { Modal } from '../overlays/base.js';
import { useComponentProps, usePlatform } from '../theme/context.js';
import { LoopingSelector } from './LoopingSelector.js';
import { Select } from './Select.js';

interface PickerPageProps {
    open: boolean;
    title: string;
    doneLabel: string;
    cancelLabel: string;
    onDone: () => void;
    onCancel: () => void;
    children: ReactNode;
}

/** The phone's full-screen page of wheels, with its check and cancel buttons. */
function PickerPage(props: PickerPageProps) {
    return (
        <Modal
            open={props.open}
            onDismiss={props.onCancel}
            platform="phone"
            enter="turnstileForwardIn"
            exit="turnstileBackwardOut"
            aria-label={props.title}
            className="hv-picker-page"
        >
            <div className="hv-picker-title" aria-hidden="true">
                {props.title}
            </div>
            <div className="hv-wheels">{props.children}</div>
            <div className="hv-picker-bar">
                <IconButton label={props.doneLabel} platform="phone" onClick={props.onDone}>
                    <CheckIcon />
                </IconButton>
                <IconButton label={props.cancelLabel} platform="phone" onClick={props.onCancel}>
                    <CloseIcon />
                </IconButton>
            </div>
        </Modal>
    );
}

interface PickerButtonProps {
    control: FieldControl;
    buttonRef: Ref<HTMLButtonElement>;
    text: string;
    empty: boolean;
    open: boolean;
    disabled?: boolean;
    label: string;
    onOpen: () => void;
}

/** The phone's box that shows the value and opens the page of wheels. */
function PickerButton({
    control,
    buttonRef,
    text,
    empty,
    open,
    disabled,
    label,
    onOpen,
}: PickerButtonProps) {
    return (
        <button
            ref={buttonRef}
            id={control.id}
            type="button"
            className="hv-select"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label={`${label}: ${text}`}
            aria-describedby={control.describedBy}
            onClick={onOpen}
        >
            <span className="hv-select-text" data-placeholder={empty ? '' : undefined}>
                {text}
            </span>
        </button>
    );
}

interface PickerBase extends FieldLayoutProps {
    /** Text of the phone's button while nothing is chosen. */
    placeholder?: string;
    /** BCP 47 locale for names and order. Defaults to the device's. */
    locale?: string;
    /** Form field name. */
    name?: string;
    /** Turns it off. */
    disabled?: boolean;
    /** Id for the control. */
    id?: string;
    /** Accessible name, when there is no visible label. */
    'aria-label'?: string;
    /** Accessible name of the phone page's check button. */
    doneLabel?: string;
    /** Accessible name of the phone page's cancel button. */
    cancelLabel?: string;
}

/** Props for {@link DatePicker}. */
export interface DatePickerProps extends PickerBase {
    /** Date, when you control it. Null means none. Only the day matters, not the time. */
    value?: Date | null;
    /** Date chosen at the start. */
    defaultValue?: Date | null;
    /** Called with the new date, at local midnight. */
    onChange?: (value: Date) => void;
    /** Earliest date. Defaults to 100 years ago. */
    min?: Date;
    /** Latest date. Defaults to 100 years from now. */
    max?: Date;
    /** Names of the three parts, for labels and placeholders. */
    partLabels?: Record<DatePart, string>;
}

type DateParts = Record<DatePart, number | null>;
const split = (date: Date | null): DateParts => ({
    day: date?.getDate() ?? null,
    month: date?.getMonth() ?? null,
    year: date?.getFullYear() ?? null,
});

/**
 * Picks a date by day, month and year, in the locale's order. Desktop shows three lists; phones
 * open a page of wheels. Use `Calendar` when the day of the week matters.
 */
export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(
    function DatePicker(props, ref) {
        const {
            value: valueProp,
            defaultValue = null,
            onChange,
            min: minProp,
            max: maxProp,
            locale: localeProp,
            name,
            disabled,
            id,
            'aria-label': ariaLabel,
            partLabels = { day: 'Day', month: 'Month', year: 'Year' },
            placeholder = 'Choose a date',
            doneLabel = 'Done',
            cancelLabel = 'Cancel',
            platform: platformProp,
            ...field
        } = useComponentProps('DatePicker', props);
        const platform = usePlatform(platformProp);
        const locale = useLocale(localeProp);
        const own = useRef<HTMLDivElement>(null);
        const merged = useMergedRef(own, ref);
        const [value, setValue] = useControlled<Date | null>(valueProp, defaultValue, (next) => {
            if (next) onChange?.(next);
        });
        const [today] = useState(() => new Date());
        const min = minProp ?? new Date(today.getFullYear() - 100, 0, 1);
        const max = maxProp ?? new Date(today.getFullYear() + 100, 11, 31);

        // Desktop lists can be half filled in, so the parts are kept until all three are known.
        const [parts, setParts] = useState(() => split(value));
        const [seen, setSeen] = useState(value);
        if (!sameDay(seen, value) && seen !== value) {
            setSeen(value);
            setParts(split(value));
        }
        useFormReset(own, () => {
            setValue(defaultValue);
            setParts(split(defaultValue));
        });

        const [draft, setDraft] = useState<Date | null>(null);
        const order = datePartOrder(locale);
        const months = monthNames(locale);
        const years = Array.from(
            { length: max.getFullYear() - min.getFullYear() + 1 },
            (_, i) => min.getFullYear() + i,
        );
        const label = ariaLabel ?? (typeof field.label === 'string' ? field.label : 'Date');

        /** The values a part can take, given the other two. */
        const choices = (part: DatePart, current: DateParts): number[] => {
            if (part === 'year') return years;
            if (part === 'month') return months.map((_, i) => i);
            // 2024 was a leap year, so February offers 29 days until a year is chosen.
            const count = daysInMonth(current.year ?? 2024, current.month ?? 0);
            return Array.from({ length: count }, (_, i) => i + 1);
        };
        const text = (part: DatePart, n: number) => (part === 'month' ? months[n]! : String(n));

        const pick = (part: DatePart, n: number) => {
            const next = { ...parts, [part]: n };
            if (next.year === null || next.month === null || next.day === null) {
                setParts(next);
                return;
            }
            const date = clampDate(clampedDate(next.year, next.month, next.day), min, max);
            setParts(split(date));
            if (!sameDay(date, value)) setValue(date);
        };
        const turn = (part: DatePart, n: number) => {
            const current = split(draft);
            const next = { ...current, [part]: n } as Record<DatePart, number>;
            setDraft(clampDate(clampedDate(next.year, next.month, next.day), min, max));
        };

        const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' });
        const full = new Intl.DateTimeFormat(locale, { dateStyle: 'long', calendar: 'gregory' });
        return (
            <Field
                {...field}
                ref={merged}
                platform={platform}
                group={platform === 'desktop'}
                controlId={id}
            >
                {(control) => (
                    <>
                        {name && (
                            <input
                                type="hidden"
                                name={name}
                                value={value ? isoDate(value) : ''}
                                disabled={disabled}
                            />
                        )}
                        {platform === 'desktop' ? (
                            <div
                                role="group"
                                id={control.id}
                                aria-label={field.label ? undefined : label}
                                aria-labelledby={field.label ? control.labelId : undefined}
                                aria-describedby={control.describedBy}
                                className="hv-date-columns"
                            >
                                {order.map((part) => (
                                    <Select
                                        key={part}
                                        className={`hv-date-${part}`}
                                        platform="desktop"
                                        aria-label={partLabels[part]}
                                        placeholder={partLabels[part]}
                                        disabled={disabled}
                                        value={parts[part] === null ? null : String(parts[part])}
                                        options={choices(part, parts).map((n) => ({
                                            value: String(n),
                                            label: text(part, n),
                                        }))}
                                        onChange={(v) => pick(part, Number(v))}
                                    />
                                ))}
                            </div>
                        ) : (
                            <PickerButton
                                control={control}
                                buttonRef={null}
                                label={label}
                                text={value ? full.format(value) : placeholder}
                                empty={!value}
                                open={draft !== null}
                                disabled={disabled}
                                onOpen={() => setDraft(clampDate(value ?? today, min, max))}
                            />
                        )}
                        <PickerPage
                            open={draft !== null && platform === 'phone'}
                            title={label}
                            doneLabel={doneLabel}
                            cancelLabel={cancelLabel}
                            onCancel={() => setDraft(null)}
                            onDone={() => {
                                if (draft && !sameDay(draft, value))
                                    setValue(
                                        clampedDate(
                                            draft.getFullYear(),
                                            draft.getMonth(),
                                            draft.getDate(),
                                        ),
                                    );
                                setDraft(null);
                            }}
                        >
                            {draft &&
                                order.map((part, i) => {
                                    const list = choices(part, split(draft));
                                    return (
                                        <LoopingSelector
                                            key={part}
                                            autoFocus={i === 0}
                                            label={partLabels[part]}
                                            items={list.map((n) =>
                                                part === 'month'
                                                    ? String(n + 1).padStart(2, '0')
                                                    : String(n),
                                            )}
                                            captions={captions(part, list, draft, months, weekday)}
                                            index={list.indexOf(split(draft)[part]!)}
                                            onChange={(at) => turn(part, list[at]!)}
                                        />
                                    );
                                })}
                        </PickerPage>
                    </>
                )}
            </Field>
        );
    },
);

/** The small text on date tiles: month names, and weekdays for the month being shown. */
function captions(
    part: DatePart,
    list: number[],
    date: Date,
    months: string[],
    weekday: Intl.DateTimeFormat,
): string[] | undefined {
    if (part === 'month') return months;
    if (part === 'year') return undefined;
    return list.map((day) => weekday.format(new Date(date.getFullYear(), date.getMonth(), day)));
}

/** Props for {@link TimePicker}. */
export interface TimePickerProps extends PickerBase {
    /** Time as `HH:mm` on a 24-hour clock, when you control it. Null means none. */
    value?: string | null;
    /** Time chosen at the start. */
    defaultValue?: string | null;
    /** Called with the new time as `HH:mm`. */
    onChange?: (value: string) => void;
    /** Minutes between choices. */
    minuteStep?: number;
    /** 12 or 24 hour clock. Defaults to the locale's. */
    hourCycle?: 12 | 24;
    /** Names of the parts, for labels and placeholders. */
    partLabels?: { hour: string; minute: string; period: string };
}

/** Reads `HH:mm`, or null when it is not a time. */
function parseTime(text: string | null | undefined): { hour: number; minute: number } | null {
    const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(text ?? '');
    return match && { hour: Number(match[1]), minute: Number(match[2]) };
}

/** Picks a time of day. Desktop shows lists; phones open a page of wheels. */
export const TimePicker = forwardRef<HTMLDivElement, TimePickerProps>(
    function TimePicker(props, ref) {
        const {
            value: valueProp,
            defaultValue = null,
            onChange,
            minuteStep = 1,
            hourCycle,
            locale: localeProp,
            name,
            disabled,
            id,
            'aria-label': ariaLabel,
            partLabels = { hour: 'Hour', minute: 'Minute', period: 'AM or PM' },
            placeholder = 'Choose a time',
            doneLabel = 'Done',
            cancelLabel = 'Cancel',
            platform: platformProp,
            ...field
        } = useComponentProps('TimePicker', props);
        const platform = usePlatform(platformProp);
        const locale = useLocale(localeProp);
        const own = useRef<HTMLDivElement>(null);
        const merged = useMergedRef(own, ref);
        const [value, setValue] = useControlled<string | null>(valueProp, defaultValue, (next) => {
            if (next) onChange?.(next);
        });
        useFormReset(own, () => setValue(defaultValue));
        const [draft, setDraft] = useState<{ hour: number; minute: number } | null>(null);

        const localeCycle = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions()
            .hour12;
        const twelve = hourCycle ? hourCycle === 12 : localeCycle;
        const time = parseTime(value);
        const label = ariaLabel ?? (typeof field.label === 'string' ? field.label : 'Time');
        const period = (hour: number) =>
            new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true })
                .formatToParts(new Date(2024, 0, 1, hour))
                .find((p) => p.type === 'dayPeriod')?.value ?? (hour < 12 ? 'AM' : 'PM');
        const periods = [period(9), period(21)];
        const hours = twelve
            ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
            : Array.from({ length: 24 }, (_, i) => i);
        const minutes = Array.from(
            { length: Math.ceil(60 / minuteStep) },
            (_, i) => i * minuteStep,
        );
        // An odd time such as 10:07 stays selectable when the step would skip it.
        const extra = (draft ?? time)?.minute;
        if (extra !== undefined && !minutes.includes(extra)) {
            minutes.push(extra);
            minutes.sort((a, b) => a - b);
        }
        const two = (n: number) => String(n).padStart(2, '0');

        type Part = 'hour' | 'minute' | 'period';
        const order: Part[] = twelve ? ['hour', 'minute', 'period'] : ['hour', 'minute'];
        const items: Record<Part, string[]> = {
            hour: hours.map((h) => (twelve ? String(h) : two(h))),
            minute: minutes.map(two),
            period: periods,
        };
        const indexOf = (part: Part, t: { hour: number; minute: number }) => {
            if (part === 'minute') return minutes.indexOf(t.minute);
            if (part === 'period') return t.hour < 12 ? 0 : 1;
            return twelve ? t.hour % 12 : t.hour;
        };
        const withPart = (part: Part, index: number, t: { hour: number; minute: number }) => {
            if (part === 'minute') return { ...t, minute: minutes[index]! };
            if (part === 'period') return { ...t, hour: (t.hour % 12) + index * 12 };
            return { ...t, hour: twelve ? index + (t.hour < 12 ? 0 : 12) : index };
        };
        const commit = (t: { hour: number; minute: number }) => {
            const next = isoTime(t.hour, t.minute);
            if (next !== value) setValue(next);
        };
        const shown = time
            ? new Intl.DateTimeFormat(locale, {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: twelve,
              }).format(new Date(2024, 0, 1, time.hour, time.minute))
            : placeholder;
        return (
            <Field
                {...field}
                ref={merged}
                platform={platform}
                group={platform === 'desktop'}
                controlId={id}
            >
                {(control) => (
                    <>
                        {name && (
                            <input
                                type="hidden"
                                name={name}
                                value={value ?? ''}
                                disabled={disabled}
                            />
                        )}
                        {platform === 'desktop' ? (
                            <div
                                role="group"
                                id={control.id}
                                aria-label={field.label ? undefined : label}
                                aria-labelledby={field.label ? control.labelId : undefined}
                                aria-describedby={control.describedBy}
                                className="hv-date-columns"
                            >
                                {order.map((part) => (
                                    <Select
                                        key={part}
                                        className="hv-time-part"
                                        platform="desktop"
                                        aria-label={partLabels[part]}
                                        placeholder={partLabels[part]}
                                        disabled={disabled}
                                        value={time ? String(indexOf(part, time)) : null}
                                        options={items[part].map((text, i) => ({
                                            value: String(i),
                                            label: text,
                                        }))}
                                        onChange={(v) =>
                                            commit(
                                                withPart(
                                                    part,
                                                    Number(v),
                                                    time ?? { hour: 0, minute: 0 },
                                                ),
                                            )
                                        }
                                    />
                                ))}
                            </div>
                        ) : (
                            <PickerButton
                                control={control}
                                buttonRef={null}
                                label={label}
                                text={shown}
                                empty={!time}
                                open={draft !== null}
                                disabled={disabled}
                                onOpen={() => {
                                    const now = new Date();
                                    const minute =
                                        now.getMinutes() - (now.getMinutes() % minuteStep);
                                    setDraft(time ?? { hour: now.getHours(), minute });
                                }}
                            />
                        )}
                        <PickerPage
                            open={draft !== null && platform === 'phone'}
                            title={label}
                            doneLabel={doneLabel}
                            cancelLabel={cancelLabel}
                            onCancel={() => setDraft(null)}
                            onDone={() => {
                                if (draft) commit(draft);
                                setDraft(null);
                            }}
                        >
                            {draft &&
                                order.map((part, i) => (
                                    <LoopingSelector
                                        key={part}
                                        autoFocus={i === 0}
                                        label={partLabels[part]}
                                        items={items[part]}
                                        index={indexOf(part, draft)}
                                        onChange={(at) =>
                                            setDraft((d) => d && withPart(part, at, d))
                                        }
                                    />
                                ))}
                        </PickerPage>
                    </>
                )}
            </Field>
        );
    },
);
