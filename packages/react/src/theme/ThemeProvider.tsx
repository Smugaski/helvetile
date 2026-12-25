'use client';
import {
    forwardRef,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
    type HTMLAttributes,
} from 'react';
import { cx, useIsoLayoutEffect } from '../internal/util.js';
import type { AccentName } from './accents.js';
import { ThemeContext, useMediaQuery, type ThemeContextValue } from './context.js';
import {
    defaultTheme,
    themeVars,
    type ModeSetting,
    type Platform,
    type PlatformSetting,
    type Theme,
} from './createTheme.js';
import { FLASH_STYLE_ID, readStored, writeStored } from './storage.js';

/** Props for {@link ThemeProvider}. */
export interface ThemeProviderProps extends HTMLAttributes<HTMLDivElement> {
    /** Colour mode. `system` follows the device. Inherited when nested. */
    mode?: ModeSetting;
    /** Accent name or hex colour. Inherited when nested. */
    accent?: AccentName | (string & {});
    /** A theme from `createTheme`. Inherited when nested. */
    theme?: Theme;
    /** Forces the desktop or phone form for everything inside. `auto` follows the viewport width. */
    platform?: PlatformSetting;
    /** Form used for server rendering, before the viewport is known. */
    defaultPlatform?: Platform;
    /** Remembers mode and accent changes in `localStorage` under this key. */
    storageKey?: string;
    /** Text direction. Left out, it follows the page. */
    dir?: 'ltr' | 'rtl';
}

/** Supplies the theme and the desktop or phone decision to everything inside it. Providers can be nested. */
export const ThemeProvider = forwardRef<HTMLDivElement, ThemeProviderProps>(
    function ThemeProvider(props, ref) {
        const parent = useContext(ThemeContext);
        const {
            mode: modeProp,
            accent: accentProp,
            theme: themeProp,
            platform: platformProp,
            defaultPlatform = 'desktop',
            storageKey,
            dir: dirProp,
            className,
            style,
            children,
            ...rest
        } = props;
        const theme = themeProp ?? (parent.nested ? parent.theme : defaultTheme);

        // Changes made through useTheme() win until the matching prop changes.
        const [chosen, setChosen] = useState<{ mode?: ModeSetting; accent?: string }>({});
        const [seen, setSeen] = useState({ modeProp, accentProp });
        if (seen.modeProp !== modeProp || seen.accentProp !== accentProp) {
            setSeen({ modeProp, accentProp });
            setChosen((c) => ({
                mode: seen.modeProp !== modeProp ? undefined : c.mode,
                accent: seen.accentProp !== accentProp ? undefined : c.accent,
            }));
        }

        const ownsMode = !parent.nested || modeProp !== undefined || themeProp !== undefined;
        const ownsAccent = !parent.nested || accentProp !== undefined || themeProp !== undefined;
        const mode = ownsMode ? (chosen.mode ?? modeProp ?? theme.mode) : parent.mode;
        const accent = ownsAccent ? (chosen.accent ?? accentProp ?? theme.accent) : parent.accent;

        const prefersLight = useMediaQuery('(prefers-color-scheme: light)');
        const deviceMode = prefersLight ? 'light' : 'dark';
        const resolvedMode = mode === 'system' ? deviceMode : mode;

        const narrow = useMediaQuery(
            `(max-width: ${theme.breakpoint - 0.02}px)`,
            defaultPlatform === 'phone',
        );
        let platform: Platform = narrow ? 'phone' : 'desktop';
        if (platformProp && platformProp !== 'auto') platform = platformProp;
        else if (platformProp === undefined && parent.nested) platform = parent.platform;

        useEffect(() => {
            if (!storageKey) return;
            const stored = readStored(storageKey);
            if (stored) setChosen({ mode: stored.mode, accent: stored.accent });
            // The inline script's stand-in styles are no longer needed once the real choice is rendered.
            const frame = requestAnimationFrame(() =>
                document.getElementById(FLASH_STYLE_ID)?.remove(),
            );
            return () => cancelAnimationFrame(frame);
        }, [storageKey]);

        // Read by the setters, so that two changes in one handler are both remembered.
        const latest = useRef({ mode, accent });
        useIsoLayoutEffect(() => {
            latest.current = { mode, accent };
        });
        const { setMode: parentSetMode, setAccent: parentSetAccent } = parent;
        const setMode = useCallback(
            (next: ModeSetting) => {
                if (!ownsMode) return parentSetMode(next);
                setChosen((c) => ({ ...c, mode: next }));
                latest.current = { ...latest.current, mode: next };
                if (storageKey) writeStored(storageKey, theme, latest.current);
            },
            [ownsMode, parentSetMode, storageKey, theme],
        );
        const setAccent = useCallback(
            (next: string) => {
                if (!ownsAccent) return parentSetAccent(next);
                setChosen((c) => ({ ...c, accent: next }));
                latest.current = { ...latest.current, accent: next };
                if (storageKey) writeStored(storageKey, theme, latest.current);
            },
            [ownsAccent, parentSetAccent, storageKey, theme],
        );

        const dir = dirProp ?? parent.dir;
        const value = useMemo<ThemeContextValue>(
            () => ({
                theme,
                mode,
                resolvedMode,
                accent,
                setMode,
                setAccent,
                platform,
                dir,
                vars: themeVars(theme, resolvedMode, accent, platform),
                nested: true,
            }),
            [theme, mode, resolvedMode, accent, setMode, setAccent, platform, dir],
        );

        return (
            <ThemeContext.Provider value={value}>
                <div
                    {...rest}
                    ref={ref}
                    dir={dirProp}
                    data-mode={resolvedMode}
                    data-platform={platform}
                    className={cx('hv-root', className)}
                    style={{ ...value.vars, ...style } as CSSProperties}
                >
                    {children}
                </div>
            </ThemeContext.Provider>
        );
    },
);
