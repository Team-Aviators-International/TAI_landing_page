/**
 * Resolves a public-directory asset path against Vite's configured base URL
 * so assets load cleanly both in local development and on GitHub Pages subpaths.
 */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}${path.replace(/^\/+/, '')}`;
}
