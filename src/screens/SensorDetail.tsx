import React from 'react';
import { SENSOR_DETAIL_SPECS } from '../data/mockData';
import { STRINGS, formatNum, pick } from '../i18n/strings';
import { useApp } from '../store/AppStore';
import { Card } from '../components/Card';
import { ScreenHeader } from '../components/ScreenHeader';

export const SensorDetailScreen: React.FC = () => {
  const { state, showToast, setInstallOption, toggleSensorOrder } = useApp();
  const lang = state.lang;

  const basePrice = 120;
  const installPrice = state.installOption === 1 ? 50 : 0;
  const totalPrice = basePrice + installPrice;

  const handleOrderToggle = () => {
    const nextOrdered = !state.sensorOrdered;
    toggleSensorOrder();
    if (nextOrdered) {
      showToast(
        lang === 'ar'
          ? `تم طلب حساس S6 البديل (~${formatNum(totalPrice)} درهم) · رقم الطلب 4821`
          : `S6 replacement ordered (~${formatNum(totalPrice)} AED) · order no. 4821`
      );
    } else {
      showToast(pick(STRINGS.sensorDetail.cancelToast, lang));
    }
  };

  return (
    <div className="pb-6">
      <ScreenHeader
        title={pick(STRINGS.sensorDetail.title, lang)}
        subtitle={pick(STRINGS.sensorDetail.subtitle, lang)}
      />

      <div className="px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 flex flex-col gap-3">
          {/* Illustration tile */}
          <Card className="p-4 flex flex-col items-center gap-3">
            <div className="w-full h-[140px] md:h-[180px] rounded-[12px] bg-[#F5F6F4] flex items-center justify-center">
              <svg
                viewBox="0 0 220 110"
                className="w-[200px] md:w-[240px] h-[100px] md:h-[120px]"
                role="img"
                aria-label={pick(STRINGS.sensorDetail.svgAria, lang)}
              >
                {/* Pipe */}
                <rect x="16" y="47" width="188" height="16" rx="4" fill="#2E7BC4" />
                <rect x="26" y="43" width="12" height="24" rx="2" fill="#1849A9" />
                <rect x="182" y="43" width="12" height="24" rx="2" fill="#1849A9" />
                {/* Sensor body */}
                <rect x="76" y="24" width="68" height="62" rx="12" fill="#FFFFFF" stroke="#0F6E64" strokeWidth="3" />
                <circle cx="110" cy="49" r="13" fill="#EEF6F5" stroke="#0F6E64" strokeWidth="2" />
                <path
                  d="M110 41c0 0-5 5.5-5 9a5 5 0 0 0 10 0c0-3.5-5-9-5-9z"
                  fill="#2E7BC4"
                />
                <circle cx="90" cy="72" r="3" fill="#12B76A" />
                <rect x="98" y="70" width="32" height="4" rx="2" fill="#D0D7D4" />
              </svg>
            </div>
            <span className="inline-flex items-center rounded-full bg-[#ECFDF3] border border-[#ABEFC6] px-3 py-1 text-[12px] font-bold text-[#085D3A]">
              {pick(STRINGS.sensorDetail.fitsSpot, lang)}
            </span>
          </Card>

          {/* Product intro */}
          <Card className="p-4 flex flex-col gap-1.5">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-[17px] font-bold text-[#17211F]">
                {pick(STRINGS.sensorDetail.name, lang)}
              </h2>
              <span className="text-[16px] font-bold text-[#0F6E64] tabular-nums whitespace-nowrap">
                ~{formatNum(basePrice)} {pick(STRINGS.common.aed, lang)}
              </span>
            </div>
            <p className="text-[13px] text-[#5B6763]">{pick(STRINGS.sensorDetail.desc, lang)}</p>

            <div className="mt-2 divide-y divide-[#E3E8E6]/70">
              {SENSOR_DETAIL_SPECS.map((spec, idx) => (
                <div key={idx} className="py-2 flex items-center justify-between gap-3 text-[12px]">
                  <span className="text-[#5B6763]">{pick(spec.label, lang)}</span>
                  <span className="font-semibold text-[#17211F] text-end">{pick(spec.value, lang)}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Installation radio cards */}
          <div className="flex flex-col gap-2">
            <h3 className="text-[15px] font-bold text-[#17211F]">
              {pick(STRINGS.sensorDetail.installTitle, lang)}
            </h3>
            {[
              {
                idx: 0 as const,
                label: pick(STRINGS.sensorDetail.selfInstall, lang),
                priceLabel: pick(STRINGS.sensorDetail.free, lang),
              },
              {
                idx: 1 as const,
                label: pick(STRINGS.sensorDetail.techInstall, lang),
                priceLabel: `+50 ${pick(STRINGS.common.aed, lang)}`,
              },
            ].map((opt) => {
              const active = state.installOption === opt.idx;
              return (
                <button
                  key={opt.idx}
                  type="button"
                  onClick={() => setInstallOption(opt.idx)}
                  aria-pressed={active}
                  className={`w-full min-h-[52px] px-3.5 py-3 rounded-[14px] bg-white flex items-center justify-between gap-2 text-start transition-all cursor-pointer ${
                    active ? 'border-2 border-[#0F6E64]' : 'border border-[#E3E8E6]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        active ? 'border-[#0F6E64]' : 'border-[#D0D7D4]'
                      }`}
                    >
                      {active && <span className="w-2.5 h-2.5 rounded-full bg-[#0F6E64]" />}
                    </span>
                    <span className="text-[13px] font-semibold text-[#17211F]">{opt.label}</span>
                  </div>
                  <span className="text-[13px] font-bold text-[#0F6E64] tabular-nums shrink-0">
                    {opt.priceLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Order confirmation or CTA */}
          {state.sensorOrdered && (
            <div className="rounded-[12px] bg-[#ECFDF3] border border-[#ABEFC6] px-3.5 py-3 text-[13px] font-bold text-[#085D3A]">
              {lang === 'ar'
                ? '✓ تم الطلب · رقم 4821 · يوصلك خلال يومين'
                : '✓ Ordered · no. 4821 · arrives in 2 days'}
            </div>
          )}

          <button
            type="button"
            onClick={handleOrderToggle}
            className={`h-[44px] w-full rounded-[12px] text-[14px] font-bold transition-colors cursor-pointer ${
              state.sensorOrdered
                ? 'bg-white border-2 border-[#D92D20] text-[#D92D20] hover:bg-[#FEF3F2]'
                : 'bg-[#0F6E64] hover:bg-[#0B5249] text-white'
            }`}
          >
            {state.sensorOrdered
              ? pick(STRINGS.sensorDetail.cancelOrder, lang)
              : lang === 'ar'
              ? `اطلب الآن · ~${formatNum(totalPrice)} درهم · توصيل خلال يومين`
              : `Order now · ~${formatNum(totalPrice)} AED · delivery in 2 days`}
          </button>
        </div>
      </div>
    </div>
  );
};
