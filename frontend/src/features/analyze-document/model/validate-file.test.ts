import { describe, expect, it } from 'vitest';
import { formatSize, MAX_PDF_BYTES, validateFile } from './validate-file';

const file = (name: string, type: string, size: number) => ({ name, type, size });

describe('validateFile', () => {
  it('accepts a normal PDF', () => {
    expect(validateFile(file('terms.pdf', 'application/pdf', 5000))).toBeNull();
  });
  it('accepts a PDF whose browser type is empty, by extension', () => {
    expect(validateFile(file('Terms.PDF', '', 5000))).toBeNull();
  });
  it('rejects other file types', () => {
    expect(validateFile(file('photo.png', 'image/png', 5000))).toMatch(/only pdf/i);
  });
  it('rejects files over 10 MB but allows exactly 10 MB', () => {
    expect(validateFile(file('a.pdf', 'application/pdf', MAX_PDF_BYTES + 1))).toMatch(/10 MB/);
    expect(validateFile(file('a.pdf', 'application/pdf', MAX_PDF_BYTES))).toBeNull();
  });
  it('rejects an empty file', () => {
    expect(validateFile(file('a.pdf', 'application/pdf', 0))).toMatch(/empty/);
  });
});

describe('formatSize', () => {
  it('uses B, KB and MB', () => {
    expect(formatSize(512)).toBe('512 B');
    expect(formatSize(2048)).toBe('2 KB');
    expect(formatSize(3 * 1024 * 1024)).toBe('3.0 MB');
  });
});
