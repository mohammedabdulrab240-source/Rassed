import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MONTHLY_BILLS,
  NIGHT_FLOW_LPM,
  TARIFFS,
} from '../data/mockData';
import { buildForecastData, SeriesModelResult } from '../lib/forecast';
import {
  STRINGS,
  WEEKDAYS_FULL,
  WEEKDAYS_SHORT,
  arrowChar,
  dayCountPhrase,
  formatDec,
  formatNum,
  formatWhen,
  pick,
} from '../i18n/strings';
import { useApp } from '../store/AppStore';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { ScreenHeader } from '../components/ScreenHeader';
import { SegmentedTabs } from '../components/SegmentedTabs';

interface DriverItem {
  key: string;
  label: string;
  diff: number;
  kind: 'elec' | 'water';
}

export const ForecastScreen: React.FC = () => {
  const {
    state,
    navigate,
    showToast,
    setForecastHorizon,
    setCompareMonths,
    setWeatherGroup,
    toggleWeatherAction,
  } = useApp();
  const lang = state.lang;
  const horizon = state.forecast.horizon;
  const compareA = state.forecast.compareA;
  const compareB = state.forecast.compareB;
  const selectedGroup = state.forecast.selectedWeatherGroup;

  const [showAllReasons, setShowAllReasons] = useState(false);
  // Selected point index in chart: 0..29 = past (29 = today), 30..29+H = forecast
  const [elecSelectedIdx, setElecSelectedIdx] = useState<number>(29);
  const [waterSelectedIdx, setWaterSelectedIdx] = useState<number>(29);

  const compareCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (state.forecast.scrollToCompareTick > 0 && compareCardRef.current) {
      compareCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [state.forecast.scrollToCompareTick]);

  const model = useMemo(() => buildForecastData(), []);

  const handleHorizonChange = (h: 1 | 7 | 30) => {
    setForecastHorizon(h);
    setElecSelectedIdx(29);
    setWaterSelectedIdx(29);
  };

  // --- A) Compare two months ---
  const monthA = MONTHLY_BILLS[compareA] ?? MONTHLY_BILLS[3];
  const monthB = MONTHLY_BILLS[compareB] ?? MONTHLY_BILLS[5];
  const sameMonth = compareA === compareB;
  const billDiff = monthB.totalAed - monthA.totalAed;
  const billDiffPct = monthA.totalAed > 0 ? Math.round((Math.abs(billDiff) / monthA.totalAed) * 100) : 0;

  const drivers = useMemo(() => {
    if (sameMonth) return [];
    const items: DriverItem[] = [];
    const partKeys: (keyof typeof monthA.parts)[] = [
      'ac',
      'kids',
      'heater',
      'appl',
      'base',
      'garden',
      'leak',
    ];
    for (const k of partKeys) {
      const d = monthB.parts[k] - monthA.parts[k];
      if (Math.abs(d) < 2) continue;

      let label = '';
      if (k === 'ac') {
        const hotter = monthB.avgTemp > monthA.avgTemp;
        label = hotter
          ? lang === 'ar'
            ? 'المكيفات (الجو أحر)'
            : 'ACs (hotter weather)'
          : lang === 'ar'
          ? 'المكيفات (الجو أبرد)'
          : 'ACs (cooler weather)';
      } else if (k === 'kids') {
        label =
          d > 0
            ? lang === 'ar'
              ? 'عطل مكيف الأطفال'
              : "Kids' AC fault"
            : lang === 'ar'
            ? 'بدون عطل المكيف'
            : 'No AC fault';
      } else if (k === 'heater') {
        label = lang === 'ar' ? 'سخان الماء' : 'Water heater';
      } else if (k === 'appl') {
        label = lang === 'ar' ? 'الأجهزة والإضاءة' : 'Appliances and lights';
      } else if (k === 'base') {
        const bIsSummer = compareB >= 4;
        const aIsBeforeSummer = compareA < 4;
        const aIsSummer = compareA >= 4;
        const bIsBeforeSummer = compareB < 4;
        if (bIsSummer && aIsBeforeSummer) {
          label = lang === 'ar' ? 'الكل بالبيت (إجازة)' : 'Everyone home (holiday)';
        } else if (aIsSummer && bIsBeforeSummer) {
          label = lang === 'ar' ? 'قبل إجازة الصيف' : 'Before the summer holiday';
        } else {
          label = lang === 'ar' ? 'استهلاك البيت' : 'Household use';
        }
      } else if (k === 'garden') {
        label = lang === 'ar' ? 'ري الحديقة' : 'Garden irrigation';
      } else if (k === 'leak') {
        label =
          d > 0
            ? lang === 'ar'
              ? 'التسريب'
              : 'The leak'
            : lang === 'ar'
            ? 'بدون التسريب'
            : 'No leak';
      }

      const kind: 'elec' | 'water' =
        k === 'ac' || k === 'kids' || k === 'heater' || k === 'appl' ? 'elec' : 'water';
      items.push({ key: k, label, diff: d, kind });
    }
    items.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
    return items;
  }, [compareA, compareB, lang, monthA, monthB, sameMonth]);

  const biggestDriver = drivers.length > 0 ? Math.max(...drivers.map((d) => Math.abs(d.diff))) : 1;
  const visibleDrivers = showAllReasons ? drivers : drivers.slice(0, 3);

  // --- C) Weather card computations ---
  const normalTemp = model.electricity.tm;
  const elecBeta = model.electricity.beta;

  const weatherGroups = useMemo(() => {
    if (horizon === 1) {
      return [
        {
          index: 0,
          label: lang === 'ar' ? 'بكرة' : 'Tomorrow',
          shortLabel: lang === 'ar' ? 'بكرة' : 'Tmrw',
          temp: model.temps[60],
          dow: model.futureDows[0],
          kwh: model.electricity.forecast[0],
          tePart: model.electricity.parts[0].te,
        },
      ];
    }
    if (horizon === 7) {
      return Array.from({ length: 7 }, (_, j) => {
        const dow = model.futureDows[j];
        const shortLabel =
          j === 0
            ? lang === 'ar'
              ? 'بكرة'
              : 'Tmrw'
            : WEEKDAYS_SHORT[lang][dow];
        const fullLabel =
          j === 0
            ? lang === 'ar'
              ? 'بكرة'
              : 'Tomorrow'
            : WEEKDAYS_FULL[lang][dow];
        return {
          index: j,
          label: fullLabel,
          shortLabel,
          temp: model.temps[60 + j],
          dow,
          kwh: model.electricity.forecast[j],
          tePart: model.electricity.parts[j].te,
        };
      });
    }
    // H = 30 -> 4 weeks (1-7, 8-14, 15-21, 22-30)
    const ranges = [
      [0, 7],
      [7, 14],
      [14, 21],
      [21, 30],
    ];
    return ranges.map(([start, end], wIdx) => {
      const len = end - start;
      let tSum = 0;
      let kSum = 0;
      let teSum = 0;
      for (let j = start; j < end; j++) {
        tSum += model.temps[60 + j];
        kSum += model.electricity.forecast[j];
        teSum += model.electricity.parts[j].te;
      }
      const wNum = wIdx + 1;
      return {
        index: wIdx,
        label: lang === 'ar' ? `أسبوع ${wNum}` : `Week ${wNum}`,
        shortLabel: lang === 'ar' ? `أسبوع ${wNum}` : `Week ${wNum}`,
        temp: tSum / len,
        dow: 0,
        kwh: kSum,
        tePart: teSum,
      };
    });
  }, [horizon, lang, model]);

  const activeGroup = weatherGroups[selectedGroup] ?? weatherGroups[0];
  const tempDelta = activeGroup.temp - normalTemp;
  const groupState: 'hot' | 'cool' | 'normal' =
    tempDelta >= 1.5 ? 'hot' : tempDelta <= -1.5 ? 'cool' : 'normal';

  const hotDaysCount = useMemo(() => {
    let c = 0;
    for (let j = 0; j < horizon; j++) {
      if (model.temps[60 + j] - normalTemp >= 1.5) c++;
    }
    return c;
  }, [horizon, model.temps, normalTemp]);

  const coolDaysCount = useMemo(() => {
    let c = 0;
    for (let j = 0; j < horizon; j++) {
      if (model.temps[60 + j] - normalTemp <= -1.5) c++;
    }
    return c;
  }, [horizon, model.temps, normalTemp]);

  const tempEffectPct = useMemo(() => {
    const baseWithoutTe = activeGroup.kwh - activeGroup.tePart;
    if (baseWithoutTe === 0) return 0;
    return Math.round((Math.abs(activeGroup.tePart) / baseWithoutTe) * 100);
  }, [activeGroup]);

  const weatherActionKey = `${horizon}-${activeGroup.index}`;
  const weatherActionOn = Boolean(state.forecast.weatherActions[weatherActionKey]);
  const whenPhrase = formatWhen(lang, horizon, activeGroup.index, activeGroup.dow);

  const handleWeatherAction = () => {
    const nextOn = !weatherActionOn;
    toggleWeatherAction(weatherActionKey);

    if (groupState === 'hot') {
      showToast(
        nextOn
          ? lang === 'ar'
            ? `تم · المكيفات بتنضبط على 24° ${whenPhrase}`
            : `Done · ACs will be set to 24° ${whenPhrase}`
          : lang === 'ar'
          ? `تم إلغاء ضبط المكيفات ${whenPhrase}`
          : `AC setting cancelled ${whenPhrase}`
      );
    } else if (groupState === 'cool') {
      showToast(
        nextOn
          ? lang === 'ar'
            ? `تم · وضع التوفير مفعّل ${whenPhrase} (المكيفات على 25°)`
            : `Done · saving mode on ${whenPhrase} (ACs at 25°)`
          : lang === 'ar'
          ? `تم إيقاف وضع التوفير ${whenPhrase}`
          : `Saving mode stopped ${whenPhrase}`
      );
    } else {
      showToast(
        nextOn
          ? lang === 'ar'
            ? 'تم · بنذكّرك الصبح'
            : 'Done · we will remind you in the morning'
          : lang === 'ar'
          ? 'تم إلغاء التذكير'
          : 'Reminder cancelled'
      );
    }
  };

  // --- E) Chart helper ---
  const renderSeriesChart = (
    kind: 'elec' | 'water',
    series: SeriesModelResult,
    selectedIdx: number,
    setSelectedIdx: (idx: number) => void
  ) => {
    const color = kind === 'elec' ? '#B54708' : '#2E7BC4';
    const rate = kind === 'elec' ? TARIFFS.electricityAedPerKwh : TARIFFS.waterAedPerLiter;
    const unit = kind === 'elec' ? 'kWh' : pick(STRINGS.common.liters, lang);
    const title = pick(kind === 'elec' ? STRINGS.home.electricity : STRINGS.home.water, lang);

    const past30 = series.history.slice(30, 60); // 30 values, index 0..29 (29 is today)
    const futureH = series.forecast.slice(0, horizon); // H values

    const forecastSum = futureH.reduce((a, b) => a + b, 0);
    const prevSum = past30.slice(30 - horizon).reduce((a, b) => a + b, 0);
    const pctVsPrev = prevSum > 0 ? Math.round(((forecastSum - prevSum) / prevSum) * 100) : 0;
    const forecastAed = forecastSum * rate;

    const allVals = [...past30, ...futureH];
    const minVal = Math.min(...allVals);
    const maxVal = Math.max(...allVals);
    const yMin = minVal * 0.9;
    const yMax = maxVal * 1.04;
    const ySpan = yMax - yMin || 1;

    const W = 318;
    const H_SVG = 100;
    const padX = 6;
    const padTop = 14;
    const padBot = 10;
    const plotW = W - padX * 2;
    const plotH = H_SVG - padTop - padBot;

    const totalPts = 30 + horizon;
    const getX = (i: number) => padX + (i / Math.max(1, totalPts - 1)) * plotW;
    const getY = (val: number) => padTop + (1 - (val - yMin) / ySpan) * plotH;

    const actualPoints = past30.map((v, i) => `${getX(i).toFixed(1)},${getY(v).toFixed(1)}`).join(' ');
    const forecastPoints = [
      `${getX(29).toFixed(1)},${getY(past30[29]).toFixed(1)}`,
      ...futureH.map((v, j) => `${getX(30 + j).toFixed(1)},${getY(v).toFixed(1)}`),
    ].join(' ');

    const todayX = getX(29);

    // Tooltip info for selectedIdx
    const isActual = selectedIdx < 30;
    const val = isActual ? past30[selectedIdx] : futureH[selectedIdx - 30];
    const offset = isActual ? selectedIdx - 29 : selectedIdx - 29; // today=0, tomorrow=+1, 29 days ago=-29
    const dow = isActual ? model.pastDows[30 + selectedIdx] : model.futureDows[selectedIdx - 30];
    const temp = isActual ? model.temps[30 + selectedIdx] : model.temps[60 + (selectedIdx - 30)];

    const weekdayName = WEEKDAYS_FULL[lang][dow];
    const relStr =
      offset === 0
        ? lang === 'ar'
          ? 'اليوم'
          : 'today'
        : offset === 1
        ? lang === 'ar'
          ? 'بكرة'
          : 'tomorrow'
        : offset < 0
        ? lang === 'ar'
          ? `قبل ${formatNum(Math.abs(offset))} يوم`
          : `${formatNum(Math.abs(offset))} days ago`
        : lang === 'ar'
        ? `بعد ${formatNum(offset)} يوم`
        : `in ${formatNum(offset)} days`;

    const horizonLabel =
      horizon === 1
        ? lang === 'ar'
          ? 'المتوقع بكرة'
          : 'Expected tomorrow'
        : lang === 'ar'
        ? `المتوقع خلال ${formatNum(horizon)} يوم`
        : `Expected over ${formatNum(horizon)} days`;

    const ariaLabel =
      kind === 'elec'
        ? lang === 'ar'
          ? 'رسم الكهرباء: فعلي آخر 30 يوم ومتوقع'
          : 'Electricity chart: last 30 days actual and forecast'
        : lang === 'ar'
        ? 'رسم الماء: فعلي آخر 30 يوم ومتوقع'
        : 'Water chart: last 30 days actual and forecast';

    const pctColor =
      pctVsPrev > 3
        ? 'text-[#B42318]'
        : pctVsPrev < -3
        ? 'text-[#085D3A]'
        : 'text-[#5B6763]';

    const selX = getX(selectedIdx);
    const selY = getY(val);

    return (
      <Card className="p-4 flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[14px] font-bold text-[#17211F]">{title}</div>
            <div className="text-[11px] text-[#5B6763]">{horizonLabel}</div>
          </div>
          <div className="text-end">
            <div className="text-[20px] font-bold text-[#17211F] tabular-nums leading-tight">
              {kind === 'elec' ? (
                <span dir="ltr" className="inline-block">
                  {formatNum(forecastSum)} kWh
                </span>
              ) : (
                <>
                  {formatNum(forecastSum)} {unit}
                </>
              )}
            </div>
            <div className="text-[11px] text-[#5B6763] tabular-nums">
              ~{formatNum(forecastAed)} {pick(STRINGS.common.aed, lang)} ·{' '}
              <span className={`font-bold ${pctColor}`}>
                {pctVsPrev > 0 ? `+${formatNum(pctVsPrev)}%` : `${formatNum(pctVsPrev)}%`}
              </span>{' '}
              {lang === 'ar' ? 'عن الفترة الماضية' : 'vs previous period'}
            </div>
          </div>
        </div>

        {/* SVG Chart */}
        <div dir="ltr" className="relative w-full">
          <svg
            viewBox={`0 0 ${W} ${H_SVG}`}
            className="w-full h-[106px] overflow-visible"
            role="img"
            aria-label={ariaLabel}
          >
            {/* Today dashed line */}
            <line
              x1={todayX}
              y1={padTop}
              x2={todayX}
              y2={H_SVG - padBot}
              stroke="#D0D7D4"
              strokeWidth={1.5}
              strokeDasharray="3 3"
            />
            <text
              x={todayX}
              y={10}
              textAnchor="middle"
              fill="#5B6763"
              fontSize="9"
              fontWeight="600"
            >
              {pick(STRINGS.forecast.today, lang)}
            </text>
            <text x={padX} y={10} textAnchor="start" fill="#5B6763" fontSize="9">
              {formatNum(maxVal)}
            </text>

            {/* Actual solid polyline */}
            <polyline
              fill="none"
              stroke={color}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              points={actualPoints}
            />

            {/* Forecast dashed polyline */}
            <polyline
              fill="none"
              stroke={color}
              strokeWidth={2.2}
              strokeDasharray="5 4"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={forecastPoints}
            />

            {/* Selected point marker */}
            <circle cx={selX} cy={selY} r={5} fill={color} stroke="#FFFFFF" strokeWidth={2} />
          </svg>

          {/* Invisible interactive column buttons */}
          <div className="absolute inset-0 flex">
            {Array.from({ length: totalPts }, (_, idx) => (
              <button
                key={idx}
                type="button"
                onMouseEnter={() => setSelectedIdx(idx)}
                onFocus={() => setSelectedIdx(idx)}
                onClick={() => setSelectedIdx(idx)}
                aria-label={`${title} ${idx + 1}`}
                className="flex-1 h-full bg-transparent cursor-pointer focus:outline-none"
              />
            ))}
          </div>

          <div className="flex items-center justify-between text-[10px] text-[#5B6763] mt-0.5 px-1">
            <span>{pick(STRINGS.forecast.thirtyDaysAgo, lang)}</span>
            <span>{pick(STRINGS.forecast.today, lang)}</span>
            <span>
              {lang === 'ar'
                ? `بعد ${formatNum(horizon)} يوم`
                : `In ${formatNum(horizon)} ${horizon === 1 ? 'day' : 'days'}`}
            </span>
          </div>
        </div>

        {/* Selected point tooltip row */}
        <div className="bg-[#F5F6F4] rounded-[10px] px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span style={{ backgroundColor: color }} className="w-2 h-2 rounded-full shrink-0" />
            <span className="text-[#17211F] font-semibold truncate">
              {weekdayName} · {relStr} · {formatNum(temp)}°
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-bold text-[#17211F] tabular-nums">
              {kind === 'elec' ? (
                <span dir="ltr" className="inline-block">
                  {formatNum(val)} kWh
                </span>
              ) : (
                <>
                  {formatNum(val)} {unit}
                </>
              )}
            </span>
            <Badge tone={isActual ? 'neutral' : 'teal'}>
              {pick(isActual ? STRINGS.forecast.actualTag : STRINGS.forecast.expectedTag, lang)}
            </Badge>
          </div>
        </div>
      </Card>
    );
  };

  // --- F) Forecast drivers ---
  const sumParts = (partsArr: typeof model.electricity.parts) => {
    let base = 0;
    let te = 0;
    let wk = 0;
    let tr = 0;
    for (let j = 0; j < horizon; j++) {
      base += partsArr[j].base;
      te += partsArr[j].te;
      wk += partsArr[j].wk;
      tr += partsArr[j].tr;
    }
    return { base, te, wk, tr };
  };

  const eParts = sumParts(model.electricity.parts);
  const wParts = sumParts(model.water.parts);
  const eTotal = model.electricity.forecast.slice(0, horizon).reduce((a, b) => a + b, 0);
  const wTotal = model.water.forecast.slice(0, horizon).reduce((a, b) => a + b, 0);
  const waterLeakPerDay = Math.min(720, model.water.parts[0].base);
  const waterLeakTotal = waterLeakPerDay * horizon;
  const waterBaseClean = wParts.base - waterLeakTotal;

  const formatSigned = (n: number) => {
    const r = Math.round(n);
    if (r > 0) return { text: `+${formatNum(r)}`, cls: 'text-[#B42318]' };
    if (r < 0) return { text: `−${formatNum(Math.abs(r))}`, cls: 'text-[#085D3A]' };
    return { text: '0', cls: 'text-[#5B6763]' };
  };

  // --- G) Early warnings ---
  const leakNightsOverThreshold = NIGHT_FLOW_LPM.filter((v) => v > 0.05).length;
  const showLeakWarning = leakNightsOverThreshold >= 3;
  const leakWasteL = 720 * horizon;
  const leakWasteAed = Math.round(leakWasteL * TARIFFS.waterAedPerLiter);

  const past30ElecAvg =
    model.electricity.history.slice(30, 60).reduce((a, b) => a + b, 0) / 30;
  const forecastElecAvg = eTotal / horizon;
  const elecRisePct =
    past30ElecAvg > 0 ? Math.round(((forecastElecAvg - past30ElecAvg) / past30ElecAvg) * 100) : 0;
  const showRisingWarning = elecRisePct > 3;
  const maxForecastTemp = Math.max(...model.temps.slice(60, 60 + horizon));

  const peakDayInfo = useMemo(() => {
    if (horizon < 7) return null;
    let bestIdx = 0;
    let bestVal = -Infinity;
    for (let j = 0; j < horizon; j++) {
      if (model.electricity.forecast[j] > bestVal) {
        bestVal = model.electricity.forecast[j];
        bestIdx = j;
      }
    }
    const dow = model.futureDows[bestIdx];
    const offset = bestIdx + 1;
    return {
      weekday: WEEKDAYS_FULL[lang][dow],
      kwh: bestVal,
      temp: model.temps[60 + bestIdx],
      relative:
        offset === 1
          ? lang === 'ar'
            ? 'بكرة'
            : 'Tomorrow'
          : lang === 'ar'
          ? `بعد ${formatNum(offset)} يوم`
          : `In ${formatNum(offset)} days`,
    };
  }, [horizon, lang, model]);

  return (
    <div className="pb-6">
      <ScreenHeader
        title={pick(STRINGS.forecast.title, lang)}
        subtitle={pick(STRINGS.forecast.subtitle, lang)}
        trailing={<Badge tone="neutral">{pick(STRINGS.common.simulatedData, lang)}</Badge>}
      />

      <div className="px-4 md:px-6 flex flex-col gap-3 md:gap-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4 items-start">
        {/* A) COMPARE CARD */}
        <div ref={compareCardRef} className="lg:col-span-5">
          <Card className="p-4 flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-bold text-[#17211F]">
                {pick(STRINGS.forecast.compareTitle, lang)}
              </h2>
              <span className="text-[11px] text-[#5B6763]">
                {pick(STRINGS.forecast.pickAnyTwo, lang)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0 bg-[#F5F6F4] rounded-[12px] p-2.5 border border-[#E3E8E6]">
                <label
                  htmlFor="compare-month-a"
                  className="block text-[11px] text-[#5B6763] font-medium mb-1"
                >
                  {pick(STRINGS.forecast.firstMonth, lang)}
                </label>
                <select
                  id="compare-month-a"
                  value={compareA}
                  onChange={(e) => setCompareMonths(Number(e.target.value), compareB)}
                  className="w-full bg-white rounded-[8px] border border-[#D0D7D4] px-2 py-1.5 text-[12px] font-bold text-[#17211F] cursor-pointer"
                >
                  {MONTHLY_BILLS.map((m, i) => (
                    <option key={m.id} value={i}>
                      {pick(m.full, lang)}
                    </option>
                  ))}
                </select>
                <div className="text-[16px] font-bold text-[#17211F] tabular-nums mt-1.5">
                  {formatNum(monthA.totalAed)} {pick(STRINGS.common.aed, lang)}
                </div>
              </div>

              <span className="text-[16px] font-bold text-[#5B6763] shrink-0">
                {arrowChar(lang)}
              </span>

              <div className="flex-1 min-w-0 bg-[#F5F6F4] rounded-[12px] p-2.5 border border-[#E3E8E6]">
                <label
                  htmlFor="compare-month-b"
                  className="block text-[11px] text-[#5B6763] font-medium mb-1"
                >
                  {pick(STRINGS.forecast.secondMonth, lang)}
                </label>
                <select
                  id="compare-month-b"
                  value={compareB}
                  onChange={(e) => setCompareMonths(compareA, Number(e.target.value))}
                  className="w-full bg-white rounded-[8px] border border-[#D0D7D4] px-2 py-1.5 text-[12px] font-bold text-[#17211F] cursor-pointer"
                >
                  {MONTHLY_BILLS.map((m, i) => (
                    <option key={m.id} value={i}>
                      {pick(m.full, lang)}
                    </option>
                  ))}
                </select>
                <div className="text-[16px] font-bold text-[#17211F] tabular-nums mt-1.5">
                  {formatNum(monthB.totalAed)} {pick(STRINGS.common.aed, lang)}
                </div>
              </div>
            </div>

            {/* Verdict */}
            <div
              role="status"
              className={`rounded-[12px] px-3 py-2.5 text-center text-[15px] font-bold tabular-nums ${
                sameMonth || billDiff === 0
                  ? 'bg-[#F5F6F4] text-[#33403C]'
                  : billDiff > 0
                  ? 'bg-[#FEF3F2] text-[#B42318] border border-[#FECDCA]'
                  : 'bg-[#ECFDF3] text-[#085D3A] border border-[#ABEFC6]'
              }`}
            >
              {sameMonth
                ? pick(STRINGS.forecast.pickDifferent, lang)
                : billDiff === 0
                ? pick(STRINGS.forecast.sameAmount, lang)
                : billDiff > 0
                ? lang === 'ar'
                  ? `${pick(monthB.full, lang)} أغلى بـ ${formatNum(billDiff)} درهم (+${formatNum(billDiffPct)}%)`
                  : `${pick(monthB.full, lang)} costs ${formatNum(billDiff)} AED more (+${formatNum(billDiffPct)}%)`
                : lang === 'ar'
                ? `${pick(monthB.full, lang)} أرخص بـ ${formatNum(Math.abs(billDiff))} درهم (−${formatNum(billDiffPct)}%)`
                : `${pick(monthB.full, lang)} costs ${formatNum(Math.abs(billDiff))} AED less (−${formatNum(billDiffPct)}%)`}
            </div>

            {!sameMonth && drivers.length > 0 && (
              <div className="flex flex-col gap-2 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-bold text-[#17211F]">
                    {pick(billDiff >= 0 ? STRINGS.forecast.whyUp : STRINGS.forecast.whyDown, lang)}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-[#5B6763]">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#B54708]" />
                      {pick(STRINGS.home.elecLegend, lang)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#2E7BC4]" />
                      {pick(STRINGS.home.waterLegend, lang)}
                    </span>
                    <span>· {pick(STRINGS.forecast.inAed, lang)}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {visibleDrivers.map((d) => {
                    const widthPct = Math.max(6, Math.round((Math.abs(d.diff) / biggestDriver) * 100));
                    return (
                      <div
                        key={d.key}
                        className="grid grid-cols-[128px_1fr_40px] items-center gap-2 text-[12px]"
                      >
                        <span className="text-[#33403C] font-medium truncate">{d.label}</span>
                        <div className="h-[8px] rounded-full bg-[#EEF1F0] overflow-hidden">
                          <div
                            style={{ width: `${widthPct}%` }}
                            className={`h-full rounded-full ${
                              d.kind === 'elec' ? 'bg-[#B54708]' : 'bg-[#2E7BC4]'
                            }`}
                          />
                        </div>
                        <span
                          className={`text-end font-bold tabular-nums ${
                            d.diff > 0 ? 'text-[#B42318]' : 'text-[#085D3A]'
                          }`}
                        >
                          {d.diff > 0
                            ? `+${formatNum(d.diff)}`
                            : `−${formatNum(Math.abs(d.diff))}`}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {drivers.length > 3 && (
                  <button
                    type="button"
                    onClick={() => setShowAllReasons((v) => !v)}
                    className="self-start text-[12px] font-bold text-[#0F6E64] hover:text-[#0B5249] py-1 cursor-pointer"
                  >
                    {showAllReasons
                      ? pick(STRINGS.forecast.showLess, lang)
                      : `${pick(STRINGS.forecast.allReasons, lang)} (${formatNum(drivers.length)})`}
                  </button>
                )}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-3">
        {/* B) Horizon segmented tabs */}
        <SegmentedTabs<1 | 7 | 30>
          value={horizon}
          onChange={handleHorizonChange}
          items={[
            { value: 1, label: pick(STRINGS.forecast.h1, lang) },
            { value: 7, label: pick(STRINGS.forecast.h7, lang) },
            { value: 30, label: pick(STRINGS.forecast.h30, lang) },
          ]}
        />

        {/* C) Weather card */}
        <Card className="p-4 flex flex-col gap-3">
          <div className="flex items-start gap-2.5">
            <span className="w-9 h-9 rounded-[10px] bg-[#FEF6E7] text-[#B54708] flex items-center justify-center shrink-0">
              <Icon name="sun" size={18} />
            </span>
            <div className="min-w-0">
              <h3 className="text-[14px] font-bold text-[#17211F] leading-snug">
                {horizon === 1
                  ? pick(STRINGS.forecast.weather1, lang)
                  : horizon === 7
                  ? pick(STRINGS.forecast.weather7, lang)
                  : pick(STRINGS.forecast.weather30, lang)}
              </h3>
              <p className="text-[11px] text-[#5B6763] mt-0.5 tabular-nums">
                {lang === 'ar'
                  ? `أبوظبي · طقس محاكاة · كل درجة زيادة ≈ +${formatDec(elecBeta, 1)} kWh باليوم`
                  : `Abu Dhabi · simulated weather · each +1° ≈ +${formatDec(elecBeta, 1)} kWh/day`}
              </p>
            </div>
          </div>

          {horizon >= 7 && (
            <p className="text-[12px] text-[#33403C] font-medium">
              {lang === 'ar'
                ? `خلال ${formatNum(horizon)} ${horizon === 7 ? 'أيام' : 'يوم'}: ${dayCountPhrase(
                    hotDaysCount,
                    'ar'
                  )} أحر من المعدل · ${dayCountPhrase(coolDaysCount, 'ar')} أبرد`
                : `Next ${formatNum(horizon)} days: ${dayCountPhrase(
                    hotDaysCount,
                    'en'
                  )} hotter than normal · ${dayCountPhrase(coolDaysCount, 'en')} cooler`}
            </p>
          )}

          {horizon >= 7 && (
            <div
              className={`grid gap-1.5 ${
                horizon === 7 ? 'grid-cols-7' : 'grid-cols-4'
              }`}
            >
              {weatherGroups.map((g) => {
                const isSel = g.index === activeGroup.index;
                const dT = g.temp - normalTemp;
                const gType = dT >= 1.5 ? 'hot' : dT <= -1.5 ? 'cool' : 'normal';
                const barH = Math.max(8, Math.round(8 + (g.temp - 36) * 2.6));
                const colorCls =
                  gType === 'hot'
                    ? 'text-[#D92D20]'
                    : gType === 'cool'
                    ? 'text-[#175CD3]'
                    : 'text-[#17211F]';
                const barBg =
                  gType === 'hot'
                    ? 'bg-[#D92D20]'
                    : gType === 'cool'
                    ? 'bg-[#2E7BC4]'
                    : 'bg-[#33403C]';

                return (
                  <button
                    key={g.index}
                    type="button"
                    onClick={() => setWeatherGroup(g.index)}
                    aria-pressed={isSel}
                    className={`min-h-[64px] py-1.5 px-1 rounded-[10px] flex flex-col items-center justify-end gap-1 transition-all cursor-pointer ${
                      isSel
                        ? 'bg-white border-2 border-[#0F6E64] shadow-sm'
                        : 'bg-[#F5F6F4] border border-transparent hover:bg-[#EEF1F0]'
                    }`}
                  >
                    <div className="h-[34px] flex items-end">
                      <div style={{ height: `${barH}px` }} className={`w-[8px] rounded-full ${barBg}`} />
                    </div>
                    <span className={`text-[11px] font-bold tabular-nums leading-none ${colorCls}`}>
                      {formatNum(g.temp)}°
                    </span>
                    <span className="text-[10px] font-semibold text-[#5B6763] leading-none truncate max-w-full">
                      {g.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Weather insight box */}
          {(() => {
            const absDiff = Math.abs(tempDelta);
            const saveKwh = Math.round(activeGroup.kwh * 0.08);
            const saveAed = Math.round(saveKwh * TARIFFS.electricityAedPerKwh);

            const boxClasses =
              groupState === 'hot'
                ? 'bg-[#FEF3F2] border-[#FECDCA]'
                : groupState === 'cool'
                ? 'bg-[#E8F1FB] border-[#B2DDFF]'
                : 'bg-[#F5F6F4] border-[#E3E8E6]';

            const tagTone =
              groupState === 'hot' ? 'danger' : groupState === 'cool' ? 'info' : 'neutral';
            const tagLabel =
              groupState === 'hot'
                ? lang === 'ar'
                  ? 'حر'
                  : 'Hot'
                : groupState === 'cool'
                ? lang === 'ar'
                  ? 'أبرد'
                  : 'Cooler'
                : lang === 'ar'
                ? 'عادي'
                : 'Normal';

            const titleText =
              groupState === 'hot'
                ? horizon === 30
                  ? lang === 'ar'
                    ? `${activeGroup.label} حار · متوسط ${formatNum(activeGroup.temp)}° · أعلى من المعدل بـ${formatDec(absDiff, 1)}°`
                    : `${activeGroup.label} is hot · avg ${formatNum(activeGroup.temp)}° · ${formatDec(absDiff, 1)}° above normal`
                  : lang === 'ar'
                  ? `${activeGroup.label} حار ${formatNum(activeGroup.temp)}° · أعلى من المعدل بـ${formatDec(absDiff, 1)}°`
                  : `${activeGroup.label} is hot ${formatNum(activeGroup.temp)}° · ${formatDec(absDiff, 1)}° above normal`
                : groupState === 'cool'
                ? lang === 'ar'
                  ? `${activeGroup.label} أبرد ${formatNum(activeGroup.temp)}° · أقل من المعدل بـ${formatDec(absDiff, 1)}°`
                  : `${activeGroup.label} is cooler ${formatNum(activeGroup.temp)}° · ${formatDec(absDiff, 1)}° below normal`
                : lang === 'ar'
                ? `${activeGroup.label} طقس عادي ${formatNum(activeGroup.temp)}°`
                : `${activeGroup.label} · normal weather ${formatNum(activeGroup.temp)}°`;

            const lineText =
              groupState === 'hot'
                ? lang === 'ar'
                  ? `الكهرباء المتوقعة ${formatNum(activeGroup.kwh)} kWh · +${formatNum(tempEffectPct)}% بسبب المكيفات`
                  : `Expected electricity ${formatNum(activeGroup.kwh)} kWh · +${formatNum(tempEffectPct)}% from the ACs`
                : groupState === 'cool'
                ? lang === 'ar'
                  ? `الكهرباء المتوقعة ${formatNum(activeGroup.kwh)} kWh · −${formatNum(tempEffectPct)}% لأن المكيفات بتشتغل أقل`
                  : `Expected electricity ${formatNum(activeGroup.kwh)} kWh · −${formatNum(tempEffectPct)}% as the ACs run less`
                : lang === 'ar'
                ? `الكهرباء المتوقعة ${formatNum(activeGroup.kwh)} kWh · قريب من المعتاد`
                : `Expected electricity ${formatNum(activeGroup.kwh)} kWh · close to usual`;

            const tipText =
              groupState === 'hot'
                ? lang === 'ar'
                  ? `برّد البيت الصبح قبل الظهر واضبط المكيفات على 24°. توفر ~${formatNum(saveKwh)} kWh (~${formatNum(saveAed)} درهم)`
                  : `Pre-cool the house in the morning and set the ACs to 24°. Saves ~${formatNum(saveKwh)} kWh (~${formatNum(saveAed)} AED)`
                : groupState === 'cool'
                ? lang === 'ar'
                  ? 'فرصة توفير: ارفع المكيفات إلى 25° وطفّ مكيفات الغرف الفاضية'
                  : 'Saving chance: raise the ACs to 25° and switch off ACs in empty rooms'
                : lang === 'ar'
                ? 'خلّ المكيفات على 24° مثل العادة'
                : 'Keep the ACs at 24° as usual';

            const btnText =
              groupState === 'hot'
                ? weatherActionOn
                  ? lang === 'ar'
                    ? `ألغِ ضبط المكيفات ${whenPhrase}`
                    : `Cancel AC setting ${whenPhrase}`
                  : lang === 'ar'
                  ? `اضبط المكيفات على 24° ${whenPhrase}`
                  : `Set ACs to 24° ${whenPhrase}`
                : groupState === 'cool'
                ? weatherActionOn
                  ? lang === 'ar'
                    ? `أوقف وضع التوفير ${whenPhrase}`
                    : `Stop saving mode ${whenPhrase}`
                  : lang === 'ar'
                  ? `فعّل وضع التوفير ${whenPhrase}`
                  : `Turn on saving mode ${whenPhrase}`
                : weatherActionOn
                ? lang === 'ar'
                  ? 'ألغِ التذكير'
                  : 'Cancel reminder'
                : horizon === 30
                ? lang === 'ar'
                  ? `ذكّرني أول ${activeGroup.label}`
                  : `Remind me at the start of ${activeGroup.label}`
                : lang === 'ar'
                ? 'ذكّرني الصبح'
                : 'Remind me in the morning';

            const btnStyle = weatherActionOn
              ? 'bg-white border-2 border-[#0F6E64] text-[#0F6E64] hover:bg-[#EEF6F5]'
              : groupState === 'hot'
              ? 'bg-[#D92D20] hover:bg-[#B42318] text-white'
              : groupState === 'cool'
              ? 'bg-[#175CD3] hover:bg-[#1849A9] text-white'
              : 'bg-[#0F6E64] hover:bg-[#0B5249] text-white';

            return (
              <div className={`rounded-[14px] border p-3.5 flex flex-col gap-2 ${boxClasses}`}>
                <div className="flex items-center gap-2">
                  <Badge tone={tagTone}>{tagLabel}</Badge>
                </div>
                <div className="text-[14px] font-bold text-[#17211F]">{titleText}</div>
                <div className="text-[12px] font-semibold text-[#33403C] tabular-nums">
                  {lineText}
                </div>
                <p className="text-[12px] text-[#5B6763] leading-relaxed">{tipText}</p>
                <button
                  type="button"
                  onClick={handleWeatherAction}
                  className={`h-[44px] w-full rounded-[12px] text-[13px] font-bold transition-colors mt-0.5 cursor-pointer ${btnStyle}`}
                >
                  {btnText}
                </button>
              </div>
            );
          })()}
        </Card>
        </div>
        </div>

        {/* D) Chart Legend */}
        <div className="flex items-center justify-between text-[11px] text-[#5B6763] px-1">
          <div className="flex items-center gap-3 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-[2px] bg-[#33403C] inline-block" />
              {pick(STRINGS.forecast.actualUsage, lang)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed border-[#33403C] inline-block" />
              {pick(STRINGS.forecast.expectedUsage, lang)}
            </span>
          </div>
          <span>{pick(STRINGS.forecast.tapChart, lang)}</span>
        </div>

        {/* E) Two Chart Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
          {renderSeriesChart('elec', model.electricity, elecSelectedIdx, setElecSelectedIdx)}
          {renderSeriesChart('water', model.water, waterSelectedIdx, setWaterSelectedIdx)}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4 items-start">
        {/* F) Why this forecast */}
        <Card className="lg:col-span-5 p-4 flex flex-col gap-3">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <h3 className="text-[15px] font-bold text-[#17211F]">
              {pick(STRINGS.forecast.whyForecast, lang)}
            </h3>
            <span className="text-[12px] text-[#5B6763]">
              {pick(STRINGS.forecast.pushesUpDown, lang)}
            </span>
          </div>

          {/* Electricity breakdown */}
          <div className="bg-[#F5F6F4] rounded-[12px] p-3 flex flex-col gap-1.5 text-[12px]">
            <div className="flex items-center justify-between font-bold text-[#17211F] pb-1 border-b border-[#E3E8E6]">
              <span>{lang === 'ar' ? 'الكهرباء (kWh)' : 'Electricity (kWh)'}</span>
              <span className="tabular-nums">{formatNum(eTotal)} kWh</span>
            </div>
            <div className="flex items-center justify-between text-[#33403C]">
              <span>{pick(STRINGS.forecast.normalBaseline, lang)}</span>
              <span className="font-semibold tabular-nums">{formatNum(eParts.base)}</span>
            </div>
            {[
              { label: pick(STRINGS.forecast.heat, lang), val: eParts.te },
              { label: pick(STRINGS.forecast.weekdayPattern, lang), val: eParts.wk },
              { label: pick(STRINGS.forecast.overallTrend, lang), val: eParts.tr },
            ].map((row, idx) => {
              const s = formatSigned(row.val);
              return (
                <div key={idx} className="flex items-center justify-between text-[#33403C]">
                  <span>{row.label}</span>
                  <span className={`font-bold tabular-nums ${s.cls}`}>{s.text}</span>
                </div>
              );
            })}
          </div>

          {/* Water breakdown */}
          <div className="bg-[#F5F6F4] rounded-[12px] p-3 flex flex-col gap-1.5 text-[12px]">
            <div className="flex items-center justify-between font-bold text-[#17211F] pb-1 border-b border-[#E3E8E6]">
              <span>{lang === 'ar' ? 'الماء (لتر)' : 'Water (L)'}</span>
              <span className="tabular-nums">
                {formatNum(wTotal)} {pick(STRINGS.common.liters, lang)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#33403C]">
              <span>{pick(STRINGS.forecast.normalBaseline, lang)}</span>
              <span className="font-semibold tabular-nums">{formatNum(waterBaseClean)}</span>
            </div>
            {[
              { label: pick(STRINGS.forecast.theLeak, lang), val: waterLeakTotal },
              { label: pick(STRINGS.forecast.heat, lang), val: wParts.te },
              { label: pick(STRINGS.forecast.weekdayPattern, lang), val: wParts.wk },
              { label: pick(STRINGS.forecast.overallTrend, lang), val: wParts.tr },
            ].map((row, idx) => {
              const s = formatSigned(row.val);
              return (
                <div key={idx} className="flex items-center justify-between text-[#33403C]">
                  <span>{row.label}</span>
                  <span className={`font-bold tabular-nums ${s.cls}`}>{s.text}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="lg:col-span-7 flex flex-col gap-3">
        {/* G) Early warnings */}
        <div className="flex flex-col gap-2.5">
          <h3 className="text-[15px] font-bold text-[#17211F]">
            {pick(STRINGS.forecast.earlyWarnings, lang)}
          </h3>

          {showLeakWarning && (
            <Card className="p-4 border-[#FECDCA] flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="danger">{pick(STRINGS.home.water, lang)}</Badge>
              </div>
              <h4 className="text-[14px] font-bold text-[#17211F]">
                {lang === 'ar'
                  ? `التسريب بيضيّع ${formatNum(leakWasteL)} لتر`
                  : `The leak will waste ${formatNum(leakWasteL)} L`}
              </h4>
              <p className="text-[12px] text-[#33403C] leading-relaxed">
                {lang === 'ar'
                  ? `الماي ما وقف 7 ليالي ورا بعض (0.5 ل/د). الخسارة المتوقعة ~${formatNum(leakWasteAed)} درهم.`
                  : `Water has not stopped for 7 nights in a row (0.5 L/min). Expected loss ~${formatNum(leakWasteAed)} AED.`}
              </p>
              <button
                type="button"
                onClick={() => navigate('water', { floor: 'ground' })}
                className="self-start text-[13px] font-bold text-[#0F6E64] hover:text-[#0B5249] py-1 cursor-pointer"
              >
                {lang === 'ar' ? 'صلّح تسريب الحمام 1 اليوم' : 'Fix the bathroom 1 leak today'}{' '}
                {arrowChar(lang)}
              </button>
            </Card>
          )}

          {showRisingWarning && (
            <Card className="p-4 border-[#FEDF89] flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="amber">{pick(STRINGS.home.electricity, lang)}</Badge>
              </div>
              <h4 className="text-[14px] font-bold text-[#17211F]">
                {lang === 'ar'
                  ? `الاستهلاك متجه للارتفاع +${formatNum(elecRisePct)}%`
                  : `Usage is trending up +${formatNum(elecRisePct)}%`}
              </h4>
              <p className="text-[12px] text-[#33403C] leading-relaxed">
                {lang === 'ar'
                  ? `مقارنة بمعدل آخر 30 يوم. السبب: حر يوصل ${formatNum(maxForecastTemp)}° ومكيف غرفة الأطفال.`
                  : `Compared to the last 30 days. Cause: heat up to ${formatNum(maxForecastTemp)}° and the kids room AC.`}
              </p>
              <button
                type="button"
                onClick={() => navigate('energy', { openRoom: 'kids' })}
                className="self-start text-[13px] font-bold text-[#0F6E64] hover:text-[#0B5249] py-1 cursor-pointer"
              >
                {lang === 'ar' ? 'نظّف الفلتر واضبطه على 24°' : 'Clean the filter and set it to 24°'}{' '}
                {arrowChar(lang)}
              </button>
            </Card>
          )}

          {peakDayInfo && (
            <Card className="p-4 border-[#B2DDFF] flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="info">{lang === 'ar' ? 'ذروة' : 'Peak'}</Badge>
              </div>
              <h4 className="text-[14px] font-bold text-[#17211F]">
                {lang === 'ar'
                  ? `أعلى يوم متوقع: ${peakDayInfo.weekday} · ${formatNum(peakDayInfo.kwh)} kWh`
                  : `Highest expected day: ${peakDayInfo.weekday} · ${formatNum(peakDayInfo.kwh)} kWh`}
              </h4>
              <p className="text-[12px] text-[#33403C] leading-relaxed">
                {lang === 'ar'
                  ? `${peakDayInfo.relative} · ${formatNum(peakDayInfo.temp)}°. حر والمكيفات شغالة أطول.`
                  : `${peakDayInfo.relative} · ${formatNum(peakDayInfo.temp)}°. Hot, and the ACs run longer.`}
              </p>
              <button
                type="button"
                onClick={() => navigate('optimize')}
                className="self-start text-[13px] font-bold text-[#0F6E64] hover:text-[#0B5249] py-1 cursor-pointer text-start"
              >
                {lang === 'ar'
                  ? 'شغّل الغسالة والسخان بدري وطفّ مكيفات الغرف الفاضية'
                  : 'Run the washer and heater early and switch off ACs in empty rooms'}{' '}
                {arrowChar(lang)}
              </button>
            </Card>
          )}
        </div>

        {/* H) Footer */}
        <Card className="p-4 bg-[#F5F6F4]">
          <h3 className="text-[13px] font-bold text-[#17211F]">
            {pick(STRINGS.forecast.howWeForecast, lang)}
          </h3>
          <p className="text-[12px] text-[#5B6763] leading-relaxed mt-1">
            {pick(STRINGS.forecast.howWeForecastBody, lang)}
          </p>
        </Card>
        </div>
        </div>
      </div>
    </div>
  );
};
