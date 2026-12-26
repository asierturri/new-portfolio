// Astro leaves BASE_URL available to both rendered pages and browser scripts.
export function withBase(path: `/${string}`, base: string): `/${string}` {
  const prefix = base.replace(/^\/+|\/+$/g, '');
  return prefix ? `/${prefix}${path}` : path;
}

export function sitePath(path: `/${string}`): `/${string}` {
  return withBase(path, import.meta.env?.BASE_URL ?? '/');
}
