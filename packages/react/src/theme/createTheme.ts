import { resolveAccent, type AccentName } from './accents.js';
import { pickForeground, readableAccent, shade, parseHex } from './color.js';

/** A colour mode that can be on screen. */
export type ColorMode = 'dark' | 'light';
/** A colour mode setting. `system` follows the device. */
export type ModeSetting = ColorMode | 'system';
/** The two forms every component has. */
export type Platform = 'desktop' | 'phone';
/** `auto` follows the viewport width. */
export type PlatformSetting = Platform | 'auto';

/** The colours of one mode. */
export interface Palette {
    /** Page background on desktop. */
    background: string;
    /** Page background in the phone form. */
    phoneBackground: string;
    foreground: string;
    /** Secondary text. */
    subtle: string;
    disabled: string;
    /** App bars, menus and other chrome. */
    chrome: string;
    /** The same in the phone form, where the page is black. */
    phoneChrome: string;
    /** Flyouts, menus and dialogs on desktop. */
    surface: string;
    border: string;
    /** Hover fill for controls. */
    hover: string;
    fieldBackground: string;
    fieldForeground: string;
    fieldBorder: string;
    fieldPlaceholder: string;
    error: string;
    warning: string;
    success: string;
}

/** Steps of the type ramp. */
export type TypeVariant =
    | 'header'
    | 'subheader'
    | 'title'
    | 'subtitle'
    | 'body'
    | 'base'
    | 'caption'
    | 'panoramaTitle'
    | 'pivotHeader';
/** Size in pixels, weight and unitless line height of one step. */
export interface TypeStyle {
    size: number;
    weight: number;
    lineHeight: number;
}
/** A complete type ramp. */
export type TypeScale = Record<TypeVariant, TypeStyle>;

/** Everything that can be themed. */
export interface Theme {
    /** Default colour mode, used when the provider has no `mode`. */
    mode: ModeSetting;
    /** Default accent, used when the provider has no `accent`. */
    accent: AccentName | (string & {});
    /** Text colour on accent fills. Picked for contrast when omitted; `#ffffff` gives the original look. */
    accentForeground?: string;
    colors: Record<ColorMode, Palette>;
    typography: { fontFamily: string; desktop: TypeScale; phone: TypeScale };
    /** Base spacing unit in pixels. */
    spacing: number;
    motion: { curve: string; /** Multiplies every duration; 0 turns motion off. */ scale: number };
    /** Viewports narrower than this many pixels get the phone form. */
    breakpoint: number;
    /** Default props per component, keyed by component name. */
    components: Record<string, { defaultProps?: Record<string, unknown> }>;
}

type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;
/** A partial {@link Theme}. Anything left out keeps its stock value. */
export type ThemeOverrides = Omit<DeepPartial<Theme>, 'components' | 'accent'> &
    Pick<Partial<Theme>, 'components' | 'accent'>;

/**
 * Shorthand for one step of a type ramp.
 *
 * @param size - Size in pixels.
 * @param weight - Font weight.
 * @param lineHeight - Unitless line height.
 * @returns The step.
 */
const t = (size: number, weight: number, lineHeight = 1.3): TypeStyle => ({
    size,
    weight,
    lineHeight,
});

/** The stock theme: Windows 8.1 values on desktop, Windows Phone 8 values on phones. */
export const defaultTheme: Theme = {
    mode: 'dark',
    accent: 'cobalt',
    colors: {
        dark: {
            background: '#1d1d1d',
            phoneBackground: '#000000',
            foreground: '#ffffff',
            subtle: '#a8a8a8',
            disabled: 'rgba(255,255,255,0.4)',
            chrome: '#2b2b2b',
            phoneChrome: '#1f1f1f',
            surface: '#2b2b2b',
            border: 'rgba(255,255,255,0.4)',
            hover: 'rgba(255,255,255,0.13)',
            fieldBackground: '#d2d2d2',
            fieldForeground: '#000000',
            fieldBorder: 'transparent',
            fieldPlaceholder: '#4a4a4a',
            error: '#ff8a75',
            warning: '#f0a30a',
            success: '#7ccf3a',
        },
        light: {
            background: '#ffffff',
            phoneBackground: '#ffffff',
            foreground: '#000000',
            subtle: '#5e5e5e',
            disabled: 'rgba(0,0,0,0.4)',
            chrome: '#e6e6e6',
            phoneChrome: '#e6e6e6',
            surface: '#ffffff',
            border: 'rgba(0,0,0,0.44)',
            hover: 'rgba(0,0,0,0.13)',
            fieldBackground: '#ffffff',
            fieldForeground: '#000000',
            fieldBorder: '#8a8a8a',
            fieldPlaceholder: '#5e5e5e',
            error: '#b81000',
            warning: '#8a4b00',
            success: '#0a6e0a',
        },
    },
    typography: {
        fontFamily: "'Segoe UI', 'Segoe WP', 'Selawik', 'Open Sans', system-ui, sans-serif",
        desktop: {
            header: t(56, 200, 1.15),
            subheader: t(26.667, 200, 1.2),
            title: t(20, 300, 1.25),
            subtitle: t(14.667, 600),
            body: t(14.667, 400, 1.36),
            base: t(14.667, 600, 1.36),
            caption: t(12, 400),
            panoramaTitle: t(120, 200, 1),
            pivotHeader: t(26.667, 200, 1.2),
        },
        phone: {
            header: t(54, 300, 1.1),
            subheader: t(32, 300, 1.15),
            title: t(24, 350, 1.2),
            subtitle: t(17, 600),
            body: t(15, 400, 1.36),
            base: t(17, 400, 1.3),
            caption: t(14, 400),
            panoramaTitle: t(127.5, 300, 1),
            pivotHeader: t(44, 300, 1.15),
        },
    },
    spacing: 4,
    motion: { curve: 'cubic-bezier(0.1, 0.9, 0.2, 1)', scale: 1 },
    breakpoint: 640,
    components: {},
};

const isObject = (v: unknown): v is Record<string, unknown> =>
    typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Merges plain objects deeply, without changing either one.
 *
 * @param base - Complete object.
 * @param over - Partial object whose values win.
 * @returns A new merged object.
 */
function merge<T>(base: T, over: unknown): T {
    if (!isObject(over)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [key, value] of Object.entries(over)) {
        if (value === undefined) continue;
        out[key] = isObject(value) && isObject(out[key]) ? merge(out[key], value) : value;
    }
    return out as T;
}

/**
 * Builds a complete theme from overrides.
 *
 * @param overrides - Values to change.
 * @param base - Theme to extend. Defaults to the stock theme.
 * @returns The complete theme.
 * @example
 * const theme = createTheme({ accent: 'crimson', breakpoint: 720 });
 */
export function createTheme(overrides: ThemeOverrides = {}, base: Theme = defaultTheme): Theme {
    return merge(base, overrides);
}

/** CSS custom properties, keyed by name. */
export type CssVars = Record<`--hv-${string}`, string>;

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());

/**
 * Works out the CSS variables for one combination of mode, accent and platform.
 *
 * @param theme - Complete theme.
 * @param mode - Mode on screen.
 * @param accentSetting - Accent name or hex colour.
 * @param platform - Which type ramp and page background to use.
 * @returns The variables to set on the provider element.
 */
export function themeVars(
    theme: Theme,
    mode: ColorMode,
    accentSetting: string,
    platform: Platform,
): CssVars {
    const palette = theme.colors[mode];
    const {
        background: desktopBackground,
        phoneBackground,
        chrome: desktopChrome,
        phoneChrome,
        ...rest
    } = palette;
    const background = platform === 'phone' ? phoneBackground : desktopBackground;
    const chrome = platform === 'phone' ? phoneChrome : desktopChrome;
    const accent = resolveAccent(accentSetting);
    parseHex(accent); // throws a helpful error for unknown names
    const solid = (c: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c);
    const vars: CssVars = { '--hv-background': background, '--hv-chrome': chrome };
    for (const [key, value] of Object.entries(rest)) vars[`--hv-${kebab(key)}`] = value;
    const accentForeground = theme.accentForeground ?? pickForeground(accent);
    // Hover and press move away from the text colour, so contrast never drops.
    const away = accentForeground.toLowerCase() === '#000000' ? 1 : -1;
    const grounds = [background, palette.surface, chrome].filter(solid);
    Object.assign(vars, {
        '--hv-accent': accent,
        '--hv-accent-hover': shade(accent, away * 0.12),
        '--hv-accent-press': shade(accent, away * 0.25),
        '--hv-accent-foreground': accentForeground,
        '--hv-accent-text': grounds.length ? readableAccent(accent, ...grounds) : accent,
        '--hv-font': theme.typography.fontFamily,
        '--hv-space': `${theme.spacing}px`,
        '--hv-curve': theme.motion.curve,
        '--hv-motion': String(theme.motion.scale),
    });
    for (const [name, style] of Object.entries(theme.typography[platform])) {
        vars[`--hv-type-${kebab(name)}-size`] = `${+(style.size / 16).toFixed(4)}rem`;
        vars[`--hv-type-${kebab(name)}-weight`] = String(style.weight);
        vars[`--hv-type-${kebab(name)}-line`] = String(style.lineHeight);
    }
    return vars;
}
