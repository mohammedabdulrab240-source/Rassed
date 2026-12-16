import React from 'react';

export type BadgeTone = 'danger' | 'warning' | 'amber' | 'success' | 'info' | 'neutral' | 'teal';

const TONE_CLASSES: Record<BadgeTone, string> = {
  danger: 'bg-[#FEF3F2] text-[#B42318] border border-[#FECDCA]',
  warning: 'bg-[#FEF0C7] text-[#7A2E0E] border border-[#FEDF89]',
  amber: 'bg-[#FEF6E7] text-[#93370D] border border-[#FEDF89]',
  success: 'bg-[#ECFDF3] text-[#085D3A] border border-[#ABEFC6]',
  info: 'bg-[#E8F1FB] text-[#175CD3] border border-[#B2DDFF]',
  neutral: 'bg-[#EEF1F0] text-[#33403C] border border-[#E3E8E6]',
  teal: 'bg-[#EEF6F5] text-[#0F6E64] border border-[#CBE7E3]',
};

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, tone = 'neutral', className = '' }) => {
  return (
    <span
      className={`inline-flex items-center rounded-[6px] px-[8px] py-[2px] text-[11px] font-bold leading-tight whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
};
