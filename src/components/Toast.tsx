import React from 'react';
import { useApp } from '../store/AppStore';
import { Icon } from './Icon';

export const Toast: React.FC = () => {
  const { state } = useApp();
  if (!state.toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-[88px] md:bottom-6 start-4 end-4 md:start-auto md:end-6 z-50 flex justify-center md:justify-end"
    >
      <div className="w-full max-w-[358px] md:w-auto md:max-w-[420px] bg-[#17211F] text-white rounded-full px-3.5 py-2.5 shadow-lg flex items-center gap-2.5">
        <span className="w-6 h-6 rounded-full bg-[#12B76A] text-white flex items-center justify-center shrink-0">
          <Icon name="check" size={14} strokeWidth={2.5} />
        </span>
        <span className="text-[14px] font-semibold leading-snug text-start">{state.toast.message}</span>
      </div>
    </div>
  );
};
