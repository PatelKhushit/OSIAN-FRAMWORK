import { forwardRef } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

const buttonVariants = cva(
  'focus-glow relative inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40',
  {
    variants: {
      variant: {
        primary: 'bg-foreground text-background hover:shadow-[0_0_24px_rgba(255,255,255,0.35)] active:scale-[0.98]',
        secondary: 'border border-border text-foreground hover:border-white/25 hover:bg-white/[0.03] active:scale-[0.98]',
        ghost: 'text-foreground-secondary hover:bg-white/[0.04] hover:text-foreground active:scale-[0.98]',
        danger: 'bg-red-500/90 text-white hover:bg-red-500 active:scale-[0.98]',
      },
      size: {
        small: 'px-4 py-2 text-xs',
        normal: 'px-5 py-3 text-sm',
        large: 'px-6 py-3.5 text-base',
      },
    },
    defaultVariants: { variant: 'primary', size: 'normal' },
  }
);

const Button = forwardRef(function Button({ variant, size, className, children, ...props }, ref) {
  return (
    <button ref={ref} type={props.type || 'button'} className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {children}
    </button>
  );
});

export default Button;
