import React from 'react';
import { VILLA_NAME } from '../data/mockData';
import { STRINGS, pick } from '../i18n/strings';
import { useApp } from '../store/AppStore';
import { BottomNav } from './BottomNav';
import { Icon, IconName } from './Icon';
import { Toast } from './Toast';

interface PhoneFrameProps {
  children: React.ReactNode;
  scrollRef: React.RefObject<HTMLDivElement | null>;
}

const SIDEBAR_TABS: {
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

export const PhoneFrame: React.FC<PhoneFrameProps> = ({ children, scrollRef }) => {
  const { state, currentEntry, switchTab, navigate, setLang } = useApp();
  const lang = state.lang;

  const activeTab = (() => {
    const s = currentEntry.screen;
    if (s === 'energy') return 'energy';
    if (s === 'advisor') return 'advisor';
    if (s === 'water') return 'water';
    if (s === 'forecast') return 'forecast';
    return 'home';
  })();

  return (
    <div className="min-h-[100dvh] w-full bg-[#F4F6F5] flex flex-col md:flex-row">
      {/* Desktop & iPad Sidebar (md+) */}
      <aside
        aria-label={lang === 'ar' ? 'القائمة الجانبية' : 'Sidebar navigation'}
        className="hidden md:flex md:w-[248px] lg:w-[264px] shrink-0 bg-white border-e border-[#E3E8E6] flex-col justify-between p-4 sticky top-0 h-[100dvh]"
      >
        <div className="flex flex-col gap-5">
          {/* Brand */}
          <div className="flex items-center justify-between gap-2 px-2 pt-1">
            <div className="min-w-0">
              <div className="text-[17px] font-bold text-[#0F6E64] leading-tight whitespace-nowrap">
                {lang === 'ar' ? 'نبض · NABD' : 'NABD AI 360'}
              </div>
              <div className="text-[12px] text-[#5B6763] mt-0.5 truncate">
                {pick(VILLA_NAME, lang)}
              </div>
            </div>
            <div
              className="bg-[#F4F6F5] rounded-[10px] p-[2px] flex items-center gap-0.5 border border-[#E3E8E6] shrink-0"
              role="group"
              aria-label={lang === 'ar' ? 'تبديل اللغة' : 'Language switcher'}
            >
              <button
                type="button"
                onClick={() => setLang('ar')}
                aria-pressed={lang === 'ar'}
                aria-label="العربية"
                className={`h-[28px] min-w-[28px] px-1.5 rounded-[8px] text-[11px] font-bold transition-colors cursor-pointer ${
                  lang === 'ar' ? 'bg-[#0F6E64] text-white' : 'text-[#33403C] hover:text-[#17211F]'
                }`}
              >
                ع
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                aria-label="English"
                className={`h-[28px] min-w-[28px] px-1.5 rounded-[8px] text-[11px] font-bold transition-colors cursor-pointer ${
                  lang === 'en' ? 'bg-[#0F6E64] text-white' : 'text-[#33403C] hover:text-[#17211F]'
                }`}
              >
                En
              </button>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav className="flex flex-col gap-1" aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}>
            {SIDEBAR_TABS.map((tab) => {
              const isActive = activeTab === tab.id && currentEntry.screen === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`h-[44px] px-3 rounded-[12px] flex items-center gap-3 text-[14px] transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#EEF6F5] text-[#0F6E64] font-bold'
                      : 'text-[#33403C] font-medium hover:bg-[#F5F6F4] hover:text-[#17211F]'
                  }`}
                >
                  <Icon name={tab.icon} size={19} strokeWidth={isActive ? 2.25 : 1.85} />
                  <span>{pick(tab.label, lang)}</span>
                </button>
              );
            })}
          </nav>

          {/* Secondary Quick Links */}
          <div className="pt-3 border-t border-[#E3E8E6] flex flex-col gap-1">
            {[
              { screen: 'sensors' as const, label: STRINGS.sensors.title, icon: 'sensor' as IconName },
              { screen: 'alerts' as const, label: STRINGS.alerts.title, icon: 'trend-red' as IconName },
              { screen: 'store' as const, label: STRINGS.store.storeTitle, icon: 'flow' as IconName },
            ].map((item) => {
              const isActive = currentEntry.screen === item.screen;
              return (
                <button
                  key={item.screen}
                  type="button"
                  onClick={() => navigate(item.screen)}
                  className={`h-[40px] px-3 rounded-[10px] flex items-center gap-3 text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#EEF6F5] text-[#0F6E64] font-bold'
                      : 'text-[#5B6763] font-medium hover:bg-[#F5F6F4] hover:text-[#17211F]'
                  }`}
                >
                  <Icon name={item.icon} size={17} />
                  <span>{pick(item.label, lang)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom primary CTA */}
        <button
          type="button"
          onClick={() => navigate('optimize')}
          className="h-[44px] px-3.5 rounded-[12px] bg-[#0F6E64] hover:bg-[#0B5249] text-white text-[13px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Icon name="bolt" size={16} />
          <span>{pick(STRINGS.home.optimize, lang)}</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col min-h-[100dvh] relative">
        <main
          ref={scrollRef}
          className="flex-1 pb-[76px] md:pb-0 bg-[#F4F6F5]"
        >
          <div className="w-full md:max-w-[1120px] md:mx-auto">{children}</div>
        </main>
        <Toast />
        {/* Mobile Bottom Nav (< md) */}
        <div className="md:hidden">
          <BottomNav />
        </div>
      </div>
    </div>
  );
};
