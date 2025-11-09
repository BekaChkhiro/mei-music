import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card = ({
  children,
  hover = false,
  padding = 'md',
  className = '',
  ...props
}: CardProps) => {
  const paddings = {
    none: '',
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-6'
  };

  return (
    <div
      className={`card ${paddings[padding]} ${hover ? 'hover:scale-105 cursor-pointer' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
