/**
 * Resolve a public asset path against the app's base path.
 *
 * The base path is injected by the server in app.blade.php
 * (`window.APP_BASE_PATH`, derived from APP_URL). This lets the same
 * build work whether the app is served from the domain root or from a
 * subdirectory like `/buddyscript`.
 */
const BASE = (typeof window !== 'undefined' && window.APP_BASE_PATH
    ? window.APP_BASE_PATH
    : ''
).replace(/\/+$/, '');

export function asset(path) {
    return BASE + '/' + String(path).replace(/^\/+/, '');
}

/** The app base path, e.g. "" at the domain root or "/buddyscript". */
export const basePath = BASE;

export default asset;
