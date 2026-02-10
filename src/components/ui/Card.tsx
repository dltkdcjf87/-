import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export const Card = ({ children, className, hoverEffect = true, ...props }: CardProps) => {
  return (
    <div
      className={cn(
        'liquid-glass rounded-2xl p-6 transition-all duration-300',
        hoverEffect && 'hover:scale-[1.01] hover:shadow-2xl hover:border-white/20',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
