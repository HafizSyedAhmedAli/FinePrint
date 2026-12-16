import { describe, expect, it } from 'vitest';
import { validateRegister } from './validate';

const GOOD = 'correct-horse-battery';

describe('validateRegister', () => {
  it('accepts valid input', () => {
    expect(validateRegister('a@b.com', GOOD, GOOD)).toEqual({});
  });

  it('rejects a bad email', () => {
    expect(validateRegister('nope', GOOD, GOOD).email).toBeDefined();
  });

  it('rejects a short password', () => {
    expect(validateRegister('a@b.com', 'short', 'short').password).toMatch(/at least 10/);
  });

  it('rejects a password over 72 bytes, counting multi-byte characters', () => {
    const long = 'é'.repeat(37); // 74 bytes, 37 characters
    expect(validateRegister('a@b.com', long, long).password).toMatch(/too long/);
  });

  it('rejects a confirmation that does not match', () => {
    expect(validateRegister('a@b.com', GOOD, GOOD + 'x').confirm).toBeDefined();
  });
});
