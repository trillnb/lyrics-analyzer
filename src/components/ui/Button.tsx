import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

export function Button({ variant = 'primary', size = 'md', className = '', children, ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center font-mono transition-colors focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed'

  const variants = {
    primary: 'bg-accent text-bg-base hover:bg-accent-light border border-accent',
    secondary: 'bg-transparent text-text-primary border border-border hover:border-accent hover:text-accent',
    ghost: 'bg-transparent text-text-muted hover:text-text-primary border border-transparent hover:border-border-muted',
    danger: 'bg-transparent text-red-400 border border-red-900 hover:bg-red-900/20',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
