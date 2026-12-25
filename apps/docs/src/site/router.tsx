import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

/** The current path inside the site, such as `/components/button`. */
function currentPath(): string {
    const path = decodeURI(location.pathname).slice(base.length);
    return path.replace(/\/$/, '') || '/';
}

/** Re-renders when the path changes. */
export function useRoute(): string {
    return useSyncExternalStore((fn) => {
        listeners.add(fn);
        window.addEventListener('popstate', fn);
        return () => {
            listeners.delete(fn);
            window.removeEventListener('popstate', fn);
        };
    }, currentPath);
}

/** Address of a path, for `href`. */
export const url = (path: string) => base + path;

/** Goes to a path without loading the page again. */
export function navigate(path: string): void {
    history.pushState(null, '', url(path));
    window.scrollTo(0, 0);
    notify();
}

/** Click handler for links inside the site. Leaves new-tab clicks to the browser. */
export const follow = (path: string) => (e: MouseEvent) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(path);
};

/** A link to a page of this site. */
export function DocLink({ to, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
    return <a className="doc-link" {...rest} href={url(to)} onClick={follow(to)} />;
}
