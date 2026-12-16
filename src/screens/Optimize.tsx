import React from 'react';
import { OPTIMIZE_ACTIONS } from '../data/mockData';
import { STRINGS, formatNum, pick } from '../i18n/strings';
import { useApp } from '../store/AppStore';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { ScreenHeader } from '../components/ScreenHeader';

export const OptimizeScreen: React.FC = () => {
  const { state, showToast, toggleOptimizeAction, setAllOptimize } = useApp();
  const lang = state.lang;

  const activeActions = OPTIMIZE_ACTIONS.filter((a) => !state.optimizeOff[a.id]);
  const activeCount = activeActions.length;

  const totalKwh = activeActions
    .filter((a) => a.kind === 'kwh')
    .reduce((acc, a) => acc + a.saving, 0);
  const totalLiters = activeActions
    .filter((a) => a.kind === 'liters')
    .reduce((acc, a) => acc + a.saving, 0);

  const aed = Math.round((totalKwh * 0.3 + (totalLiters / 1000) * 10) / 5) * 5;
  const co2Kg = Math.round((totalKwh * 0.4) / 5) * 5;

  const allActionIds = OPTIMIZE_ACTIONS.map((a) => a.id);
  const anyOn = activeCount > 0;

  const handleUndoAll = () => {
    if (anyOn) {
      setAllOptimize(true, allActionIds);
      showToast(pick(STRINGS.optimize.toastAllOff, lang));
    } else {
      setAllOptimize(false, allActionIds);
      showToast(pick(STRINGS.optimize.toastAllOn, lang));
    }
  };

  const handleSaveReceipt = () => {
    showToast(
      lang === 'ar'
        ? `تم حفظ الإيصال · وفرت ~${formatNum(aed)} درهم هالشهر`
        : `Receipt saved · you saved ~${formatNum(aed)} AED this month`
    );
  };

  const subtitle =
    lang === 'ar'
      ? `${formatNum(activeCount)} من ${formatNum(OPTIMIZE_ACTIONS.length)} إجراءات مفعّلة`
      : `${formatNum(activeCount)} of ${formatNum(OPTIMIZE_ACTIONS.length)} actions on`;

  return (
    <div className="pb-6">
      <ScreenHeader
        title={pick(STRINGS.optimize.title, lang)}
        subtitle={subtitle}
        trailing={
          <span className="w-9 h-9 rounded-full bg-[#ECFDF3] border border-[#ABEFC6] text-[#087443] flex items-center justify-center">
            <Icon name="check" size={18} strokeWidth={2.5} />
          </span>
        }
      />

      <div className="px-4 md:px-6 flex flex-col gap-4">
        {/* 4 KPI tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
          <Card className="p-3.5 md:p-4">
            <div className="text-[11px] text-[#5B6763] font-medium">
              {pick(STRINGS.optimize.monthlySaving, lang)}
            </div>
            <div className="text-[20px] md:text-[22px] font-bold text-[#0F6E64] tabular-nums mt-0.5">
              ~{formatNum(aed)} {pick(STRINGS.common.aed, lang)}
            </div>
          </Card>

          <Card className="p-3.5 md:p-4">
            <div className="text-[11px] text-[#5B6763] font-medium">
              {pick(STRINGS.home.electricity, lang)}
            </div>
            <div className="text-[20px] md:text-[22px] font-bold text-[#17211F] tabular-nums mt-0.5">
              <span dir="ltr" className="inline-block">
                {formatNum(totalKwh)} kWh
              </span>
            </div>
          </Card>

          <Card className="p-3.5 md:p-4">
            <div className="text-[11px] text-[#5B6763] font-medium">
              {pick(STRINGS.home.water, lang)}
            </div>
            <div className="text-[20px] md:text-[22px] font-bold text-[#17211F] tabular-nums mt-0.5">
              {formatNum(totalLiters)} {pick(STRINGS.common.liters, lang)}
            </div>
          </Card>

          <Card className="p-3.5 md:p-4">
            <div className="text-[11px] text-[#5B6763] font-medium">
              {pick(STRINGS.optimize.lessCo2, lang)}
            </div>
            <div className="text-[20px] md:text-[22px] font-bold text-[#17211F] tabular-nums mt-0.5">
              ~{formatNum(co2Kg)} {pick(STRINGS.optimize.kg, lang)}
            </div>
          </Card>
        </div>

        {/* Checklist */}
        <Card className="divide-y divide-[#E3E8E6]">
          {OPTIMIZE_ACTIONS.map((act) => {
            const checked = !state.optimizeOff[act.id];
            const savingLabel =
              act.kind === 'kwh' ? (
                <span dir="ltr" className="inline-block">
                  −{formatNum(act.saving)} kWh
                </span>
              ) : (
                `−${formatNum(act.saving)} ${pick(STRINGS.common.liters, lang)}`
              );

            return (
              <label
                key={act.id}
                className="min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#F5F6F4]/60 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOptimizeAction(act.id)}
                    className="w-5 h-5 accent-[#0F6E64] rounded cursor-pointer shrink-0"
                  />
                  <span
                    className={`text-[13px] md:text-[14px] font-semibold ${
                      checked ? 'text-[#17211F]' : 'text-[#5B6763] line-through'
                    }`}
                  >
                    {pick(act.title, lang)}
                  </span>
                </div>
                <span
                  className={`text-[12px] md:text-[13px] font-bold tabular-nums shrink-0 ${
                    checked ? 'text-[#085D3A]' : 'text-[#5B6763]'
                  }`}
                >
                  {savingLabel}
                </span>
              </label>
            );
          })}
        </Card>

        {/* Action buttons */}
        <div className="grid grid-cols-2 md:max-w-[460px] gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleUndoAll}
            className="h-[44px] rounded-[12px] bg-white border border-[#D0D7D4] hover:bg-[#F5F6F4] text-[#17211F] text-[14px] font-bold cursor-pointer"
          >
            {pick(STRINGS.optimize.undo, lang)}
          </button>
          <button
            type="button"
            onClick={handleSaveReceipt}
            className="h-[44px] rounded-[12px] bg-[#0F6E64] hover:bg-[#0B5249] text-white text-[13px] font-bold px-2 cursor-pointer"
          >
            {pick(STRINGS.optimize.saveReceipt, lang)}
          </button>
        </div>

        <p className="text-[11px] text-[#5B6763] text-center md:text-start pt-1">
          {pick(STRINGS.optimize.footer, lang)}
        </p>
      </div>
    </div>
  );
};
