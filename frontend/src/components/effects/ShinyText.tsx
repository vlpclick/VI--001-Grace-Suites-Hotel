'use client';

import { cn } from '@/lib/utils';

interface ShinyTextProps {
  text: string;
  className?: string;
  disabled?: boolean;
}

export function ShinyText({ text, className, disabled = false }: ShinyTextProps) {
  return (
    <span
      className={cn(
        'inline-block bg-clip-text',
        !disabled &&
          'motion-safe:animate-[grace-shine_5s_linear_infinite] motion-safe:bg-[linear-gradient(120deg,#C6A15B_35%,#FFF6DF_50%,#C6A15B_65%)] motion-safe:bg-[length:220%_100%] motion-safe:text-transparent',
        className,
      )}
    >
      {text}
    </span>
  );
}
