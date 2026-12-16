import { describe, expect, it } from 'vitest';
import { validateLogin } from './validate';

describe('validateLogin', () => {
  it('accepts a valid email and a password', () => {
    expect(validateLogin('a@b.com', 'x')).toEqual({});
  });

  it.each(['', 'abc', 'a@b', 'a b@c.com'])('rejects the email "%s"', (email) => {
    expect(validateLogin(email, 'x').email).toBeDefined();
  });

  it('rejects an empty password', () => {
    expect(validateLogin('a@b.com', '').password).toBeDefined();
  });
});
