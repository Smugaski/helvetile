import { accentAliases, accents } from './accents.js';
import {
    defaultTheme,
    themeVars,
    type ColorMode,
    type ModeSetting,
    type Theme,
} from './createTheme.js';

/** Id of the style element that the inline script adds. */
export const FLASH_STYLE_ID = 'hv-theme-script';
/** The part of the theme that people choose. */
interface Choice {
    mode: ModeSetting;
    accent: string;
}

/**
 * Writes the colour rules that stand in until React has rendered. Type sizes come from the server.
 *
 * @param theme - Complete theme.
 * @param mode - Mode to write rules for.
 * @param accent - Accent name or hex colour.
 * @returns A stylesheet for the outermost provider.
 */
function colorCss(theme: Theme, mode: ColorMode, accent: string): string {
    const desktop = themeVars(theme, mode, accent, 'desktop') as Record<string, string>;
    const phone = Object.entries(themeVars(theme, mode, accent, 'phone'));
    const write = (vars: [string, string][]) =>
        vars
            .filter(([k]) => !/^--hv-(type|font|space|curve|motion)/.test(k))
            .map(([k, v]) => `${k}:${v}!important`)
            .join(';');
    const root = '.hv-root:not(.hv-root .hv-root)';
    return `${root}{${write(Object.entries(desktop))}}@media(max-width:${theme.breakpoint - 0.02}px){${root}{${write(phone.filter(([k, v]) => desktop[k] !== v))}}}`;
}

const cssFor = (theme: Theme, accent: string) => ({
    dark: colorCss(theme, 'dark', accent),
    light: colorCss(theme, 'light', accent),
});

/**
 * Reads a remembered choice, ignoring anything missing, corrupt or no longer valid.
 *
 * @param key - `localStorage` key.
 * @returns The choice, or null.
 */
export function readStored(key: string): Choice | null {
    try {
        const data = JSON.parse(localStorage.getItem(key) ?? 'null') as Partial<Choice> | null;
        if (!data || !['dark', 'light', 'system'].includes(data.mode ?? '')) return null;
        const accent = data.accent ?? '';
        if (
            !(accent in accents) &&
            !(accent in accentAliases) &&
            !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(accent)
        )
            return null;
        return { mode: data.mode!, accent };
    } catch {
        return null; // blocked storage or corrupt data: use the defaults
    }
}

/**
 * Remembers a choice. Fails quietly when storage is full or blocked.
 *
 * @param key - `localStorage` key.
 * @param theme - Theme the colours come from.
 * @param choice - Mode and accent to remember.
 */
export function writeStored(key: string, theme: Theme, choice: Choice): void {
    try {
        localStorage.setItem(key, JSON.stringify({ ...choice, css: cssFor(theme, choice.accent) }));
    } catch {
        /* storage full or blocked: the choice lasts for this visit */
    }
}

/** Options for {@link getThemeScript}. */
export interface ThemeScriptOptions extends Partial<Choice> {
    /** The same key given to `ThemeProvider`. */
    storageKey: string;
    theme?: Theme;
}

/**
 * Builds the source of an inline `<script>` for the document head. It applies a remembered theme
 * before first paint, so server-rendered pages do not flash the default one.
 *
 * @param options - The same key, theme, mode and accent given to `ThemeProvider`.
 * @returns JavaScript source.
 */
export function getThemeScript({
    storageKey,
    theme = defaultTheme,
    mode = theme.mode,
    accent = theme.accent,
}: ThemeScriptOptions): string {
    const fallback = JSON.stringify({ mode, css: cssFor(theme, accent) }).replace(/</g, '\\u003c');
    const key = JSON.stringify(storageKey).replace(/</g, '\\u003c');
    return (
        `(function(){try{var f=${fallback},s=null;try{s=JSON.parse(localStorage.getItem(${key}))}catch(e){}` +
        `if(!s||!s.css)s=f;var m=s.mode==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):s.mode;` +
        `var e=document.createElement('style');e.id='${FLASH_STYLE_ID}';e.textContent=s.css[m]||'';document.head.appendChild(e)}catch(e){}})()`
    );
}
