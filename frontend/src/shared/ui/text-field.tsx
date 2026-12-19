'use client';

import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from './icons';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label: string;
  error?: string;
  hint?: string;
  /** "auth" is the dark, rounded look used on the sign-in pages. */
  variant?: 'default' | 'auth';
  icon?: ReactNode;
};

export function TextField({ label, error, hint, variant = 'default', icon, ...input }: Props) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const [revealed, setRevealed] = useState(false);
  const describedBy = error ? errorId : hint ? hintId : undefined;

  if (variant === 'auth') {
    const isPassword = input.type === 'password';
    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="text-[0.95rem] font-medium text-white">
          {label}
        </label>
        <div className="relative">
          {icon ? (
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-white/85 [&>svg]:size-6">
              {icon}
            </span>
          ) : null}
          <input
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={`h-14 w-full rounded-xl border border-white/15 bg-white/[0.04] pr-12 text-white transition-[border-color,box-shadow] outline-none placeholder:text-white/45 focus:border-[#34f5b4] focus:ring-4 focus:ring-[#34f5b4]/15 aria-invalid:border-red-400 aria-invalid:focus:ring-red-400/15 ${icon ? 'pl-14' : 'pl-4'}`}
            {...input}
            type={isPassword && revealed ? 'text' : input.type}
          />
          {isPassword ? (
            <button
              type="button"
              // Not named "password": form tests find the field by its label.
              aria-label={revealed ? 'Hide characters' : 'Show characters'}
              aria-pressed={revealed}
              onClick={() => setRevealed((v) => !v)}
              className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-white/80 transition-colors hover:text-[#34f5b4] focus-visible:ring-2 focus-visible:ring-[#34f5b4] focus-visible:outline-none"
            >
              {revealed ? <Eye className="size-6" /> : <EyeOff className="size-6" />}
            </button>
          ) : null}
        </div>
        {error ? (
          <p id={errorId} className="text-sm text-red-300">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-white/55">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="rounded border border-neutral-400 px-3 py-2 aria-invalid:border-red-600"
        {...input}
      />
      {error ? (
        <p id={errorId} className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
