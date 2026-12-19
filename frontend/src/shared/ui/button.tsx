import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** "brand" is the full-width green button used on the sign-in pages. */
  variant?: 'default' | 'brand';
};

export function Button({ className = '', variant = 'default', ...props }: Props) {
  const look =
    variant === 'brand'
      ? 'fp-btn fp-btn-primary w-full justify-center py-4 text-lg disabled:pointer-events-none disabled:opacity-60'
      : 'rounded bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-700 disabled:opacity-50';
  return <button className={`${look} ${className}`} {...props} />;
}
