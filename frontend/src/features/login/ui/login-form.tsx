'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { login } from '@/entities/session';
import { routes } from '@/shared/config';
import { safeRedirectPath } from '@/shared/lib';
import { Button, Lock, Mail, SignIn, TextField } from '@/shared/ui';
import { loginErrorMessage } from '../model/error-message';
import { validateLogin, type LoginErrors } from '../model/validate';

type Props = { next?: string | null };

export function LoginForm({ next }: Props) {
  const router = useRouter();
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') ?? '');
    const password = String(data.get('password') ?? '');

    const found = validateLogin(email, password);
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      router.replace(safeRedirectPath(next, routes.analyze));
    } catch (error) {
      setFormError(loginErrorMessage(error));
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
        placeholder="Enter your password"
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        error={errors.password}
      />
      <Button type="submit" variant="brand" disabled={submitting}>
        <SignIn className="size-6" />
        {submitting ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
