'use client';
import { useContext, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ThemeContext } from '../theme/context.js';

const subscribe = () => () => {};
const useHydrated = () =>
    useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );

/** Renders into `document.body` while keeping the theme of the place it was used. */
export function Portal({
    children,
    live,
}: {
    children: ReactNode;
    /** Stays reachable while a dialog is open. */ live?: boolean;
}) {
    const { vars, resolvedMode, platform, dir } = useContext(ThemeContext);
    if (!useHydrated()) return null;
    return createPortal(
        <div
            className="hv-root hv-portal"
            data-hv-portal=""
            data-hv-live={live ? '' : undefined}
            data-mode={resolvedMode}
            data-platform={platform}
            dir={dir}
            style={vars as CSSProperties}
        >
            {children}
        </div>,
        document.body,
    );
}
