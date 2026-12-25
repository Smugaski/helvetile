/** Builds a flat landscape as an SVG address, so the examples need no downloads. */
function picture(sky: string, disc: string, ...hills: string[]): string {
    const shapes = [
        'M0 210 90 120 150 180 240 80 330 190 400 130V300H0Z',
        'M0 230 120 180 230 230 320 190 400 220V300H0Z',
        'M0 262 200 240 400 266V300H0Z',
    ];
    const paths = hills.map((fill, i) => `<path fill="${fill}" d="${shapes[i]}"/>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><path fill="${sky}" d="M0 0h400v300H0z"/><circle cx="300" cy="70" r="28" fill="${disc}"/>${paths}</svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export const lake = picture('#7fc4e8', '#fff4c4', '#4d6f8c', '#2f5a4a', '#1d7fae');
export const dunes = picture('#f3a35c', '#fff0c9', '#c4703a', '#a2532b', '#7a3a20');
export const night = picture('#14213d', '#f1f1e6', '#24375e', '#1a2947', '#0d1629');
