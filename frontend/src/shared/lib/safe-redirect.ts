/**
 * Only allows redirects to a path on this site. Anything else (another origin, "//evil.com",
 * "/\evil.com") falls back, which stops the ?next= parameter being used for open redirects.
 */
export function safeRedirectPath(next: string | null | undefined, fallback: string): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) {
    return fallback;
  }
  return next;
}
