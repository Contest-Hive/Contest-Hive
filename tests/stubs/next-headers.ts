let current = new Headers();

/** Stand-in for Next's `headers()` so server actions can be unit tested. */
export function headers() {
  return current;
}

export function setTestHeaders(next: Headers | Record<string, string>) {
  current = next instanceof Headers ? next : new Headers(next);
}

export function resetTestHeaders() {
  current = new Headers();
}
