import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div
      className={`bg-white rounded-[16px] shadow-[0_1px_2px_rgba(23,33,31,0.06)] border border-[#E3E8E6]/70 ${className}`}
    >
      {children}
    </div>
  );
};
