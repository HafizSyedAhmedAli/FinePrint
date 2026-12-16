export type LoginErrors = { email?: string; password?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin(email: string, password: string): LoginErrors {
  const errors: LoginErrors = {};
  if (!EMAIL.test(email.trim())) errors.email = 'Enter a valid email address';
  if (password.length === 0) errors.password = 'Enter your password';
  return errors;
}
