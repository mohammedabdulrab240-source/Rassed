import React from 'react';
import { WORKING_SENSORS_CHIPS } from '../data/mockData';
import { STRINGS, arrowChar, pick } from '../i18n/strings';
import { useApp } from '../store/AppStore';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { ScreenHeader } from '../components/ScreenHeader';

export const SensorsScreen: React.FC = () => {
  const { state, navigate } = useApp();
  const lang = state.lang;

  const attentionRows = [
    {
      ids: 'S4 · S5',
      name: { ar: 'الحمام 1', en: 'Bathroom 1' },
      floor: { ar: 'الأرضي', en: 'Ground' },
      reason: { ar: 'رصدوا تسريب بينهم · 0.4 ل/د', en: 'Detected a leak between them · 0.4 L/min' },
      link: { ar: 'شوف المكان', en: 'See where' },
      onPress: () => navigate('water', { floor: 'ground' }),
    },
    {
      ids: 'S9 · S8',
      name: { ar: 'حمام الماستر', en: 'Master bath' },
      floor: { ar: 'الأول', en: 'First' },
      reason: { ar: 'تسريب خفيف بينهم · 0.1 ل/د', en: 'Minor leak between them · 0.1 L/min' },
      link: { ar: 'شوف المكان', en: 'See where' },
      onPress: () => navigate('water', { floor: 'first' }),
    },
    {
      ids: 'E4',
      name: { ar: 'دائرة غرفة الأطفال', en: "Kids' room circuit" },
      floor: { ar: 'الأول', en: 'First' },
      reason: { ar: 'المكيف يستهلك +35% عن المعتاد', en: 'The AC uses +35% more than usual' },
      link: { ar: 'شوف الحل', en: 'See the fix' },
      onPress: () => navigate('energy', { openRoom: 'kids' }),
    },
  ];

  return (
    <div className="pb-6">
      <ScreenHeader
        title={pick(STRINGS.sensors.title, lang)}
        subtitle={pick(STRINGS.sensors.subtitle, lang)}
      />

      <div className="px-4 md:px-6 flex flex-col gap-4">
        {/* 3 summary tiles */}
        <div className="grid grid-cols-3 gap-2.5 md:gap-3">
          <div className="rounded-[14px] bg-[#ECFDF3] border border-[#ABEFC6] p-3 md:p-4 text-center">
            <div className="text-[22px] md:text-[26px] font-bold text-[#085D3A] tabular-nums leading-tight">9</div>
            <div className="text-[11px] md:text-[12px] font-bold text-[#085D3A] mt-0.5">
              {pick(STRINGS.sensors.working, lang)}
            </div>
          </div>
          <div className="rounded-[14px] bg-[#FFFAEB] border border-[#FEDF89] p-3 md:p-4 text-center">
            <div className="text-[22px] md:text-[26px] font-bold text-[#93370D] tabular-nums leading-tight">5</div>
            <div className="text-[11px] md:text-[12px] font-bold text-[#93370D] mt-0.5">
              {pick(STRINGS.sensors.needAttention, lang)}
            </div>
          </div>
          <div className="rounded-[14px] bg-[#FEF3F2] border border-[#FECDCA] p-3 md:p-4 text-center">
            <div className="text-[22px] md:text-[26px] font-bold text-[#B42318] tabular-nums leading-tight">1</div>
            <div className="text-[11px] md:text-[12px] font-bold text-[#B42318] mt-0.5">
              {pick(STRINGS.sensors.offline, lang)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <div className="flex flex-col gap-4">
            {/* Offline section */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D92D20]" />
                <h2 className="text-[15px] font-bold text-[#17211F]">
                  {pick(STRINGS.sensors.offline, lang)}
                </h2>
              </div>
              <Card className="p-4 border-[#FECDCA] flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[15px] font-bold text-[#17211F]">
                      S6 · {lang === 'ar' ? 'حساس الري' : 'Irrigation sensor'}
                    </div>
                    <div className="text-[12px] text-[#5B6763] mt-0.5">
                      {lang === 'ar' ? 'الحديقة · الطابق الأرضي' : 'Garden · Ground floor'}
                    </div>
                  </div>
                  <Badge tone="danger">{pick(STRINGS.sensors.offline, lang)}</Badge>
                </div>
                <p className="text-[13px] text-[#B42318] font-medium">
                  {pick(STRINGS.sensors.notResponding, lang)}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('sensorDetail')}
                    className="h-[44px] rounded-[12px] bg-[#0F6E64] hover:bg-[#0B5249] text-white text-[13px] font-bold px-2 cursor-pointer"
                  >
                    {pick(STRINGS.water.orderReplacement, lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('water', { floor: 'ground', sensorId: 'S6' })}
                    className="h-[44px] rounded-[12px] bg-white border border-[#D0D7D4] hover:bg-[#F5F6F4] text-[#17211F] text-[13px] font-bold px-2 cursor-pointer"
                  >
                    {pick(STRINGS.sensors.seeWhereIs, lang)}
                  </button>
                </div>
              </Card>
            </div>

            {/* Need attention section */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F79009]" />
                <h2 className="text-[15px] font-bold text-[#17211F]">
                  {pick(STRINGS.sensors.needAttention, lang)}
                </h2>
              </div>
              <Card className="divide-y divide-[#E3E8E6]">
                {attentionRows.map((row, idx) => (
                  <div key={idx} className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge tone="warning">{row.ids}</Badge>
                        <span className="text-[14px] font-bold text-[#17211F]">
                          {pick(row.name, lang)} · {pick(row.floor, lang)}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#5B6763] mt-1">{pick(row.reason, lang)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={row.onPress}
                      className="min-h-[44px] px-2 text-[12px] font-bold text-[#0F6E64] hover:text-[#0B5249] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {pick(row.link, lang)} {arrowChar(lang)}
                    </button>
                  </div>
                ))}
              </Card>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {/* Working normally section */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#087443]" />
                <h2 className="text-[15px] font-bold text-[#17211F]">
                  {pick(STRINGS.sensors.workingNormally, lang)}
                </h2>
              </div>
              <Card className="p-4">
                <div className="flex flex-wrap gap-2">
                  {WORKING_SENSORS_CHIPS.map((chip) => (
                    <span
                      key={chip.id}
                      className="inline-flex items-center gap-1.5 bg-[#F5F6F4] border border-[#E3E8E6] rounded-[10px] px-3 py-2 text-[12px] font-semibold text-[#17211F]"
                    >
                      <span className="text-[#087443] font-bold">{chip.id}</span>
                      <span className="text-[#5B6763]">·</span>
                      <span>{pick(chip.label, lang)}</span>
                    </span>
                  ))}
                </div>
              </Card>
            </div>

            {/* Bottom store link */}
            <button
              type="button"
              onClick={() => navigate('store')}
              className="h-[44px] w-full rounded-[12px] bg-white border border-[#D0D7D4] hover:bg-[#F5F6F4] text-[#0F6E64] text-[14px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>{pick(STRINGS.sensors.storeLink, lang)}</span>
              <span>{arrowChar(lang)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
