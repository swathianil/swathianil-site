/**
 * Prefix an internal site route with Astro's configured BASE_URL
 * so links work both at `/swathianil-site/...` (GitHub Pages) and `/` (custom domain).
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (!base || base === '/') {
    return cleanPath;
  }
  return cleanPath === '/' ? `${base}/` : `${base}${cleanPath}`;
}

export function isActivePath(currentPathname: string, targetPath: string): boolean {
  const normalize = (value: string) => value.replace(/\/+$/, '') || '/';
  const current = normalize(currentPathname);
  const target = normalize(withBase(targetPath));
  if (targetPath === '/') {
    return current === target;
  }
  return current === target || current.startsWith(`${target}/`);
}
