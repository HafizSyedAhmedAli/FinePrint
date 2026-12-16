export type RegisterErrors = { email?: string; password?: string; confirm?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 10;
/** The backend hashes with bcrypt, which ignores everything after 72 bytes. */
const MAX_PASSWORD_BYTES = 72;

export function validateRegister(email: string, password: string, confirm: string): RegisterErrors {
  const errors: RegisterErrors = {};
  if (!EMAIL.test(email.trim())) errors.email = 'Enter a valid email address';
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters`;
  } else if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    errors.password = 'Password is too long (72 bytes at most)';
  }
  if (!errors.password && confirm !== password) errors.confirm = 'Passwords do not match';
  return errors;
}
