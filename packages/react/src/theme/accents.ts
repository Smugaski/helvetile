/** The 20 Windows Phone 8 accent colours. */
export const accents = {
    lime: '#A4C400',
    green: '#60A917',
    emerald: '#008A00',
    teal: '#00ABA9',
    cyan: '#1BA1E2',
    cobalt: '#0050EF',
    indigo: '#6A00FF',
    violet: '#AA00FF',
    pink: '#F472D0',
    magenta: '#D80073',
    crimson: '#A20025',
    red: '#E51400',
    orange: '#FA6800',
    amber: '#F0A30A',
    yellow: '#E3C800',
    brown: '#825A2C',
    olive: '#6D8764',
    steel: '#647687',
    mauve: '#76608A',
    sienna: '#A0522D',
} as const;

/** Windows Phone 7 names for the same slots. */
export const accentAliases = {
    purple: 'violet',
    blue: 'cyan',
    viridian: 'teal',
    mango: 'orange',
} as const;

/** Any built-in accent name, including the Windows Phone 7 aliases. */
export type AccentName = keyof typeof accents | keyof typeof accentAliases;

/**
 * Resolves an accent name or alias to its hex value. Any other string passes through.
 *
 * @param accent - Accent name, alias or hex colour.
 * @returns The hex colour, or the input when it is not a known name.
 * @example
 * resolveAccent('purple'); // "#AA00FF"
 */
export function resolveAccent(accent: string): string {
    const name = (accentAliases as Record<string, string>)[accent] ?? accent;
    return (accents as Record<string, string>)[name] ?? accent;
}
