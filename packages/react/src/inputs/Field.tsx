'use client';
import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cx, useDomId, type BaseProps } from '../internal/util.js';
import { usePlatform } from '../theme/context.js';

/** Label and help text shared by every form control. */
export interface FieldProps {
    /** Label above the control. */
    label?: ReactNode;
    /** Help text under the control. */
    description?: ReactNode;
    /** Error message. It also marks the control as invalid. */
    error?: ReactNode;
    /** Marks the control as required. */
    required?: boolean;
}

/** Ids and ARIA attributes for the control inside a {@link Field}. */
export interface FieldControl {
    id: string;
    labelId: string;
    describedBy: string | undefined;
    invalid: true | undefined;
}

/** Props for {@link Field}. */
export interface FieldFrameProps
    extends FieldProps, BaseProps, Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'id'> {
    /** Id for the control. Generated when left out. */
    controlId?: string;
    /** The control is a group of inputs, so the label is not tied to a single one. */
    group?: boolean;
    /** Renders the control with the ids it needs. */
    children: (control: FieldControl) => ReactNode;
}

/** Wraps any control with a label, help text and error message, wired up for screen readers. */
export const Field = forwardRef<HTMLDivElement, FieldFrameProps>(function Field(props, ref) {
    const {
        label,
        description,
        error,
        required,
        controlId,
        group,
        platform,
        className,
        children,
        ...rest
    } = props;
    const id = useDomId(controlId);
    const control: FieldControl = {
        id,
        labelId: `${id}-label`,
        describedBy: cx(error && `${id}-error`, description && `${id}-description`) || undefined,
        invalid: error ? true : undefined,
    };
    const text = (
        <>
            {label}
            {required && (
                <span aria-hidden="true" className="hv-field-required">
                    {' *'}
                </span>
            )}
        </>
    );
    return (
        <div
            {...rest}
            ref={ref}
            className={cx('hv-field', className)}
            data-invalid={error ? '' : undefined}
            data-platform={usePlatform(platform)}
        >
            {label && group && (
                <span id={control.labelId} className="hv-field-label">
                    {text}
                </span>
            )}
            {label && !group && (
                <label id={control.labelId} htmlFor={id} className="hv-field-label">
                    {text}
                </label>
            )}
            {children(control)}
            {error && (
                <div id={`${id}-error`} className="hv-field-error" role="alert">
                    {error}
                </div>
            )}
            {description && (
                <div id={`${id}-description`} className="hv-field-description">
                    {description}
                </div>
            )}
        </div>
    );
});

/** Props that place the whole field rather than the control inside it. */
export interface FieldLayoutProps extends FieldProps, BaseProps {
    /** Class for the outer element. */
    className?: string;
    /** Style for the outer element. */
    style?: CSSProperties;
}
