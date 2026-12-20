import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** "brand" is the full-width green button; "outline" the quiet one, both for the dark pages. */
  variant?: 'default' | 'brand' | 'outline';
};

export function Button({ className = '', variant = 'default', ...props }: Props) {
  const looks = {
    brand:
      'fp-btn fp-btn-primary w-full justify-center py-4 text-lg disabled:pointer-events-none disabled:opacity-60',
    outline:
      'fp-btn fp-btn-ghost px-4 py-2 text-sm font-medium whitespace-nowrap disabled:pointer-events-none disabled:opacity-60',
    default:
      'rounded bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-700 disabled:opacity-50',
  };
  const look = looks[variant];
  return <button className={`${look} ${className}`} {...props} />;
}
