import React from 'react';

const variants = {
  primary: 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 focus-visible:ring-cyan-300',
  secondary: 'border border-slate-700 text-slate-200 hover:border-cyan-400 hover:text-white focus-visible:ring-slate-500',
  ghost: 'text-slate-300 hover:text-white focus-visible:ring-slate-500',
  danger: 'bg-rose-500 text-white hover:bg-rose-400 focus-visible:ring-rose-300',
};

const sizes = {
  normal: 'px-5 py-3 text-sm',
  small: 'px-4 py-2 text-xs',
  large: 'px-6 py-3 text-base',
};

export default function Button({ variant = 'primary', size = 'normal', className = '', children, ...props }) {
  const sizeClass = sizes[size] || sizes.normal;

  return (
    <button
      type={props.type || 'button'}
      className={['inline-flex items-center justify-center rounded-full font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-40', sizeClass, variants[variant], className].join(' ').trim()}
      {...props}
    >
      {children}
    </button>
  );
}
