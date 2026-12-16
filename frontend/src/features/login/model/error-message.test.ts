import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api';
import { loginErrorMessage } from './error-message';

describe('loginErrorMessage', () => {
  it('explains wrong credentials without saying which part was wrong', () => {
    expect(loginErrorMessage(new ApiError(401, null, null))).toBe('Incorrect email or password.');
  });

  it('rounds the lockout time up to whole minutes', () => {
    expect(loginErrorMessage(new ApiError(429, null, 61))).toBe(
      'Too many failed attempts. Try again in 2 minutes.',
    );
  });

  it('uses the singular for one minute and a default when Retry-After is missing', () => {
    expect(loginErrorMessage(new ApiError(429, null, null))).toMatch(/1 minute\./);
  });

  it('falls back to a generic message', () => {
    expect(loginErrorMessage(new ApiError(500, null, null))).toMatch(/Something went wrong/);
    expect(loginErrorMessage(new Error('network'))).toMatch(/Something went wrong/);
  });
});
