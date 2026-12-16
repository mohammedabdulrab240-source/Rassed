import React from 'react';
import { STRINGS, arrowChar, formatNum, pick } from '../i18n/strings';
import { useApp } from '../store/AppStore';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { ScreenHeader } from '../components/ScreenHeader';

export const AlertsScreen: React.FC = () => {
  const { state, navigate } = useApp();
  const lang = state.lang;

  const cards = [
    {
      id: 'a1',
      borderClass: 'border-[#FECDCA]',
      badgeTone: 'danger' as const,
      badge: { ar: 'عالي', en: 'High' },
      title: { ar: 'الحساس لا يطابق العداد', en: "Sensor doesn't match the meter" },
      text: {
        ar: 'احتمال تسريب قبل الحساس أو خطأ في قراءة العداد.',
        en: 'Possibly a leak before the sensor or a meter reading error.',
      },
      tiles: [
        {
          label: { ar: 'الحساس', en: 'Sensor' },
          val: `${formatNum(38700)} ${pick(STRINGS.common.lShort, lang)}`,
          red: false,
        },
        {
          label: { ar: 'الفاتورة', en: 'Bill' },
          val: `${formatNum(44100)} ${pick(STRINGS.common.lShort, lang)}`,
          red: false,
        },
        {
          label: { ar: 'الفرق', en: 'Difference' },
          val: '14%',
          red: true,
        },
      ],
      linkLabel: { ar: 'افحص التسريب', en: 'Check the leak' },
      onPress: () => navigate('water', { floor: 'ground' }),
    },
    {
      id: 'a2',
      borderClass: 'border-[#FEDF89]',
      badgeTone: 'warning' as const,
      badge: { ar: 'متوسط', en: 'Medium' },
      title: { ar: 'مبلغ الفاتورة لا يطابق الاستهلاك', en: "Bill amount doesn't match usage" },
      text: {
        ar: 'الاستهلاك × التعرفة أقل من المبلغ المطلوب.',
        en: 'Usage × tariff is less than the amount charged.',
      },
      tiles: [
        {
          label: { ar: 'الفاتورة', en: 'Bill' },
          val: `${formatNum(690)} ${pick(STRINGS.common.aed, lang)}`,
          red: false,
        },
        {
          label: { ar: 'المتوقع', en: 'Expected' },
          val: `${formatNum(640)} ${pick(STRINGS.common.aed, lang)}`,
          red: false,
        },
        {
          label: { ar: 'الفرق', en: 'Difference' },
          val: '+7.8%',
          red: false,
        },
      ],
      linkLabel: { ar: 'راجع الفاتورة', en: 'Review the bill' },
      onPress: () => navigate('energy'),
    },
    {
      id: 'a3',
      borderClass: 'border-[#B2DDFF]',
      badgeTone: 'info' as const,
      badge: { ar: 'ملاحظة', en: 'Note' },
      title: { ar: 'زيادة غير معتادة في الماء', en: 'Unusual rise in water' },
      text: {
        ar: 'أعلى من حد 20% المسموح مقارنة بالشهر الماضي.',
        en: 'Above the 20% limit compared to last month.',
      },
      tiles: [
        {
          label: { ar: 'يوليو', en: 'July' },
          val: `${formatNum(42300)} ${pick(STRINGS.common.lShort, lang)}`,
          red: false,
        },
        {
          label: { ar: 'يونيو', en: 'June' },
          val: `${formatNum(32300)} ${pick(STRINGS.common.lShort, lang)}`,
          red: false,
        },
        {
          label: { ar: 'الفرق', en: 'Difference' },
          val: '+31%',
          red: false,
        },
      ],
      linkLabel: { ar: 'قارن الأشهر', en: 'Compare months' },
      onPress: () =>
        navigate('forecast', { compareA: 4, compareB: 5, scrollToCompare: true }),
    },
  ];

  return (
    <div className="pb-6">
      <ScreenHeader
        title={pick(STRINGS.alerts.title, lang)}
        trailing={<Badge tone="danger">{pick(STRINGS.alerts.newBadge, lang)}</Badge>}
      />

      <div className="px-4 md:px-6 flex flex-col gap-3.5">
        <p className="text-[13px] text-[#5B6763] leading-relaxed">
          {pick(STRINGS.alerts.intro, lang)}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 items-stretch">
          {cards.map((c) => (
            <Card key={c.id} className={`p-4 ${c.borderClass} flex flex-col justify-between gap-3`}>
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <Badge tone={c.badgeTone}>{pick(c.badge, lang)}</Badge>
                </div>
                <h2 className="text-[15px] font-bold text-[#17211F]">{pick(c.title, lang)}</h2>
                <p className="text-[13px] text-[#33403C] leading-relaxed">{pick(c.text, lang)}</p>

                <div className="grid grid-cols-3 gap-2">
                  {c.tiles.map((t, i) => (
                    <div key={i} className="rounded-[10px] bg-[#F5F6F4] p-2.5 text-center">
                      <div className="text-[11px] text-[#5B6763]">{pick(t.label, lang)}</div>
                      <div
                        className={`text-[13px] font-bold tabular-nums mt-0.5 ${
                          t.red ? 'text-[#B42318]' : 'text-[#17211F]'
                        }`}
                      >
                        {t.val}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={c.onPress}
                className="self-start min-h-[36px] text-[13px] font-bold text-[#0F6E64] hover:text-[#0B5249] cursor-pointer"
              >
                {pick(c.linkLabel, lang)} {arrowChar(lang)}
              </button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
