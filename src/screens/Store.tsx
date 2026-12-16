import React from 'react';
import { STORE_PRODUCTS } from '../data/mockData';
import { STRINGS, arrowChar, formatNum, pick } from '../i18n/strings';
import { useApp } from '../store/AppStore';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { ScreenHeader } from '../components/ScreenHeader';

export const StoreScreen: React.FC = () => {
  const { state, navigate, showToast } = useApp();
  const lang = state.lang;

  return (
    <div className="pb-6">
      <ScreenHeader
        title={pick(STRINGS.store.title, lang)}
        subtitle={pick(STRINGS.store.subtitle, lang)}
      />

      <div className="px-4 md:px-6 flex flex-col gap-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* Offline S6 card */}
          <Card className="lg:col-span-8 p-4 border-[#FECDCA] bg-[#FEF3F2]/50 flex flex-col justify-between gap-2.5">
            <div className="flex flex-col gap-1.5">
              <div className="text-[15px] font-bold text-[#B42318]">
                {pick(STRINGS.store.s6Offline, lang)}
              </div>
              <p className="text-[13px] text-[#33403C]">{pick(STRINGS.store.noReadings, lang)}</p>
            </div>
            <div className="grid grid-cols-2 md:max-w-[420px] gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigate('sensorDetail')}
                className="h-[44px] rounded-[12px] bg-[#0F6E64] hover:bg-[#0B5249] text-white text-[13px] font-bold px-2 cursor-pointer"
              >
                {pick(STRINGS.water.orderReplacement, lang)}
              </button>
              <button
                type="button"
                onClick={() => showToast(pick(STRINGS.store.restartToast, lang))}
                className="h-[44px] rounded-[12px] bg-white border border-[#D0D7D4] hover:bg-[#F5F6F4] text-[#17211F] text-[13px] font-bold px-2 cursor-pointer"
              >
                {pick(STRINGS.store.restart, lang)}
              </button>
            </div>
          </Card>

          {/* Link row */}
          <button
            type="button"
            onClick={() => navigate('sensors')}
            className="lg:col-span-4 min-h-[44px] lg:min-h-full w-full px-4 py-3 rounded-[14px] bg-white border border-[#E3E8E6] hover:border-[#0F6E64] text-[13px] font-bold text-[#0F6E64] flex items-center justify-between cursor-pointer"
          >
            <span>{pick(STRINGS.store.seeAll15, lang)}</span>
            <span>{arrowChar(lang)}</span>
          </button>
        </div>

        {/* Store section */}
        <div className="flex items-baseline justify-between pt-1">
          <h2 className="text-[15px] font-bold text-[#17211F]">
            {pick(STRINGS.store.storeTitle, lang)}
          </h2>
          <span className="text-[12px] text-[#5B6763]">
            {pick(STRINGS.store.approxPrices, lang)}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-3.5">
          {STORE_PRODUCTS.map((prod) => {
            const tileTone =
              prod.tone === 'amber'
                ? 'bg-[#FEF6E7] text-[#B54708]'
                : prod.tone === 'teal'
                ? 'bg-[#EEF6F5] text-[#0F6E64]'
                : 'bg-[#E8F1FB] text-[#2E7BC4]';

            return (
              <Card key={prod.id} className="p-3.5 md:p-4 flex flex-col justify-between gap-2.5">
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-1">
                    <span
                      className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 ${tileTone}`}
                    >
                      <Icon name={prod.icon} size={18} />
                    </span>
                    {prod.badge && <Badge tone="teal">{pick(prod.badge, lang)}</Badge>}
                  </div>
                  <div className="text-[14px] font-bold text-[#17211F] leading-snug">
                    {pick(prod.name, lang)}
                  </div>
                  <p className="text-[11px] md:text-[12px] text-[#5B6763] leading-relaxed">
                    {pick(prod.description, lang)}
                  </p>
                </div>

                <div className="pt-1 border-t border-[#E3E8E6]/60 flex flex-col gap-1.5">
                  <div className="text-[14px] font-bold text-[#17211F] tabular-nums">
                    ~{formatNum(prod.priceAed)} {pick(STRINGS.common.aed, lang)}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('sensorDetail')}
                    className="min-h-[36px] self-start text-[12px] font-bold text-[#0F6E64] hover:text-[#0B5249] cursor-pointer"
                  >
                    {pick(STRINGS.store.details, lang)} {arrowChar(lang)}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
