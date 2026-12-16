import { describe, expect, it } from 'vitest';
import { safeRedirectPath } from './safe-redirect';

describe('safeRedirectPath', () => {
  it('keeps a path on this site', () => {
    expect(safeRedirectPath('/analyze?x=1', '/')).toBe('/analyze?x=1');
  });

  it.each([null, undefined, '', 'analyze', 'https://evil.com', '//evil.com', '/\\evil.com'])(
    'falls back for %s',
    (value) => {
      expect(safeRedirectPath(value, '/fallback')).toBe('/fallback');
    },
  );
});
