'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { login, register } from '@/entities/session';
import { routes } from '@/shared/config';
import { Button, Lock, Mail, TextField, UserPlus } from '@/shared/ui';
import { registerErrorMessage } from '../model/error-message';
import { MIN_PASSWORD_LENGTH, validateRegister, type RegisterErrors } from '../model/validate';

export function RegisterForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') ?? '').trim();
    const password = String(data.get('password') ?? '');
    const confirm = String(data.get('confirm') ?? '');

    const found = validateRegister(email, password, confirm);
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await register({ email, password });
      // Registering does not sign the person in, so do that now.
      await login({ email, password });
      router.replace(routes.analyze);
    } catch (error) {
      setFormError(registerErrorMessage(error));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {formError ? (
        <p
          role="alert"
          className="rounded-xl bg-red-500/15 p-3 text-sm text-red-200 ring-1 ring-red-400/40"
        >
          {formError}
        </p>
      ) : null}
      <TextField
        variant="auth"
        icon={<Mail />}
        placeholder="Enter your email address"
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        error={errors.email}
      />
      <TextField
        variant="auth"
        icon={<Lock />}
        placeholder="Create a password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        error={errors.password}
      />
      <TextField
        variant="auth"
        icon={<Lock />}
        placeholder="Repeat your password"
        label="Confirm password"
        name="confirm"
        type="password"
        autoComplete="new-password"
        error={errors.confirm}
      />
      <Button type="submit" variant="brand" disabled={submitting}>
        <UserPlus className="size-6" />
        {submitting ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  );
}
