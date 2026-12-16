import React, { useState } from 'react';
import {
  HERO_IMAGE_PATH,
  MONTHLY_BILLS,
  THIS_MONTH_SUMMARY,
  VILLA_NAME,
} from '../data/mockData';
import { STRINGS, formatNum, pick } from '../i18n/strings';
import { useApp } from '../store/AppStore';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';

export const HomeScreen: React.FC = () => {
  const { state, setLang, navigate } = useApp();
  const lang = state.lang;
  const isRtl = lang === 'ar';
  const [selectedMonth, setSelectedMonth] = useState<number>(5); // July default
  const [imgFailed, setImgFailed] = useState(false);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? pick(STRINGS.home.morning, lang) : pick(STRINGS.home.evening, lang);

  const activeBill = MONTHLY_BILLS[selectedMonth];
  const prevBill = selectedMonth > 0 ? MONTHLY_BILLS[selectedMonth - 1] : null;
  const pctChange = prevBill
    ? Math.round(((activeBill.totalAed - prevBill.totalAed) / prevBill.totalAed) * 100)
    : null;

  // Compute tooltip horizontal anchor (%) inside the 6-column chart
  // In LTR, index i goes left->right: center is (i + 0.5) / 6 * 100
  // In RTL, index i goes right->left: center is (5 - i + 0.5) / 6 * 100
  const visualIdx = isRtl ? 5 - selectedMonth : selectedMonth;
  const centerPct = ((visualIdx + 0.5) / 6) * 100;
  // Chart container width inside card ~ 318px, tooltip 150px wide (~47%), clamp center between 24% and 76%
  const clampedCenterPct = Math.max(24, Math.min(76, centerPct));

  return (
    <div className="pb-6 md:pb-8">
      {/* Hero section */}
      <div className="relative h-[250px] md:h-[260px] w-full md:w-auto md:mx-6 md:mt-6 md:rounded-[22px] overflow-hidden bg-[#DDE8E6]">
        {!imgFailed ? (
          <img
            src={HERO_IMAGE_PATH}
            alt={pick(VILLA_NAME, lang)}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-[center_45%]"
          />
        ) : (
          <svg
            viewBox="0 0 390 250"
            className="w-full h-full"
            aria-label={pick(VILLA_NAME, lang)}
          >
            <rect width="390" height="250" fill="#DCE9EE" />
            <rect y="185" width="390" height="65" fill="#C4D7C5" />
            <rect x="65" y="105" width="260" height="90" rx="4" fill="#F8FAF9" />
            <rect x="95" y="55" width="200" height="55" rx="4" fill="#FFFFFF" />
            <rect x="85" y="50" width="220" height="8" rx="3" fill="#2A3A37" />
            <rect x="58" y="100" width="274" height="8" rx="3" fill="#3B4D49" />
            <rect x="115" y="68" width="50" height="28" rx="2" fill="#9FC5D6" />
            <rect x="220" y="68" width="55" height="28" rx="2" fill="#9FC5D6" />
            <rect x="180" y="135" width="30" height="60" rx="2" fill="#A67449" />
            <rect x="95" y="130" width="60" height="40" rx="2" fill="#9FC5D6" />
            <rect x="235" y="130" width="60" height="40" rx="2" fill="#9FC5D6" />
          </svg>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/10 to-black/25 pointer-events-none" />

        {/* Top overlay row */}
        <div className="absolute top-[14px] start-4 end-4 flex items-center gap-2 z-10">
          <button
            type="button"
            onClick={() => navigate('optimize')}
            className="h-[40px] px-3 rounded-full bg-[#0F6E64] hover:bg-[#0B5249] text-white text-[12px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm transition-colors cursor-pointer"
          >
            <Icon name="bolt" size={15} />
            <span>{pick(STRINGS.home.optimize, lang)}</span>
          </button>

          <button
            type="button"
            onClick={() => {}}
            className="h-[34px] px-2.5 rounded-full bg-white/95 text-[#17211F] text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 shadow-sm cursor-default"
          >
            <Icon name="upload" size={13} />
            <span>{pick(STRINGS.home.uploadPlan, lang)}</span>
          </button>

          <div className="flex-1 min-w-0" />

          {/* Language toggle (mobile only; desktop/tablet shows in sidebar) */}
          <div
            className="md:hidden bg-white/[0.94] rounded-[10px] p-[2px] flex items-center gap-0.5 shadow-sm shrink-0"
            role="group"
            aria-label={lang === 'ar' ? 'تبديل اللغة' : 'Language switcher'}
          >
            <button
              type="button"
              onClick={() => setLang('ar')}
              aria-pressed={lang === 'ar'}
              aria-label="العربية"
              className={`h-[28px] min-w-[30px] px-2 rounded-[8px] text-[12px] font-bold transition-colors cursor-pointer ${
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
              className={`h-[28px] min-w-[30px] px-2 rounded-[8px] text-[12px] font-bold transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-[#0F6E64] text-white' : 'text-[#33403C] hover:text-[#17211F]'
              }`}
            >
              En
            </button>
          </div>
        </div>

        {/* Villa greeting card + alert chip */}
        <div className="absolute bottom-[34px] start-4 z-10 flex flex-col items-start gap-1.5">
          <div className="bg-white/[0.94] rounded-[14px] px-3.5 py-2 shadow-sm">
            <p className="text-[11px] text-[#5B6763] font-medium leading-tight">{greeting}</p>
            <h1 className="text-[17px] font-bold text-[#17211F] leading-snug">
              {pick(VILLA_NAME, lang)}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('water', { floor: 'ground' })}
            className="min-h-[32px] px-3 py-1.5 rounded-[16px] bg-white/[0.95] text-[#17211F] text-[12px] font-semibold flex items-center gap-2 shadow-sm hover:bg-white transition-colors cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-[#D92D20] shrink-0" />
            <span>{pick(STRINGS.home.alertChip, lang)}</span>
          </button>
        </div>
      </div>

      {/* Sheet / Responsive Dashboard Grid */}
      <div className="-mt-[22px] md:mt-5 relative z-10 rounded-t-[22px] md:rounded-none bg-[#F5F6F4] md:bg-transparent px-5 md:px-6 pt-[18px] md:pt-0 pb-4 grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4 items-start">
        <div className="lg:col-span-7 flex flex-col gap-3">
        {/* A) Monthly summary header */}
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[16px] font-bold text-[#17211F]">{pick(STRINGS.home.billTitle, lang)}</h2>
          <span className="text-[12px] text-[#5B6763] tabular-nums whitespace-nowrap">
            {pick(STRINGS.home.expectedPrefix, lang)}
            {formatNum(THIS_MONTH_SUMMARY.expectedMonthEndAed)} {pick(STRINGS.common.aed, lang)}
          </span>
        </div>

        {/* B) Electricity & Water cards */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigate('energy')}
            className="bg-white rounded-[16px] p-3.5 shadow-[0_1px_2px_rgba(23,33,31,0.06)] border border-[#E3E8E6]/70 text-start hover:border-[#B54708]/40 transition-colors cursor-pointer flex flex-col gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="w-9 h-9 rounded-[10px] bg-[#FEF6E7] text-[#B54708] flex items-center justify-center shrink-0">
                <Icon name="bolt" size={18} />
              </span>
              <span className="text-[13px] font-bold text-[#33403C]">{pick(STRINGS.home.electricity, lang)}</span>
            </div>
            <div>
              <div className="text-[20px] font-bold text-[#17211F] tabular-nums leading-tight">
                {formatNum(THIS_MONTH_SUMMARY.electricityAed)} {pick(STRINGS.common.aed, lang)}
              </div>
              <div className="text-[12px] text-[#5B6763] tabular-nums mt-0.5">
                <span dir="ltr" className="inline-block">
                  {formatNum(THIS_MONTH_SUMMARY.electricityKwh)} kWh
                </span>
              </div>
            </div>
            <div className="text-[11px] font-semibold text-[#B42318] leading-snug">
              {pick(STRINGS.home.elecTrend, lang)}
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('water', { floor: 'ground' })}
            className="bg-white rounded-[16px] p-3.5 shadow-[0_1px_2px_rgba(23,33,31,0.06)] border border-[#E3E8E6]/70 text-start hover:border-[#2E7BC4]/40 transition-colors cursor-pointer flex flex-col gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="w-9 h-9 rounded-[10px] bg-[#E8F1FB] text-[#2E7BC4] flex items-center justify-center shrink-0">
                <Icon name="drop" size={18} />
              </span>
              <span className="text-[13px] font-bold text-[#33403C]">{pick(STRINGS.home.water, lang)}</span>
            </div>
            <div>
              <div className="text-[20px] font-bold text-[#17211F] tabular-nums leading-tight">
                {formatNum(THIS_MONTH_SUMMARY.waterAed)} {pick(STRINGS.common.aed, lang)}
              </div>
              <div className="text-[12px] text-[#5B6763] tabular-nums mt-0.5">
                {formatNum(THIS_MONTH_SUMMARY.waterLiters)} {pick(STRINGS.common.liters, lang)}
              </div>
            </div>
            <div className="text-[11px] font-semibold text-[#B42318] leading-snug">
              {pick(STRINGS.home.waterTrend, lang)}
            </div>
          </button>
        </div>

        {/* C) 6-month chart card */}
        <Card className="p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-[15px] font-bold text-[#17211F]">{pick(STRINGS.home.chartTitle, lang)}</h3>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-[#5B6763]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#B54708]" />
                {pick(STRINGS.home.elecLegend, lang)}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#2E7BC4]" />
                {pick(STRINGS.home.waterLegend, lang)}
              </span>
            </div>
          </div>
          <p className="text-[11px] text-[#5B6763]">{pick(STRINGS.home.chartHint, lang)}</p>

          {/* Chart area with reserved 64px tooltip space */}
          <div className="relative pt-[68px]">
            {/* Floating tooltip */}
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              style={{ left: `${clampedCenterPct}%`, transform: 'translateX(-50%)' }}
              className="absolute top-0 w-[150px] bg-white border border-[#DDE3E0] rounded-[10px] shadow-[0_4px_12px_rgba(23,33,31,0.08)] px-2.5 py-2 pointer-events-none z-10 transition-all duration-150"
            >
              <div className="text-[12px] font-bold text-[#17211F] mb-1 truncate">
                {pick(activeBill.full, lang)}
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#33403C]">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#B54708]" />
                  {pick(STRINGS.home.elecLegend, lang)}
                </span>
                <span className="font-bold tabular-nums">
                  {formatNum(activeBill.electricityAed)} {pick(STRINGS.common.aed, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#33403C] mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#2E7BC4]" />
                  {pick(STRINGS.home.waterLegend, lang)}
                </span>
                <span className="font-bold tabular-nums">
                  {formatNum(activeBill.waterAed)} {pick(STRINGS.common.aed, lang)}
                </span>
              </div>
            </div>

            {/* 6 columns */}
            <div className="grid grid-cols-6 gap-1 items-end">
              {MONTHLY_BILLS.map((m, idx) => {
                const isSelected = idx === selectedMonth;
                const elecH = Math.max(8, Math.round((m.electricityAed * 80) / 525));
                const waterH = Math.max(8, Math.round((m.waterAed * 80) / 525));
                return (
                  <button
                    key={m.id}
                    type="button"
                    onMouseEnter={() => setSelectedMonth(idx)}
                    onFocus={() => setSelectedMonth(idx)}
                    onClick={() => setSelectedMonth(idx)}
                    aria-label={pick(m.full, lang)}
                    aria-pressed={isSelected}
                    className={`pt-2 pb-1.5 px-1 rounded-[10px] flex flex-col items-center justify-end gap-1.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#EEF1F0]' : 'hover:bg-[#F5F6F4]'
                    }`}
                  >
                    <div className="h-[84px] flex items-end justify-center gap-[3px]">
                      <div
                        style={{ height: `${elecH}px` }}
                        className="w-[13px] rounded-t-[4px] bg-[#B54708] transition-all"
                      />
                      <div
                        style={{ height: `${waterH}px` }}
                        className="w-[13px] rounded-t-[4px] bg-[#2E7BC4] transition-all"
                      />
                    </div>
                    <span
                      className={`text-[11px] leading-none ${
                        isSelected ? 'font-bold text-[#17211F]' : 'font-medium text-[#5B6763]'
                      }`}
                    >
                      {pick(m.short, lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detail row */}
          <div className="bg-[#F5F6F4] rounded-[10px] px-2.5 py-2.5 flex items-center justify-between gap-1.5 text-[11px]">
            <div className="flex items-center gap-1 whitespace-nowrap">
              <span className="font-bold text-[#17211F]">{pick(activeBill.full, lang)}</span>
              <span className="text-[#5B6763]">·</span>
              <span className="text-[#5B6763]">{pick(STRINGS.common.total, lang)}</span>
              <span className="font-bold text-[#17211F] tabular-nums whitespace-nowrap">
                {formatNum(activeBill.totalAed)} {pick(STRINGS.common.aed, lang)}
              </span>
            </div>
            <div className="shrink-0 font-bold tabular-nums whitespace-nowrap">
              {pctChange === null ? (
                <span className="text-[#5B6763]">{pick(STRINGS.home.firstMonth, lang)}</span>
              ) : pctChange >= 0 ? (
                <span className="text-[#B42318]">
                  ↑ {formatNum(pctChange)}% {pick(STRINGS.home.vsPrev, lang)}
                </span>
              ) : (
                <span className="text-[#085D3A]">
                  ↓ {formatNum(Math.abs(pctChange))}% {pick(STRINGS.home.vsPrev, lang)}
                </span>
              )}
            </div>
          </div>
        </Card>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-3">
        {/* D) Important alerts */}
        <Card className="p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#17211F]">
              {pick(STRINGS.home.importantAlerts, lang)}
            </h3>
            <button
              type="button"
              onClick={() => navigate('alerts')}
              className="min-h-[32px] px-2 text-[13px] font-bold text-[#0F6E64] hover:text-[#0B5249] cursor-pointer"
            >
              {pick(STRINGS.common.all, lang)}
            </button>
          </div>

          <div className="divide-y divide-[#E3E8E6]/70">
            <button
              type="button"
              onClick={() => navigate('water', { floor: 'ground' })}
              className="w-full min-h-[52px] py-2.5 flex items-center gap-3 text-start hover:bg-[#F5F6F4]/60 rounded-[8px] px-1 transition-colors cursor-pointer"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#D92D20] shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-semibold text-[#17211F] truncate">
                  {pick(STRINGS.home.alert1Title, lang)}
                </div>
                <div className="text-[12px] text-[#5B6763] truncate">
                  {pick(STRINGS.home.alert1Sub, lang)}
                </div>
              </div>
              <Icon
                name={isRtl ? 'chevron-left' : 'chevron-right'}
                size={18}
                className="text-[#5B6763] shrink-0"
              />
            </button>

            <button
              type="button"
              onClick={() => navigate('water', { floor: 'first' })}
              className="w-full min-h-[52px] py-2.5 flex items-center gap-3 text-start hover:bg-[#F5F6F4]/60 rounded-[8px] px-1 transition-colors cursor-pointer"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#F79009] shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-semibold text-[#17211F] truncate">
                  {pick(STRINGS.home.alert2Title, lang)}
                </div>
                <div className="text-[12px] text-[#5B6763] truncate">
                  {pick(STRINGS.home.alert2Sub, lang)}
                </div>
              </div>
              <Icon
                name={isRtl ? 'chevron-left' : 'chevron-right'}
                size={18}
                className="text-[#5B6763] shrink-0"
              />
            </button>

            <button
              type="button"
              onClick={() => navigate('energy', { openRoom: 'kids' })}
              className="w-full min-h-[52px] py-2.5 flex items-center gap-3 text-start hover:bg-[#F5F6F4]/60 rounded-[8px] px-1 transition-colors cursor-pointer"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#B54708] shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-semibold text-[#17211F] truncate">
                  {pick(STRINGS.home.alert3Title, lang)}
                </div>
                <div className="text-[12px] text-[#5B6763] truncate">
                  {pick(STRINGS.home.alert3Sub, lang)}
                </div>
              </div>
              <Icon
                name={isRtl ? 'chevron-left' : 'chevron-right'}
                size={18}
                className="text-[#5B6763] shrink-0"
              />
            </button>
          </div>
        </Card>

        {/* E) Sensor status link card */}
        <button
          type="button"
          onClick={() => navigate('sensors')}
          className="w-full bg-white rounded-[16px] p-4 shadow-[0_1px_2px_rgba(23,33,31,0.06)] border border-[#E3E8E6]/70 flex items-center gap-3 text-start hover:border-[#0F6E64]/40 transition-colors cursor-pointer"
        >
          <span className="w-10 h-10 rounded-[12px] bg-[#EEF6F5] text-[#0F6E64] flex items-center justify-center shrink-0">
            <Icon name="sensor" size={20} />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-bold text-[#17211F]">
              {pick(STRINGS.home.sensorStatus, lang)}
            </div>
            <div className="text-[12px] font-semibold mt-0.5 flex flex-wrap items-center gap-1">
              <span className="text-[#087443]">{pick(STRINGS.home.sensorsWorking, lang)}</span>
              <span className="text-[#5B6763]">·</span>
              <span className="text-[#B54708]">{pick(STRINGS.home.sensorsAttention, lang)}</span>
              <span className="text-[#5B6763]">·</span>
              <span className="text-[#D92D20]">{pick(STRINGS.home.sensorsOffline, lang)}</span>
            </div>
          </div>
          <Icon
            name={isRtl ? 'chevron-left' : 'chevron-right'}
            size={18}
            className="text-[#5B6763] shrink-0"
          />
        </button>
        </div>
      </div>
    </div>
  );
};
