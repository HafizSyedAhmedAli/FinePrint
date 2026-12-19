import { LogoIcon } from '@/shared/ui';

export function Logo({ size = 'md' }: { size?: 'md' | 'sm' }) {
  const text = size === 'md' ? 'text-[1.7rem]' : 'text-2xl';
  const icon = size === 'md' ? 'size-10' : 'size-8';
  return (
    <span className={`flex items-center gap-2.5 font-bold tracking-tight ${text}`}>
      <LogoIcon className={`${icon} text-[#34f5b4] drop-shadow-[0_0_10px_rgb(52_245_180/0.6)]`} />
      <span>
        Fine<span className="fp-grad-text">Print</span>
      </span>
    </span>
  );
}
