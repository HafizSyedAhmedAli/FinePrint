import { describe, expect, it } from 'vitest';
import { isUnreadable } from './library';

describe('isUnreadable', () => {
  it('is true only when the server says the row cannot be read', () => {
    expect(isUnreadable({ readable: false })).toBe(true);
    expect(isUnreadable({ readable: true })).toBe(false);
  });

  it('treats a server that does not send the flag as readable', () => {
    expect(isUnreadable({})).toBe(false);
  });
});
