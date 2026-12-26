import { describe, expect, it } from 'vitest';
import nextConfig from '../../../../next.config';
import { MAX_PDF_BYTES } from './validate-file';

const bytes = (limit: number | string | undefined): number => {
  if (typeof limit === 'number') return limit;
  const match = /^(\d+)\s*mb$/i.exec(limit ?? '');
  return match ? Number(match[1]) * 1024 * 1024 : 0;
};

describe('upload limit', () => {
  it('lets the Next.js proxy forward the largest PDF the form accepts', () => {
    // The multipart envelope adds a few hundred bytes on top of the file.
    const proxyLimit = bytes(nextConfig.experimental?.proxyClientMaxBodySize);
    expect(proxyLimit).toBeGreaterThan(MAX_PDF_BYTES + 1024);
  });
});
