type Rgb = [number, number, number];

/**
 * Splits a hex colour into its channels.
 *
 * @param hex - Three or six digit hex colour, with or without `#`.
 * @returns Red, green and blue from 0 to 255.
 * @throws When the string is not a hex colour.
 */
export function parseHex(hex: string): Rgb {
    let h = hex.trim().replace(/^#/, '');
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h))
        throw new Error(`Helvetile: "${hex}" is not a known accent name or a hex colour.`);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
}

const toHex = (rgb: number[]) =>
    '#' +
    rgb
        .map((v) =>
            Math.round(Math.min(255, Math.max(0, v)))
                .toString(16)
                .padStart(2, '0'),
        )
        .join('');

/**
 * Relative luminance as WCAG defines it.
 *
 * @param hex - Hex colour.
 * @returns Luminance from 0 (black) to 1 (white).
 */
function luminance(hex: string): number {
    const [r, g, b] = parseHex(hex).map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as Rgb;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * WCAG contrast ratio between two colours.
 *
 * @param a - First hex colour.
 * @param b - Second hex colour.
 * @returns A ratio from 1 to 21.
 */
export function contrastRatio(a: string, b: string): number {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
    return (hi + 0.05) / (lo + 0.05);
}

/**
 * Picks the text colour for a fill: white when it reaches 4.5:1, otherwise black.
 *
 * @param background - Hex colour behind the text.
 * @returns White or black.
 */
export function pickForeground(background: string): '#ffffff' | '#000000' {
    return contrastRatio(background, '#ffffff') >= 4.5 ? '#ffffff' : '#000000';
}

/**
 * Mixes a colour towards white or black.
 *
 * @param hex - Hex colour to start from.
 * @param amount - From -1 (black) to 1 (white).
 * @returns The mixed hex colour.
 */
export function shade(hex: string, amount: number): string {
    const target = amount > 0 ? 255 : 0;
    return toHex(parseHex(hex).map((v) => v + (target - v) * Math.abs(amount)));
}

/**
 * Lightens or darkens an accent until it reads at 4.5:1 as text on every background given.
 *
 * @param accent - Hex colour to adjust.
 * @param backgrounds - Hex colours the text may sit on.
 * @returns The closest readable hex colour.
 */
export function readableAccent(accent: string, ...backgrounds: string[]): string {
    const direction = luminance(backgrounds[0]!) < 0.18 ? 1 : -1;
    for (let step = 0; step <= 1; step += 0.04) {
        const candidate = shade(accent, direction * step);
        if (backgrounds.every((bg) => contrastRatio(candidate, bg) >= 4.5)) return candidate;
    }
    return direction > 0 ? '#ffffff' : '#000000';
}
