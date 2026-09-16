import * as React from 'react';

import { cn } from '@/lib/utils/cn';

type ButtonStyleProps = {
  variant?: 'primary' | 'ghost' | 'subtle' | 'danger';
  size?: 'sm' | 'md';
  className?: string;
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyleProps;

// Shared pill styling for <button> and link-as-button cases. Never nest
// <Button> inside <Link> — the overlapping tap targets fail the
// target-size audit and nested interactives are invalid HTML.
export function buttonClassName({
  variant = 'primary',
  size = 'md',
  className,
}: ButtonStyleProps = {}) {
  return cn(
    'inline-flex cursor-pointer items-center justify-center rounded-full font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green disabled:opacity-50 disabled:pointer-events-none',
    size === 'md' && 'px-6 py-[13px] text-[14px] leading-none',
    size === 'sm' && 'px-4 py-[9px] text-[13px] leading-none',
    variant === 'primary' && 'bg-green !text-[#0d1a12] hover:bg-[#35b567] font-semibold',
    variant === 'ghost' &&
      'border border-border text-text-dim hover:border-text-faint hover:text-text bg-transparent',
    variant === 'subtle' &&
      'bg-bg-raised border border-border text-text-dim hover:text-text hover:border-text-faint',
    variant === 'danger' &&
      'border border-red-500/20 text-red-400 bg-transparent hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-300',
    className,
  );
}

export function Button({ className, variant = 'primary', size = 'md', ...props }: ButtonProps) {
  return <button className={buttonClassName({ variant, size, className })} {...props} />;
}
