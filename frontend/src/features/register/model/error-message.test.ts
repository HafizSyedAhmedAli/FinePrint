import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api';
import { registerErrorMessage } from './error-message';

describe('registerErrorMessage', () => {
  it.each([
    [409, 'An account with this email already exists.'],
    [400, 'Please check your details and try again.'],
    [500, 'Something went wrong. Please try again.'],
  ])('maps status %i', (status, message) => {
    expect(registerErrorMessage(new ApiError(status, null, null))).toBe(message);
  });

  it('handles non-API errors', () => {
    expect(registerErrorMessage(new Error('x'))).toMatch(/Something went wrong/);
  });
});
