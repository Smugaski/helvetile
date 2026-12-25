'use client';
import {
    createContext,
    createElement,
    useContext,
    useMemo,
    useSyncExternalStore,
    type ReactElement,
    type ReactNode,
} from 'react';
import {
    defaultTheme,
    themeVars,
    type ColorMode,
    type CssVars,
    type ModeSetting,
    type Platform,
    type PlatformSetting,
    type Theme,
} from './createTheme.js';

/** What a provider shares with everything inside it. */
export interface ThemeContextValue {
    theme: Theme;
    /** The setting: `dark`, `light` or `system`. */
    mode: ModeSetting;
    /** What is on screen now: `dark` or `light`. */
    resolvedMode: ColorMode;
    /** Accent name or hex, as set. */
    accent: string;
    setMode: (mode: ModeSetting) => void;
    setAccent: (accent: string) => void;
    platform: Platform;
    /** Text direction set by a provider. Undefined means that it follows the page. */
    dir?: 'ltr' | 'rtl';
    /** The variables on the nearest provider, for portals. */
    vars: CssVars;
    nested: boolean;
}

const noop = () => {};
/** The nearest theme. Without a provider it holds the stock dark theme. */
export const ThemeContext = createContext<ThemeContextValue>({
    theme: defaultTheme,
    mode: 'dark',
    resolvedMode: 'dark',
    accent: 'cobalt',
    setMode: noop,
    setAccent: noop,
    platform: 'desktop',
    vars: themeVars(defaultTheme, 'dark', 'cobalt', 'desktop'),
    nested: false,
});

/**
 * Reads and changes the nearest theme.
 *
 * @returns The current theme, mode, accent and platform, with setters for mode and accent.
 * @example
 * const { mode, setMode, setAccent } = useTheme();
 */
export function useTheme(): Omit<ThemeContextValue, 'vars' | 'nested'> {
    return useContext(ThemeContext);
}

/**
 * Subscribes to a media query.
 *
 * @param query - Media query, such as `(max-width: 639.98px)`.
 * @param serverValue - Result to use on the server and while hydrating.
 * @returns Whether the query matches.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
    const store = useMemo(
        () => ({
            subscribe(notify: () => void) {
                if (typeof window.matchMedia !== 'function') return noop;
                const list = window.matchMedia(query);
                list.addEventListener('change', notify);
                return () => list.removeEventListener('change', notify);
            },
            get: () =>
                typeof window.matchMedia === 'function'
                    ? window.matchMedia(query).matches
                    : serverValue,
        }),
        [query, serverValue],
    );
    return useSyncExternalStore(store.subscribe, store.get, () => serverValue);
}

/**
 * Tells a component whether to render its desktop or phone form.
 *
 * @param override - Forces a form. `auto` and `undefined` follow the provider.
 * @returns The form to render.
 */
export function usePlatform(override?: PlatformSetting): Platform {
    const { platform } = useContext(ThemeContext);
    return override && override !== 'auto' ? override : platform;
}

/**
 * Fills in the theme's default props for a component. Props that were passed always win.
 *
 * @param name - Component name, as used in `theme.components`.
 * @param props - Props the component received.
 * @returns The merged props.
 */
export function useComponentProps<P extends object>(name: string, props: P): P {
    const defaults = useContext(ThemeContext).theme.components[name]?.defaultProps;
    if (!defaults) return props;
    const out = { ...defaults, ...props } as Record<string, unknown>;
    for (const key in defaults) if (out[key] === undefined) out[key] = defaults[key];
    return out as P;
}

/**
 * Forces the desktop or phone form for components inside another one.
 *
 * @param props - The form, and the components.
 * @returns The components, unchanged.
 */
export function PlatformScope({
    platform,
    children,
}: {
    platform: Platform;
    children: ReactNode;
}): ReactElement {
    const outer = useContext(ThemeContext);
    const value = useMemo(() => ({ ...outer, platform }), [outer, platform]);
    return createElement(ThemeContext.Provider, { value }, children);
}
