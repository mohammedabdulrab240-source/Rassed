import React from 'react';
import { useApp } from '../store/AppStore';
import { STRINGS, pick } from '../i18n/strings';
import { Icon } from './Icon';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  showBack?: boolean;
  onBack?: () => void;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  trailing,
  showBack = true,
  onBack,
}) => {
  const { state, goBack } = useApp();
  const isRtl = state.lang === 'ar';

  return (
    <header className="flex items-center gap-3 px-4 pt-4 pb-3 md:px-6 md:pt-6 md:pb-4 bg-[#F4F6F5]">
      {showBack && (
        <button
          type="button"
          onClick={onBack ?? goBack}
          aria-label={pick(STRINGS.common.back, state.lang)}
          className="w-[44px] h-[44px] shrink-0 rounded-[12px] bg-white border border-[#E3E8E6] flex items-center justify-center text-[#17211F] hover:bg-[#F5F6F4] active:scale-95 transition cursor-pointer"
        >
          <Icon name={isRtl ? 'chevron-right' : 'chevron-left'} size={20} />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-[20px] font-bold leading-tight text-[#17211F] truncate">{title}</h1>
        {subtitle && (
          <p className="text-[12px] text-[#5B6763] leading-snug mt-0.5 truncate">{subtitle}</p>
        )}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </header>
  );
};
