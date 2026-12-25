'use client';
import {
    createContext,
    forwardRef,
    useContext,
    useRef,
    useState,
    type ChangeEvent,
    type InputHTMLAttributes,
    type ReactNode,
} from 'react';
import { CheckIcon, StarFilledIcon } from '../icons/index.js';
import { useSwipe } from '../internal/swipe.js';
import {
    cx,
    useControlled,
    useDomId,
    useFormReset,
    useIsoLayoutEffect,
    useMergedRef,
    type BaseProps,
    isRtl,
} from '../internal/util.js';
import { PlatformScope, useComponentProps, usePlatform } from '../theme/context.js';
import { Field, type FieldLayoutProps } from './Field.js';

type NativeCheck = Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'checked' | 'defaultChecked' | 'onChange' | 'size' | 'className' | 'style'
>;

/** Props for {@link Checkbox}. */
export interface CheckboxProps extends NativeCheck, Omit<FieldLayoutProps, 'label'> {
    /** Whether it is ticked, when you control it. */
    checked?: boolean;
    /** Whether it starts ticked. */
    defaultChecked?: boolean;
    /** Shows the mixed state, for a parent of partly ticked items. */
    indeterminate?: boolean;
    /** Called with the new state. */
    onChange?: (checked: boolean, event?: ChangeEvent<HTMLInputElement>) => void;
    /** Label beside the box. */
    children?: ReactNode;
}

/** A yes or no choice that takes effect when a form is submitted. `ref` points at the input. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(props, ref) {
    const {
        checked: checkedProp,
        defaultChecked = false,
        indeterminate = false,
        onChange,
        description,
        error,
        required,
        platform,
        className,
        style,
        id,
        children,
        ...input
    } = useComponentProps('Checkbox', props);
    const own = useRef<HTMLInputElement>(null);
    const merged = useMergedRef(own, ref);
    const [checked, setChecked] = useControlled<boolean, [ChangeEvent<HTMLInputElement>?]>(
        checkedProp,
        defaultChecked,
        onChange,
    );
    useFormReset(own, () => setChecked(defaultChecked));
    useIsoLayoutEffect(() => {
        if (own.current) own.current.indeterminate = indeterminate;
    });
    return (
        <Field {...{ description, error, platform, className, style }} controlId={id}>
            {(control) => (
                <label className="hv-choice">
                    <span className="hv-check-box">
                        <input
                            aria-invalid={control.invalid}
                            aria-describedby={control.describedBy}
                            {...input}
                            ref={merged}
                            id={control.id}
                            type="checkbox"
                            required={required}
                            checked={checked}
                            onChange={(e) => setChecked(e.target.checked, e)}
                            className="hv-check-input"
                        />
                        <CheckIcon size={15} className="hv-check-mark" />
                    </span>
                    {children !== undefined && <span className="hv-choice-text">{children}</span>}
                </label>
            )}
        </Field>
    );
});

const RadioContext = createContext<{
    name: string;
    value: string | undefined;
    disabled?: boolean;
    required?: boolean;
    choose: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
} | null>(null);

/** Props for {@link RadioGroup}. */
export interface RadioGroupProps extends FieldLayoutProps {
    /** Chosen value, when you control it. */
    value?: string;
    /** Value chosen at the start. */
    defaultValue?: string;
    /** Called with the new value. */
    onChange?: (value: string, event?: ChangeEvent<HTMLInputElement>) => void;
    /** Form field name. Generated when left out. */
    name?: string;
    /** Turns off every option. */
    disabled?: boolean;
    /** Lays the options out across or down. */
    orientation?: 'vertical' | 'horizontal';
    /** Accessible name, when there is no visible label. */
    'aria-label'?: string;
    /** `Radio` elements. */
    children?: ReactNode;
}

/** One choice from a few. Use a `Select` when there are more than about seven. */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
    function RadioGroup(props, ref) {
        const {
            value: valueProp,
            defaultValue = '',
            onChange,
            name: nameProp,
            disabled,
            required,
            orientation = 'vertical',
            'aria-label': ariaLabel,
            children,
            ...field
        } = useComponentProps('RadioGroup', props);
        const platform = usePlatform(field.platform);
        const own = useRef<HTMLDivElement>(null);
        const name = useDomId(nameProp);
        const [value, choose] = useControlled<string, [ChangeEvent<HTMLInputElement>?]>(
            valueProp,
            defaultValue,
            onChange,
        );
        useFormReset(own, () => choose(defaultValue));
        return (
            <Field {...field} required={required} ref={useMergedRef(own, ref)} group>
                {(control) => (
                    <div
                        role="radiogroup"
                        aria-label={ariaLabel}
                        aria-labelledby={field.label ? control.labelId : undefined}
                        aria-describedby={control.describedBy}
                        aria-invalid={control.invalid}
                        aria-required={required || undefined}
                        className="hv-radio-group"
                        data-orientation={orientation}
                    >
                        <RadioContext.Provider value={{ name, value, disabled, required, choose }}>
                            <PlatformScope platform={platform}>{children}</PlatformScope>
                        </RadioContext.Provider>
                    </div>
                )}
            </Field>
        );
    },
);

/** Props for {@link Radio}. */
export interface RadioProps extends NativeCheck, BaseProps {
    /** Value this option stands for. */
    value: string;
    /** Class for the label around the option. */
    className?: string;
    /** Label beside the circle. */
    children?: ReactNode;
}

/** One option in a {@link RadioGroup}. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(props, ref) {
    const { value, className, children, platform, disabled, ...rest } = props;
    const group = useContext(RadioContext);
    if (!group) throw new Error('Helvetile: <Radio> needs a <RadioGroup> around it.');
    return (
        <label className={cx('hv-choice', className)} data-platform={usePlatform(platform)}>
            <input
                {...rest}
                ref={ref}
                type="radio"
                name={group.name}
                value={value}
                required={group.required}
                disabled={disabled || group.disabled}
                checked={group.value === value}
                onChange={(e) => group.choose(value, e)}
                className="hv-radio-input"
            />
            <span className="hv-choice-text">{children}</span>
        </label>
    );
});

/** Props for {@link ToggleSwitch}. */
export interface ToggleSwitchProps extends NativeCheck, FieldLayoutProps {
    /** Whether it is on, when you control it. */
    checked?: boolean;
    /** Whether it starts on. */
    defaultChecked?: boolean;
    /** Called with the new state. */
    onChange?: (checked: boolean) => void;
    /** Text shown when it is on. */
    onLabel?: string;
    /** Text shown when it is off. */
    offLabel?: string;
}

/** An on or off setting that takes effect at once. It can be tapped or dragged. */
export const ToggleSwitch = forwardRef<HTMLInputElement, ToggleSwitchProps>(
    function ToggleSwitch(props, ref) {
        const {
            checked: checkedProp,
            defaultChecked = false,
            onChange,
            onLabel = 'On',
            offLabel = 'Off',
            label,
            description,
            error,
            required,
            platform,
            className,
            style,
            id,
            ...input
        } = useComponentProps('ToggleSwitch', props);
        const own = useRef<HTMLInputElement>(null);
        const merged = useMergedRef(own, ref);
        const [checked, setChecked] = useControlled(checkedProp, defaultChecked, onChange);
        useFormReset(own, () => setChecked(defaultChecked));
        const swipe = useSwipe({
            axis: 'x',
            disabled: input.disabled,
            onEnd: (by) => {
                const rtl = isRtl(own.current);
                const next = rtl ? by < 0 : by > 0;
                if (next !== checked) setChecked(next);
            },
        });
        return (
            <Field
                {...{ label, description, error, required, platform, className, style }}
                controlId={id}
            >
                {(control) => (
                    <label className="hv-toggle" {...swipe}>
                        {/* The state is already announced by the switch role. */}
                        <span className="hv-toggle-text" aria-hidden="true">
                            {checked ? onLabel : offLabel}
                        </span>
                        <input
                            aria-invalid={control.invalid}
                            aria-describedby={control.describedBy}
                            aria-labelledby={label ? control.labelId : undefined}
                            {...input}
                            ref={merged}
                            id={control.id}
                            type="checkbox"
                            role="switch"
                            required={required}
                            checked={checked}
                            onChange={(e) => setChecked(e.target.checked)}
                            className="hv-toggle-input"
                        />
                        <span className="hv-toggle-track">
                            <span className="hv-toggle-fill" />
                            <span className="hv-toggle-thumb" />
                        </span>
                    </label>
                )}
            </Field>
        );
    },
);

/** Props for {@link Rating}. */
export interface RatingProps extends FieldLayoutProps {
    /** Rating, when you control it. 0 means none. */
    value?: number;
    /** Starting rating. */
    defaultValue?: number;
    /** Called with the new rating. */
    onChange?: (value: number) => void;
    /** Number of stars. */
    max?: number;
    /** Shows a rating without letting people change it. Fractions are allowed. */
    readOnly?: boolean;
    /** Turns it off. */
    disabled?: boolean;
    /** Lets a second press on the same star remove the rating. */
    clearable?: boolean;
    /** Form field name. */
    name?: string;
    /** Accessible name, when there is no visible label. */
    'aria-label'?: string;
    /** Writes the text for one rating, for screen readers. */
    formatValue?: (value: number, max: number) => string;
}

/** Stars to give or show a rating. */
export const Rating = forwardRef<HTMLDivElement, RatingProps>(function Rating(props, ref) {
    const {
        value: valueProp,
        defaultValue = 0,
        onChange,
        max = 5,
        readOnly = false,
        disabled = false,
        clearable = true,
        name: nameProp,
        'aria-label': ariaLabel = 'Rating',
        formatValue = (v: number, m: number) => `${v} of ${m} stars`,
        ...field
    } = useComponentProps('Rating', props);
    const own = useRef<HTMLDivElement>(null);
    const merged = useMergedRef(own, ref);
    const name = useDomId(nameProp);
    const [value, setValue] = useControlled(valueProp, defaultValue, onChange);
    const [hover, setHover] = useState(0);
    useFormReset(own, () => setValue(defaultValue));
    const shown = hover || value;
    const stars = Array.from({ length: max }, (_, i) => i + 1);

    if (readOnly) {
        return (
            <Field {...field} ref={merged} group>
                {(control) => (
                    <div
                        role="img"
                        className="hv-rating"
                        aria-describedby={control.describedBy}
                        aria-label={formatValue(value, max)}
                    >
                        {stars.map((n) => (
                            <span key={n} className="hv-star">
                                <Star fill={Math.min(1, Math.max(0, value - n + 1))} />
                            </span>
                        ))}
                    </div>
                )}
            </Field>
        );
    }
    return (
        <Field {...field} ref={merged} group>
            {(control) => (
                <div
                    role="radiogroup"
                    className="hv-rating"
                    data-hover={hover ? '' : undefined}
                    aria-label={field.label ? undefined : ariaLabel}
                    aria-labelledby={field.label ? control.labelId : undefined}
                    aria-describedby={control.describedBy}
                    onPointerLeave={() => setHover(0)}
                >
                    {stars.map((n) => (
                        <label
                            key={n}
                            className="hv-star"
                            onPointerEnter={(e) => {
                                if (e.pointerType === 'mouse' && !disabled) setHover(n);
                            }}
                        >
                            <input
                                type="radio"
                                className="hv-sr-only"
                                name={name}
                                value={n}
                                disabled={disabled}
                                checked={value === n}
                                aria-label={formatValue(n, max)}
                                onChange={() => setValue(n)}
                                onClick={() => {
                                    if (clearable && value === n) setValue(0);
                                }}
                            />
                            <Star fill={n <= shown ? 1 : 0} />
                        </label>
                    ))}
                </div>
            )}
        </Field>
    );
});

/** One star, filled from the start edge. */
function Star({ fill }: { fill: number }) {
    return (
        <>
            <StarFilledIcon size={28} className="hv-star-empty" />
            <span className="hv-star-fill" style={{ inlineSize: `${fill * 100}%` }}>
                <StarFilledIcon size={28} />
            </span>
        </>
    );
}
