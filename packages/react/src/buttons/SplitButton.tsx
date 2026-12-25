'use client';
import { forwardRef, type ReactNode } from 'react';
import { ChevronDownIcon } from '../icons/index.js';
import { cx } from '../internal/util.js';
import { Menu } from '../overlays/Menu.js';
import { useComponentProps, usePlatform } from '../theme/context.js';
import { Button, type ButtonProps } from './Button.js';

/** Props for {@link SplitButton}. */
export interface SplitButtonProps extends ButtonProps {
    /** Items for the attached menu. */
    menu: ReactNode;
    /** Accessible name of the arrow that opens the menu. */
    menuLabel?: string;
}

/** A main action with related ones in an attached menu. `ref` points at the main button. */
export const SplitButton = forwardRef<HTMLButtonElement, SplitButtonProps>(
    function SplitButton(props, ref) {
        const {
            menu,
            menuLabel = 'More options',
            className,
            style,
            platform: platformProp,
            ...rest
        } = useComponentProps('SplitButton', props);
        const platform = usePlatform(platformProp);
        return (
            <span
                className={cx('hv-split-button', className)}
                style={style}
                data-platform={platform}
            >
                <Button {...rest} platform={platform} ref={ref} />
                <Menu
                    platform={platform}
                    placement="bottom-end"
                    trigger={
                        <Button
                            platform={platform}
                            variant={rest.variant}
                            disabled={rest.disabled}
                            aria-label={menuLabel}
                            icon={<ChevronDownIcon size={12} />}
                        />
                    }
                >
                    {menu}
                </Menu>
            </span>
        );
    },
);
