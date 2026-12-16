import { ApiError } from '@/shared/api';

export function registerErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 409) return 'An account with this email already exists.';
    if (error.status === 400) return 'Please check your details and try again.';
  }
  return 'Something went wrong. Please try again.';
}
