'use client';
import {
    forwardRef,
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type InputHTMLAttributes,
    type ReactNode,
    type TextareaHTMLAttributes,
} from 'react';
import { ChevronDownIcon, ChevronUpIcon, CloseIcon, EyeIcon, SearchIcon } from '../icons/index.js';
import {
    clamp,
    useControlled,
    useFormReset,
    useIsoLayoutEffect,
    useMergedRef,
} from '../internal/util.js';
import { useLocale } from '../internal/date.js';
import { useComponentProps } from '../theme/context.js';
import { Field, type FieldLayoutProps } from './Field.js';

type NativeInput = Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'onChange' | 'size' | 'className' | 'style'
>;

/** Props for {@link TextField}. */
export interface TextFieldProps extends NativeInput, FieldLayoutProps {
    /** Text, when you control it. */
    value?: string;
    /** Starting text. */
    defaultValue?: string;
    /** Called with the new text. */
    onChange?: (value: string, event?: ChangeEvent<HTMLInputElement>) => void;
    /** Shows a clear button while the field has text and focus. */
    clearable?: boolean;
    /** Accessible name of the clear button. */
    clearLabel?: string;
    /** Content inside the box, before the text. */
    startSlot?: ReactNode;
    /** Content inside the box, after the text. */
    endSlot?: ReactNode;
}

/** A single line of text. `ref` points at the input. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
    function TextField(props, ref) {
        const {
            label,
            description,
            error,
            required,
            platform,
            className,
            style,
            value: valueProp,
            defaultValue = '',
            onChange,
            clearable = true,
            clearLabel = 'Clear',
            startSlot,
            endSlot,
            id,
            ...input
        } = useComponentProps('TextField', props);
        const own = useRef<HTMLInputElement>(null);
        const merged = useMergedRef(own, ref);
        const [value, setValue] = useControlled<string, [ChangeEvent<HTMLInputElement>?]>(
            valueProp,
            defaultValue,
            onChange,
        );
        useFormReset(own, () => setValue(defaultValue));
        const canClear = clearable && value !== '' && !input.disabled && !input.readOnly;
        return (
            <Field
                {...{ label, description, error, required, platform, className, style }}
                controlId={id}
            >
                {(control) => (
                    <span className="hv-input-box" data-disabled={input.disabled ? '' : undefined}>
                        {startSlot}
                        <input
                            type="text"
                            aria-invalid={control.invalid}
                            aria-describedby={control.describedBy}
                            {...input}
                            ref={merged}
                            id={control.id}
                            required={required}
                            className="hv-input"
                            value={value}
                            onChange={(e) => setValue(e.target.value, e)}
                        />
                        {canClear && (
                            // Keyboard users clear the field by selecting and deleting, so this stays out of the tab order.
                            <button
                                type="button"
                                tabIndex={-1}
                                className="hv-input-button hv-input-clear"
                                aria-label={clearLabel}
                                onPointerDown={(e) => e.preventDefault()}
                                onClick={() => {
                                    setValue('');
                                    own.current?.focus();
                                }}
                            >
                                <CloseIcon size={14} />
                            </button>
                        )}
                        {endSlot}
                    </span>
                )}
            </Field>
        );
    },
);

/** Props for {@link PasswordField}. */
export interface PasswordFieldProps extends Omit<TextFieldProps, 'type' | 'clearable' | 'endSlot'> {
    /** Accessible name of the reveal button. */
    revealLabel?: string;
}

/** A password box. Press and hold the eye to peek, or toggle it from the keyboard. */
export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
    function PasswordField(props, ref) {
        const { revealLabel = 'Show password', ...rest } = useComponentProps(
            'PasswordField',
            props,
        );
        const [shown, setShown] = useState(false);
        return (
            <TextField
                autoComplete="current-password"
                {...rest}
                ref={ref}
                type={shown ? 'text' : 'password'}
                clearable={false}
                endSlot={
                    <button
                        type="button"
                        className="hv-input-button"
                        aria-label={revealLabel}
                        aria-pressed={shown}
                        disabled={rest.disabled}
                        onPointerDown={(e) => {
                            e.preventDefault();
                            setShown(true);
                        }}
                        onPointerUp={() => setShown(false)}
                        onPointerLeave={() => setShown(false)}
                        onPointerCancel={() => setShown(false)}
                        onClick={(e) => {
                            // A click without a pointer comes from the keyboard or a screen reader.
                            if (e.detail === 0) setShown(!shown);
                        }}
                    >
                        <EyeIcon size={18} />
                    </button>
                }
            />
        );
    },
);

/** Props for {@link TextArea}. */
export interface TextAreaProps
    extends
        Omit<
            TextareaHTMLAttributes<HTMLTextAreaElement>,
            'value' | 'defaultValue' | 'onChange' | 'className' | 'style'
        >,
        FieldLayoutProps {
    /** Text, when you control it. */
    value?: string;
    /** Starting text. */
    defaultValue?: string;
    /** Called with the new text. */
    onChange?: (value: string, event?: ChangeEvent<HTMLTextAreaElement>) => void;
    /** Grows with its content instead of scrolling. */
    autoGrow?: boolean;
}

/** Several lines of text. `ref` points at the textarea. */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
    function TextArea(props, ref) {
        const {
            label,
            description,
            error,
            required,
            platform,
            className,
            style,
            value: valueProp,
            defaultValue = '',
            onChange,
            autoGrow,
            rows = 3,
            id,
            ...input
        } = useComponentProps('TextArea', props);
        const own = useRef<HTMLTextAreaElement>(null);
        const merged = useMergedRef(own, ref);
        const [value, setValue] = useControlled<string, [ChangeEvent<HTMLTextAreaElement>?]>(
            valueProp,
            defaultValue,
            onChange,
        );
        useFormReset(own, () => setValue(defaultValue));
        useIsoLayoutEffect(() => {
            const el = own.current;
            if (!autoGrow || !el) return;
            el.style.height = 'auto';
            el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
        }, [value, autoGrow]);
        return (
            <Field
                {...{ label, description, error, required, platform, className, style }}
                controlId={id}
            >
                {(control) => (
                    <span className="hv-input-box" data-disabled={input.disabled ? '' : undefined}>
                        <textarea
                            aria-invalid={control.invalid}
                            aria-describedby={control.describedBy}
                            {...input}
                            ref={merged}
                            id={control.id}
                            required={required}
                            rows={rows}
                            className="hv-input hv-textarea"
                            data-grow={autoGrow ? '' : undefined}
                            value={value}
                            onChange={(e) => setValue(e.target.value, e)}
                        />
                    </span>
                )}
            </Field>
        );
    },
);

/** Props for {@link NumberField}. */
export interface NumberFieldProps extends Omit<
    TextFieldProps,
    | 'value'
    | 'defaultValue'
    | 'onChange'
    | 'type'
    | 'min'
    | 'max'
    | 'step'
    | 'clearable'
    | 'endSlot'
> {
    /** Number, when you control it. Null means empty. */
    value?: number | null;
    /** Starting number. */
    defaultValue?: number | null;
    /** Called with the new number, or null when the field is empty. */
    onChange?: (value: number | null) => void;
    /** Lowest number allowed. */
    min?: number;
    /** Highest number allowed. */
    max?: number;
    /** Amount the arrows change it by. */
    step?: number;
    /** Language that decides whether `1,234` is a thousand or a fraction. Defaults to the browser's. */
    locale?: string;
}

/** A number with step buttons. Out-of-range numbers are corrected when the field loses focus. */
export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(
    function NumberField(props, ref) {
        const {
            value: valueProp,
            defaultValue = null,
            onChange,
            min = -Infinity,
            max = Infinity,
            step = 1,
            locale: localeProp,
            onBlur,
            onKeyDown,
            ...rest
        } = useComponentProps('NumberField', props);
        const [value, setValue] = useControlled<number | null>(valueProp, defaultValue, onChange);
        const locale = useLocale(localeProp);
        // The text as typed, so that "1." or "-" survive while typing.
        const [draft, setDraft] = useState(String(value ?? ''));
        useEffect(() => {
            setDraft((typed) => (parse(typed, locale) === value ? typed : String(value ?? '')));
        }, [value, locale]);

        const stepBy = (direction: number) => {
            const start = value ?? (Number.isFinite(min) ? min - step * direction : 0);
            // Rounding hides floating point noise such as 0.1 + 0.2.
            const next = clamp(Number((start + step * direction).toFixed(10)), min, max);
            setValue(next);
            setDraft(String(next));
        };
        return (
            <TextField
                inputMode="decimal"
                autoComplete="off"
                {...rest}
                ref={ref}
                role="spinbutton"
                aria-valuemin={Number.isFinite(min) ? min : undefined}
                aria-valuemax={Number.isFinite(max) ? max : undefined}
                aria-valuenow={value ?? undefined}
                value={draft}
                // The inner field handles form resets, so it has to know the default.
                defaultValue={String(defaultValue ?? '')}
                clearable={false}
                onChange={(text) => {
                    setDraft(text);
                    const number = parse(text, locale);
                    if (number !== undefined) setValue(number);
                }}
                onBlur={(e) => {
                    onBlur?.(e);
                    const fixed = value === null ? null : clamp(value, min, max);
                    if (fixed !== value) setValue(fixed);
                    setDraft(String(fixed ?? ''));
                }}
                onKeyDown={(e) => {
                    onKeyDown?.(e);
                    if (e.defaultPrevented || rest.readOnly) return;
                    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
                    e.preventDefault();
                    stepBy(e.key === 'ArrowUp' ? 1 : -1);
                }}
                endSlot={
                    // The arrow keys do the same, so these stay out of the tab order.
                    <span className="hv-input-steps" aria-hidden="true">
                        {[1, -1].map((direction) => (
                            <button
                                key={direction}
                                type="button"
                                tabIndex={-1}
                                className="hv-input-button"
                                disabled={rest.disabled || rest.readOnly}
                                onPointerDown={(e) => e.preventDefault()}
                                onClick={() => stepBy(direction)}
                            >
                                {direction > 0 ? (
                                    <ChevronUpIcon size={12} />
                                ) : (
                                    <ChevronDownIcon size={12} />
                                )}
                            </button>
                        ))}
                    </span>
                }
            />
        );
    },
);

/** Whether a language writes fractions with a comma. */
const usesComma = (locale: string) =>
    new Intl.NumberFormat(locale).formatToParts(0.5).some((p) => p.value === ',');

/** The number of times a mark appears in a text. */
const count = (text: string, mark: string) => text.split(mark).length - 1;

/**
 * Reads typed text as a number, with a point or a comma for the fraction and with or without
 * separators between the thousands.
 *
 * Returns null for an empty field, and undefined while the text is not a number yet.
 */
function parse(text: string, locale: string): number | null | undefined {
    const trimmed = text.trim().replace(/(\d)[\s'’](?=\d{3}(?!\d))/g, '$1');
    if (!trimmed) return null;
    const commas = count(trimmed, ',');
    const points = count(trimmed, '.');
    let group = ',';
    if (commas && points) {
        // With both, the last one starts the fraction.
        if (trimmed.lastIndexOf(',') > trimmed.lastIndexOf('.')) group = '.';
    } else if (points > 1) {
        group = '.';
    } else if (commas === 1) {
        const thousands = /^[-+]?[1-9]\d{0,2},\d{3}$/.test(trimmed) && !usesComma(locale);
        if (!thousands) group = '.';
    }
    const [whole, ...fraction] = trimmed.split(group === ',' ? '.' : ',');
    if (fraction.length > 1) return undefined;
    const parts = whole!.split(group);
    const grouped =
        /^[-+]?\d{1,3}$/.test(parts[0]!) && parts.slice(1).every((p) => /^\d{3}$/.test(p));
    if (parts.length > 1 && !grouped) return undefined;
    const number = Number([parts.join(''), ...fraction].join('.'));
    return Number.isFinite(number) ? number : undefined;
}

/** Props for {@link SearchBox}. */
export interface SearchBoxProps extends Omit<TextFieldProps, 'type' | 'endSlot'> {
    /** Called with the text on Enter or when the button is pressed. */
    onSearch?: (query: string) => void;
    /** Accessible name of the button. */
    searchLabel?: string;
}

/** A search field with its own button. */
export const SearchBox = forwardRef<HTMLInputElement, SearchBoxProps>(
    function SearchBox(props, ref) {
        const {
            onSearch,
            searchLabel = 'Search',
            onKeyDown,
            'aria-label': ariaLabel,
            ...rest
        } = useComponentProps('SearchBox', props);
        const own = useRef<HTMLInputElement>(null);
        const merged = useMergedRef(own, ref);
        return (
            <TextField
                placeholder={searchLabel}
                enterKeyHint="search"
                {...rest}
                ref={merged}
                type="search"
                aria-label={ariaLabel ?? (rest.label ? undefined : searchLabel)}
                onKeyDown={(e) => {
                    onKeyDown?.(e);
                    if (e.key === 'Enter' && !e.defaultPrevented && !e.nativeEvent.isComposing)
                        onSearch?.(e.currentTarget.value);
                }}
                endSlot={
                    <button
                        type="button"
                        className="hv-input-button hv-input-search"
                        aria-label={searchLabel}
                        disabled={rest.disabled}
                        onClick={() => onSearch?.(own.current?.value ?? '')}
                    >
                        <SearchIcon size={16} />
                    </button>
                }
            />
        );
    },
);
