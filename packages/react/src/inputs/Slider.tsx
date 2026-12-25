'use client';
import { forwardRef, useRef, type CSSProperties, type InputHTMLAttributes } from 'react';
import { useControlled, useFormReset, useMergedRef } from '../internal/util.js';
import { useComponentProps } from '../theme/context.js';
import { Field, type FieldLayoutProps } from './Field.js';

/** Props for {@link Slider}. */
export interface SliderProps
    extends
        Omit<
            InputHTMLAttributes<HTMLInputElement>,
            | 'type'
            | 'value'
            | 'defaultValue'
            | 'onChange'
            | 'min'
            | 'max'
            | 'step'
            | 'className'
            | 'style'
        >,
        FieldLayoutProps {
    /** Value, when you control it. */
    value?: number;
    /** Starting value. */
    defaultValue?: number;
    /** Called while the value changes. */
    onChange?: (value: number) => void;
    /** Called once when the thumb is released or a key is let go. */
    onCommit?: (value: number) => void;
    /** Lowest value. */
    min?: number;
    /** Highest value. */
    max?: number;
    /** Size of one step. */
    step?: number;
    /** Direction of the track. */
    orientation?: 'horizontal' | 'vertical';
    /** Shows the value above the thumb while it is moving. */
    showValue?: boolean;
    /** Writes the value for the bubble and for screen readers. */
    formatValue?: (value: number) => string;
}

/** Picks a value from a range where the exact number matters little. `ref` points at the input. */
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(props, ref) {
    const {
        label,
        description,
        error,
        required,
        platform,
        className,
        style,
        id,
        min = 0,
        max = 100,
        step = 1,
        value: valueProp,
        defaultValue = min,
        onChange,
        onCommit,
        orientation = 'horizontal',
        showValue = true,
        formatValue,
        ...input
    } = useComponentProps('Slider', props);
    const own = useRef<HTMLInputElement>(null);
    const merged = useMergedRef(own, ref);
    const [value, setValue] = useControlled(valueProp, defaultValue, onChange);
    useFormReset(own, () => setValue(defaultValue));
    const part = max > min ? (value - min) / (max - min) : 0;
    const commit = () => onCommit?.(Number(own.current?.value ?? value));
    return (
        <Field
            {...{ label, description, error, required, platform, className, style }}
            controlId={id}
        >
            {(control) => (
                <span
                    className="hv-slider"
                    data-orientation={orientation}
                    style={{ '--hv-part': part } as CSSProperties}
                >
                    <input
                        aria-describedby={control.describedBy}
                        aria-invalid={control.invalid}
                        aria-orientation={orientation}
                        aria-valuetext={formatValue?.(value)}
                        {...input}
                        ref={merged}
                        id={control.id}
                        type="range"
                        min={min}
                        max={max}
                        step={step}
                        value={value}
                        className="hv-slider-input"
                        onChange={(e) => setValue(Number(e.target.value))}
                        onPointerUp={(e) => {
                            input.onPointerUp?.(e);
                            commit();
                        }}
                        onKeyUp={(e) => {
                            input.onKeyUp?.(e);
                            if (/^(Arrow|Page|Home|End)/.test(e.key)) commit();
                        }}
                    />
                    {showValue && (
                        <span className="hv-slider-value" aria-hidden="true">
                            {formatValue?.(value) ?? value}
                        </span>
                    )}
                </span>
            )}
        </Field>
    );
});
