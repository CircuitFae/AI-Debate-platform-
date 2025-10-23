import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', hoverable = false, onClick }: CardProps) {
  return (
    <div
      className={`
        bg-slate-800/60
        backdrop-blur-lg
        border border-blue-900/20
        shadow-xl
        rounded-xl p-6
        text-slate-100
        ${hoverable ? 'transition-transform duration-300 ease-out hover:scale-105 hover:border-cyan-400 hover:shadow-2xl' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
