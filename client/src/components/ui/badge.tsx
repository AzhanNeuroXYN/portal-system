import React from 'react';
import { cn } from '../../utils/cn.js';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info' | 'danger';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const variants = {
    default: 'border-transparent bg-sky-600 text-white',
    secondary: 'border-transparent bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100',
    destructive: 'border-transparent bg-red-500 text-white',
    outline: 'text-slate-950 border border-slate-300 dark:text-slate-200 dark:border-slate-700',
    success: 'border-transparent bg-emerald-500 text-white',
    warning: 'border-transparent bg-amber-500 text-white',
    info: 'border-transparent bg-sky-500 text-white',
    danger: 'border-transparent bg-red-500 text-white',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
