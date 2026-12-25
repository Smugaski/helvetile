'use client';
import { forwardRef } from 'react';
import { ArrowLeftIcon } from '../icons/index.js';
import { cx } from '../internal/util.js';
import { useComponentProps } from '../theme/context.js';
import { IconButton, type IconButtonProps } from './Button.js';

/** Props for {@link BackButton}. */
export interface BackButtonProps extends Omit<IconButtonProps, 'children' | 'label' | 'shape'> {
    /** Accessible name. */
    label?: string;
}

/** The ringed arrow beside a page title. The arrow mirrors in right-to-left layouts. */
export const BackButton = forwardRef<HTMLButtonElement, BackButtonProps>(
    function BackButton(props, ref) {
        const { label = 'Back', className, ...rest } = useComponentProps('BackButton', props);
        return (
            <IconButton {...rest} ref={ref} label={label} className={cx('hv-back', className)}>
                <ArrowLeftIcon />
            </IconButton>
        );
    },
);
