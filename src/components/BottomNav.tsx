import React from 'react';
import { useApp } from '../store/AppStore';
import { STRINGS, pick } from '../i18n/strings';
import { Icon, IconName } from './Icon';

const TABS: {
  id: 'home' | 'energy' | 'advisor' | 'water' | 'forecast';
  label: { ar: string; en: string };
  icon: IconName;
}[] = [
  { id: 'home', label: STRINGS.nav.home, icon: 'house' },
  { id: 'energy', label: STRINGS.nav.energy, icon: 'bolt' },
  { id: 'advisor', label: STRINGS.nav.ask, icon: 'chat' },
  { id: 'water', label: STRINGS.nav.water, icon: 'drop' },
  { id: 'forecast', label: STRINGS.nav.forecast, icon: 'trending' },
];

export const BottomNav: React.FC = () => {
  const { state, currentEntry, switchTab } = useApp();

  // Map sub-screens to their parent tab highlight
  const activeTab = (() => {
    const s = currentEntry.screen;
    if (s === 'energy') return 'energy';
    if (s === 'advisor') return 'advisor';
    if (s === 'water') return 'water';
    if (s === 'forecast') return 'forecast';
    return 'home';
  })();

  return (
    <nav
      aria-label={state.lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
      className="fixed bottom-0 inset-x-0 h-[76px] bg-white border-t border-[#E3E8E6] grid grid-cols-5 items-center px-1 z-30"
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => switchTab(tab.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-[10px] transition-colors cursor-pointer ${
              isActive ? 'text-[#0F6E64] font-bold' : 'text-[#5B6763] font-medium hover:text-[#17211F]'
            }`}
          >
            <Icon name={tab.icon} size={21} strokeWidth={isActive ? 2.25 : 1.85} />
            <span className="text-[12px] leading-none whitespace-nowrap">{pick(tab.label, state.lang)}</span>
          </button>
        );
      })}
    </nav>
  );
};
