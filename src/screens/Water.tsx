import React, { useEffect, useRef, useState } from 'react';
import {
  FloorId,
  QUICK_WATER_CHIPS,
  TARIFFS,
  WATER_FLOORS,
  WaterSensorNode,
} from '../data/mockData';
import { STRINGS, arrowChar, formatNum, pick } from '../i18n/strings';
import { useApp } from '../store/AppStore';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { ScreenHeader } from '../components/ScreenHeader';
import { SegmentedTabs } from '../components/SegmentedTabs';

export const WaterScreen: React.FC = () => {
  const {
    state,
    currentEntry,
    navigate,
    showToast,
    toggleValve,
    addFixture,
    removeFixture,
  } = useApp();
  const lang = state.lang;
  const isRtl = lang === 'ar';

  const [floor, setFloor] = useState<FloorId>(currentEntry.params?.floor ?? 'ground');
  const [selectedTarget, setSelectedTarget] = useState<'leak' | string>(
    currentEntry.params?.sensorId ?? 'leak'
  );
  const [hoveredSensorId, setHoveredSensorId] = useState<string | null>(null);

  const [addFormOpen, setAddFormOpen] = useState(false);
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const [fixtureName, setFixtureName] = useState('');
  const [litersStr, setLitersStr] = useState('');

  const infoCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (currentEntry.params?.floor) {
      setFloor(currentEntry.params.floor);
      setSelectedTarget(currentEntry.params.sensorId ?? 'leak');
      setAddFormOpen(false);
    } else if (currentEntry.params?.sensorId) {
      setSelectedTarget(currentEntry.params.sensorId);
      setAddFormOpen(false);
    }
  }, [currentEntry.params?.floor, currentEntry.params?.sensorId]);

  const floorData = WATER_FLOORS[floor];
  const isMajor = floor === 'ground';
  const isValveClosed = isMajor ? state.valveClosed.g : state.valveClosed.f;

  const handleFloorChange = (nextFloor: FloorId) => {
    setFloor(nextFloor);
    setSelectedTarget('leak');
    setHoveredSensorId(null);
    setAddFormOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setSelectedChip(null);
    setFixtureName('');
    setLitersStr('');
  };

  const selectPin = (id: 'leak' | string) => {
    setSelectedTarget(id);
    setAddFormOpen(false);
    resetForm();
    window.setTimeout(() => {
      infoCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 30);
  };

  const getSensorStats = (sensor: WaterSensorNode) => {
    const added = state.addedFixtures[sensor.id] ?? [];
    const totalCount = sensor.fixtures.length + added.length;
    const totalLiters =
      sensor.fixtures.reduce((acc, f) => acc + f.litersPerDay, 0) +
      added.reduce((acc, f) => acc + f.litersPerDay, 0);
    return { added, totalCount, totalLiters };
  };

  const hoveredSensor = hoveredSensorId
    ? floorData.sensors.find((s) => s.id === hoveredSensorId) ?? null
    : null;

  const selectedSensor =
    selectedTarget !== 'leak'
      ? floorData.sensors.find((s) => s.id === selectedTarget) ?? null
      : null;

  const handleValveToggle = () => {
    const willClose = !isValveClosed;
    toggleValve(isMajor ? 'g' : 'f');
    if (isMajor) {
      showToast(
        pick(willClose ? STRINGS.water.toastGroundClose : STRINGS.water.toastGroundOpen, lang)
      );
    } else {
      showToast(
        pick(willClose ? STRINGS.water.toastFirstClose : STRINGS.water.toastFirstOpen, lang)
      );
    }
  };

  const litersNum = parseFloat(litersStr);
  const previewValid = !Number.isNaN(litersNum) && litersNum > 0;
  const previewMonthLiters = previewValid ? Math.round(litersNum * 30) : 0;
  const previewMonthAed = previewValid
    ? Math.round(litersNum * 30 * TARIFFS.waterAedPerLiter)
    : 0;

  const handleAddFixtureSubmit = (e: React.FormEvent, sensor: WaterSensorNode) => {
    e.preventDefault();
    const trimmed = fixtureName.trim();
    if (!trimmed) {
      showToast(pick(STRINGS.water.errName, lang));
      return;
    }
    if (Number.isNaN(litersNum) || litersNum <= 0) {
      showToast(pick(STRINGS.water.errLiters, lang));
      return;
    }
    const roundedLiters = Math.round(litersNum);
    addFixture(sensor.id, {
      id: `fix-${Date.now()}`,
      name: trimmed,
      litersPerDay: roundedLiters,
    });
    showToast(
      lang === 'ar'
        ? `تمت إضافة ${trimmed} على ${sensor.id} · ${formatNum(roundedLiters)} لتر/يوم`
        : `Added ${trimmed} on ${sensor.id} · ${formatNum(roundedLiters)} L/day`
    );
    setAddFormOpen(false);
    resetForm();
  };

  const subtitle =
    lang === 'ar'
      ? `${pick(floorData.name, lang)} · ${floorData.sensors.length} ${pick(STRINGS.water.sensorsTap, lang)}`
      : `${pick(floorData.name, lang)} · ${floorData.sensors.length} ${pick(STRINGS.water.sensorsTap, lang)}`;

  return (
    <div className="pb-6">
      <ScreenHeader
        title={pick(STRINGS.water.title, lang)}
        subtitle={subtitle}
        trailing={<Badge tone="neutral">{pick(STRINGS.common.simulated, lang)}</Badge>}
      />

      <div className="px-4 md:px-6 flex flex-col gap-3 md:gap-4">
        {/* Floor tabs */}
        <div className="md:max-w-[420px]">
          <SegmentedTabs<FloorId>
            value={floor}
            onChange={handleFloorChange}
            items={[
              { value: 'ground', label: pick(WATER_FLOORS.ground.name, lang), dotColor: 'red' },
              { value: 'first', label: pick(WATER_FLOORS.first.name, lang), dotColor: 'orange' },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 flex flex-col gap-3">
        {/* Physical Pipe Map (always dir="ltr") */}
        <div className="flex justify-center">
          <div
            dir="ltr"
            className="relative w-[350px] h-[360px] bg-[#FAFBFA] border border-[#E3E8E6] rounded-[16px] overflow-hidden shrink-0 select-none"
          >
            {/* Rooms */}
            {floorData.rooms.map((r, i) => (
              <div
                key={i}
                style={{
                  left: `${r.x}px`,
                  top: `${r.y}px`,
                  width: `${r.w}px`,
                  height: `${r.h}px`,
                }}
                className={`absolute rounded-[10px] border-[1.5px] border-dashed border-[#C9D3CF] p-2 ${
                  r.isGarden ? 'bg-[#F1F8F3]' : 'bg-white'
                }`}
              >
                <span
                  dir={isRtl ? 'rtl' : 'ltr'}
                  className={`block text-[11px] font-medium text-[#5B6763] leading-tight ${
                    isRtl ? 'text-right' : 'text-left'
                  }`}
                >
                  {pick(r.name, lang)}
                </span>
              </div>
            ))}

            {/* Blue water pipes */}
            {floorData.pipes.map((p, i) => (
              <div
                key={i}
                style={{
                  left: `${p.x}px`,
                  top: `${p.y}px`,
                  width: `${p.w}px`,
                  height: `${p.h}px`,
                }}
                className="absolute bg-[#2E7BC4] rounded-full"
              />
            ))}

            {/* Dashed irrigation line (ground floor) */}
            {floorData.irrigationLine && (
              <svg
                width={350}
                height={360}
                className="absolute inset-0 pointer-events-none"
                aria-hidden="true"
              >
                <line
                  x1={floorData.irrigationLine.x1}
                  y1={floorData.irrigationLine.y1}
                  x2={floorData.irrigationLine.x2}
                  y2={floorData.irrigationLine.y2}
                  stroke="#2E7BC4"
                  strokeWidth={3}
                  strokeDasharray="6 5"
                  strokeLinecap="round"
                />
              </svg>
            )}

            {/* Leak pipe segment */}
            <div
              style={{
                left: `${floorData.leak.segment.x}px`,
                top: `${floorData.leak.segment.y}px`,
                width: `${floorData.leak.segment.w}px`,
                height: `${floorData.leak.segment.h}px`,
              }}
              className={`absolute rounded-full ${
                isValveClosed
                  ? 'bg-[#98A2B3]'
                  : isMajor
                  ? 'bg-[#D92D20]'
                  : 'bg-[#F79009]'
              }`}
            />

            {/* Meter / Riser dark badge */}
            <div
              style={{
                left: `${floorData.sourceBadge.x}px`,
                top: `${floorData.sourceBadge.y}px`,
                transform: 'translate(-50%, -50%)',
              }}
              dir={isRtl ? 'rtl' : 'ltr'}
              className="absolute w-[32px] h-[26px] rounded-[6px] bg-[#17211F] text-white text-[9px] font-bold flex items-center justify-center shadow-sm"
            >
              {pick(floorData.sourceBadge.label, lang)}
            </div>

            {/* Pulsing leak marker inside stable 44px hit area */}
            <button
              type="button"
              onClick={() => selectPin('leak')}
              aria-label={pick(STRINGS.water.leakLocation, lang)}
              style={{
                left: `${floorData.leak.marker.x}px`,
                top: `${floorData.leak.marker.y}px`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute w-[44px] h-[44px] flex items-center justify-center cursor-pointer z-10 focus:outline-none"
            >
              <span
                style={{
                  width: `${floorData.leak.marker.size}px`,
                  height: `${floorData.leak.marker.size}px`,
                }}
                className={`rounded-full text-white font-bold text-[14px] flex items-center justify-center border-2 border-white ${
                  isValveClosed
                    ? 'bg-[#5B6763]'
                    : isMajor
                    ? 'bg-[#D92D20] leak-pulse'
                    : 'bg-[#F79009] leak-pulse-minor'
                } ${selectedTarget === 'leak' ? 'ring-4 ring-[#17211F]' : ''}`}
              >
                !
              </span>
            </button>

            {/* Sensor pins (44px hit area around 28px visual circle) */}
            {floorData.sensors.map((sensor) => {
              const isSelected = selectedTarget === sensor.id;
              return (
                <button
                  key={sensor.id}
                  type="button"
                  onClick={() => selectPin(sensor.id)}
                  onMouseEnter={() => setHoveredSensorId(sensor.id)}
                  onMouseLeave={() => setHoveredSensorId((prev) => (prev === sensor.id ? null : prev))}
                  onFocus={() => setHoveredSensorId(sensor.id)}
                  onBlur={() => setHoveredSensorId((prev) => (prev === sensor.id ? null : prev))}
                  aria-label={`${sensor.id} · ${pick(sensor.name, lang)}`}
                  style={{
                    left: `${sensor.x}px`,
                    top: `${sensor.y}px`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute w-[44px] h-[44px] flex items-center justify-center cursor-pointer z-10 focus:outline-none"
                >
                  <span
                    className={`w-[28px] h-[28px] rounded-full flex items-center justify-center text-[10px] font-bold text-white border-[3px] border-white shadow-sm transition-transform ${
                      sensor.offline ? 'bg-[#5B6763]' : 'bg-[#087443]'
                    } ${isSelected ? 'ring-4 ring-[#17211F] scale-110' : ''}`}
                  >
                    {sensor.id}
                  </span>
                </button>
              );
            })}

            {/* Hover / Focus floating tooltip */}
            {hoveredSensor && (() => {
              const stats = getSensorStats(hoveredSensor);
              const showAbove = hoveredSensor.y > 100;
              const clampedLeft = Math.max(96, Math.min(254, hoveredSensor.x));
              const topPos = showAbove ? hoveredSensor.y - 24 : hoveredSensor.y + 24;

              return (
                <div
                  dir={isRtl ? 'rtl' : 'ltr'}
                  style={{
                    left: `${clampedLeft}px`,
                    top: `${topPos}px`,
                    transform: showAbove ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
                  }}
                  className="pointer-events-none absolute w-[180px] bg-white border border-[#DDE3E0] rounded-[12px] shadow-lg p-2.5 z-20 text-start"
                >
                  <div className="text-[12px] font-bold text-[#17211F] leading-snug">
                    {hoveredSensor.id} · {pick(hoveredSensor.name, lang)}
                  </div>
                  <div className="text-[11px] text-[#5B6763] mt-0.5 tabular-nums">
                    {formatNum(stats.totalCount)} {pick(STRINGS.water.sourcesCount, lang)} ·{' '}
                    {formatNum(stats.totalLiters)}{' '}
                    {lang === 'ar' ? 'لتر/يوم' : 'L/day'}
                  </div>
                  <div className="text-[11px] font-bold text-[#0F6E64] mt-1">
                    {pick(STRINGS.water.clickDetails, lang)}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] font-semibold text-[#5B6763] py-0.5">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#087443]" />
            {pick(STRINGS.water.legendWorking, lang)}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D92D20]" />
            {pick(STRINGS.water.legendLeak, lang)}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F79009]" />
            {pick(STRINGS.water.legendMinor, lang)}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#5B6763]" />
            {pick(STRINGS.water.legendOffline, lang)}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3.5 h-[4px] rounded-full bg-[#2E7BC4]" />
            {pick(STRINGS.water.legendPipe, lang)}
          </span>
        </div>
        </div>

        {/* Info Card */}
        <div ref={infoCardRef} className="lg:col-span-7">
          {selectedTarget === 'leak' || !selectedSensor ? (
            <Card
              className={`p-4 flex flex-col gap-3 ${
                isMajor ? 'border-[#FECDCA]' : 'border-[#FEDF89]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Badge tone={isMajor ? 'danger' : 'warning'}>
                  {pick(floorData.leak.badge, lang)}
                </Badge>
              </div>
              <div>
                <h2 className="text-[16px] font-bold text-[#17211F]">
                  {pick(floorData.leak.title, lang)}
                </h2>
                <p
                  className={`text-[12px] mt-1 font-medium ${
                    isValveClosed ? 'text-[#085D3A]' : 'text-[#5B6763]'
                  }`}
                >
                  {isValveClosed
                    ? pick(STRINGS.water.valveClosedLine, lang)
                    : pick(floorData.leak.line, lang)}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-[12px] bg-[#F5F6F4] p-2.5 text-center">
                  <div className="text-[11px] text-[#5B6763]">
                    {pick(floorData.leak.stats.intoLabel, lang)}
                  </div>
                  <div className="text-[14px] font-bold text-[#17211F] tabular-nums mt-0.5">
                    {floorData.leak.stats.intoVal} {pick(STRINGS.common.lpm, lang)}
                  </div>
                </div>
                <div className="rounded-[12px] bg-[#F5F6F4] p-2.5 text-center">
                  <div className="text-[11px] text-[#5B6763]">
                    {pick(floorData.leak.stats.reachesLabel, lang)}
                  </div>
                  <div className="text-[14px] font-bold text-[#17211F] tabular-nums mt-0.5">
                    {floorData.leak.stats.reachesVal} {pick(STRINGS.common.lpm, lang)}
                  </div>
                </div>
                <div
                  className={`rounded-[12px] p-2.5 text-center ${
                    isValveClosed ? 'bg-[#ECFDF3]' : 'bg-[#FEF3F2]'
                  }`}
                >
                  <div className="text-[11px] text-[#5B6763]">
                    {pick(floorData.leak.stats.lostLabel, lang)}
                  </div>
                  <div
                    className={`text-[14px] font-bold tabular-nums mt-0.5 ${
                      isValveClosed ? 'text-[#085D3A]' : 'text-[#B42318]'
                    }`}
                  >
                    {isValveClosed ? '0.0' : floorData.leak.stats.lostVal}{' '}
                    {pick(STRINGS.common.lpm, lang)}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleValveToggle}
                  className={`h-[44px] w-full rounded-[12px] text-[14px] font-bold transition-colors cursor-pointer ${
                    isValveClosed
                      ? 'bg-white border-2 border-[#0F6E64] text-[#0F6E64] hover:bg-[#EEF6F5]'
                      : isMajor
                      ? 'bg-[#D92D20] hover:bg-[#B42318] text-white'
                      : 'bg-[#0F6E64] hover:bg-[#0B5249] text-white'
                  }`}
                >
                  {isMajor
                    ? pick(isValveClosed ? STRINGS.water.openWater : STRINGS.water.shutWater, lang)
                    : pick(isValveClosed ? STRINGS.water.openBath : STRINGS.water.shutBath, lang)}
                </button>

                <button
                  type="button"
                  onClick={() => navigate('advisor', { problem: floorData.leak.problemId })}
                  className="h-[44px] w-full rounded-[12px] bg-white border border-[#D0D7D4] hover:bg-[#F5F6F4] text-[#17211F] text-[14px] font-bold transition-colors cursor-pointer"
                >
                  {pick(STRINGS.water.whatsFix, lang)} {arrowChar(lang)}
                </button>
              </div>
            </Card>
          ) : (
            (() => {
              const stats = getSensorStats(selectedSensor);
              const isAggregator = Boolean(selectedSensor.isAggregator);

              return (
                <Card className="p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={selectedSensor.offline ? 'neutral' : 'success'}>
                      {pick(
                        selectedSensor.offline
                          ? STRINGS.sensors.offline
                          : STRINGS.water.legendWorking,
                        lang
                      )}
                    </Badge>
                  </div>

                  <div>
                    <h2 className="text-[16px] font-bold text-[#17211F]">
                      {selectedSensor.id} · {pick(selectedSensor.name, lang)}
                    </h2>
                    <p className="text-[12px] text-[#5B6763] mt-0.5">
                      {pick(selectedSensor.location, lang)}
                      {selectedSensor.offline ? pick(STRINGS.water.notSending, lang) : ''}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-[12px] bg-[#F5F6F4] p-2.5 text-center">
                      <div className="text-[11px] text-[#5B6763]">
                        {pick(STRINGS.water.reading, lang)}
                      </div>
                      <div className="text-[13px] font-bold text-[#17211F] tabular-nums mt-0.5">
                        {selectedSensor.readingLpm === null
                          ? '—'
                          : `${selectedSensor.readingLpm.toFixed(1)} ${pick(STRINGS.common.lpm, lang)}`}
                      </div>
                    </div>
                    <div className="rounded-[12px] bg-[#F5F6F4] p-2.5 text-center">
                      <div className="text-[11px] text-[#5B6763]">
                        {pick(STRINGS.water.status, lang)}
                      </div>
                      <div
                        className={`text-[13px] font-bold mt-0.5 ${
                          selectedSensor.offline ? 'text-[#5B6763]' : 'text-[#085D3A]'
                        }`}
                      >
                        {pick(
                          selectedSensor.offline ? STRINGS.sensors.offline : STRINGS.water.healthy,
                          lang
                        )}
                      </div>
                    </div>
                    <div className="rounded-[12px] bg-[#F5F6F4] p-2.5 text-center">
                      <div className="text-[11px] text-[#5B6763]">
                        {pick(STRINGS.water.lastSeen, lang)}
                      </div>
                      <div className="text-[13px] font-bold text-[#17211F] mt-0.5">
                        {pick(
                          selectedSensor.offline ? STRINGS.water.twoDaysAgo : STRINGS.water.now,
                          lang
                        )}
                      </div>
                    </div>
                  </div>

                  {selectedSensor.offline && (
                    <button
                      type="button"
                      onClick={() => navigate('sensorDetail')}
                      className="h-[44px] w-full rounded-[12px] bg-[#0F6E64] hover:bg-[#0B5249] text-white text-[14px] font-bold transition-colors cursor-pointer"
                    >
                      {pick(STRINGS.water.orderReplacement, lang)}
                    </button>
                  )}

                  <div className="border-t border-[#E3E8E6] pt-3 flex flex-col gap-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[14px] font-bold text-[#17211F]">
                        {pick(
                          isAggregator ? STRINGS.water.whereWaterGoes : STRINGS.water.onThisSensor,
                          lang
                        )}
                      </h3>
                      <span className="text-[12px] text-[#5B6763] font-semibold tabular-nums">
                        {pick(STRINGS.common.total, lang)} {formatNum(stats.totalLiters)}{' '}
                        {lang === 'ar' ? 'لتر/يوم' : 'L/day'}
                      </span>
                    </div>

                    <div className="divide-y divide-[#E3E8E6]/60">
                      {selectedSensor.fixtures.map((fix) => {
                        const monthlyAed = Math.round(
                          fix.litersPerDay * 30 * TARIFFS.waterAedPerLiter
                        );
                        const isLeakKind = fix.kind === 'leak';
                        const isMinorKind = fix.kind === 'minor';

                        return (
                          <div key={fix.id} className="py-2.5 flex items-center gap-3">
                            <span
                              className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${
                                isLeakKind
                                  ? 'bg-[#FEF3F2] text-[#D92D20]'
                                  : isMinorKind
                                  ? 'bg-[#FFFAEB] text-[#B54708]'
                                  : 'bg-[#E8F1FB] text-[#2E7BC4]'
                              }`}
                            >
                              <Icon name="drop" size={16} />
                            </span>
                            <div className="flex-1 min-w-0">
                              <div
                                className={`text-[14px] font-semibold truncate ${
                                  isLeakKind
                                    ? 'text-[#B42318]'
                                    : isMinorKind
                                    ? 'text-[#93370D]'
                                    : 'text-[#17211F]'
                                }`}
                              >
                                {pick(fix.name, lang)}
                              </div>
                              <div className="text-[12px] text-[#5B6763] truncate">
                                {pick(fix.note, lang)}
                              </div>
                            </div>
                            <div className="text-end shrink-0 tabular-nums">
                              <div className="text-[13px] font-bold text-[#17211F]">
                                {formatNum(fix.litersPerDay)} {lang === 'ar' ? 'لتر/يوم' : 'L/day'}
                              </div>
                              <div className="text-[11px] text-[#5B6763]">
                                ~{formatNum(monthlyAed)}{' '}
                                {lang === 'ar' ? 'درهم/شهر' : 'AED/month'}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {stats.added.map((fix) => {
                        const monthlyAed = Math.round(
                          fix.litersPerDay * 30 * TARIFFS.waterAedPerLiter
                        );
                        return (
                          <div key={fix.id} className="py-2.5 flex items-center gap-3">
                            <span className="w-8 h-8 rounded-[10px] bg-[#E8F1FB] text-[#2E7BC4] flex items-center justify-center shrink-0">
                              <Icon name="drop" size={16} />
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="text-[14px] font-semibold text-[#17211F] truncate">
                                {fix.name}
                              </div>
                              <div className="text-[12px] text-[#5B6763]">
                                {pick(STRINGS.water.addedByYou, lang)}
                              </div>
                            </div>
                            <div className="text-end shrink-0 tabular-nums">
                              <div className="text-[13px] font-bold text-[#17211F]">
                                {formatNum(fix.litersPerDay)} {lang === 'ar' ? 'لتر/يوم' : 'L/day'}
                              </div>
                              <div className="text-[11px] text-[#5B6763]">
                                ~{formatNum(monthlyAed)}{' '}
                                {lang === 'ar' ? 'درهم/شهر' : 'AED/month'}
                              </div>
                            </div>
                            <button
                              type="button"
                              aria-label={
                                lang === 'ar' ? `احذف ${fix.name}` : `Remove ${fix.name}`
                              }
                              onClick={() => {
                                removeFixture(selectedSensor.id, fix.id);
                                showToast(
                                  lang === 'ar'
                                    ? `تم حذف ${fix.name} من ${selectedSensor.id}`
                                    : `Removed ${fix.name} from ${selectedSensor.id}`
                                );
                              }}
                              className="w-[32px] h-[32px] rounded-full bg-[#F5F6F4] hover:bg-[#FEF3F2] text-[#5B6763] hover:text-[#D92D20] flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              <Icon name="x" size={15} />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {addFormOpen ? (
                      <form
                        onSubmit={(e) => handleAddFixtureSubmit(e, selectedSensor)}
                        className="bg-[#F5F6F4] rounded-[14px] p-3.5 flex flex-col gap-3"
                      >
                        <div className="text-[13px] font-bold text-[#17211F]">
                          {pick(STRINGS.water.newSourceOn, lang)} {selectedSensor.id} ·{' '}
                          {pick(selectedSensor.name, lang)}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {QUICK_WATER_CHIPS.map((chip) => {
                            const active = selectedChip === chip.id;
                            return (
                              <button
                                key={chip.id}
                                type="button"
                                onClick={() => {
                                  setSelectedChip(chip.id);
                                  setFixtureName(pick(chip.name, lang));
                                  setLitersStr(String(chip.litersPerDay));
                                }}
                                className={`min-h-[34px] px-2.5 py-1 rounded-[10px] text-[12px] font-semibold border transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#0F6E64] text-white border-[#0F6E64]'
                                    : 'bg-white text-[#33403C] border-[#D0D7D4] hover:border-[#0F6E64]'
                                }`}
                              >
                                {pick(chip.name, lang)}
                              </button>
                            );
                          })}
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#5B6763] mb-1">
                            {pick(STRINGS.water.whatIsIt, lang)}
                          </label>
                          <input
                            type="text"
                            value={fixtureName}
                            onChange={(e) => setFixtureName(e.target.value)}
                            placeholder={pick(STRINGS.water.whatIsItPh, lang)}
                            className="w-full h-[42px] px-3 rounded-[10px] bg-white border border-[#D0D7D4] text-[13px] text-[#17211F] focus:outline-none focus:border-[#0F6E64]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#5B6763] mb-1">
                            {pick(STRINGS.water.howManyLiters, lang)}
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="any"
                            value={litersStr}
                            onChange={(e) => setLitersStr(e.target.value)}
                            className="w-full h-[42px] px-3 rounded-[10px] bg-white border border-[#D0D7D4] text-[13px] text-[#17211F] tabular-nums focus:outline-none focus:border-[#0F6E64]"
                          />
                        </div>

                        <div className="bg-white rounded-[10px] px-3 py-2 flex items-center justify-between text-[12px] border border-[#E3E8E6]">
                          <span className="text-[#5B6763]">
                            {pick(STRINGS.water.aboutPerMonth, lang)}
                          </span>
                          <span className="font-bold text-[#17211F] tabular-nums">
                            {previewValid
                              ? lang === 'ar'
                                ? `~${formatNum(previewMonthLiters)} لتر · ~${formatNum(previewMonthAed)} درهم`
                                : `~${formatNum(previewMonthLiters)} L · ~${formatNum(previewMonthAed)} AED`
                              : '—'}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="submit"
                            className="h-[44px] rounded-[12px] bg-[#0F6E64] hover:bg-[#0B5249] text-white text-[14px] font-bold cursor-pointer"
                          >
                            {pick(STRINGS.common.add, lang)}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAddFormOpen(false);
                              resetForm();
                            }}
                            className="h-[44px] rounded-[12px] bg-white border border-[#D0D7D4] text-[#33403C] text-[14px] font-bold hover:bg-[#F5F6F4] cursor-pointer"
                          >
                            {pick(STRINGS.common.cancel, lang)}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          resetForm();
                          setAddFormOpen(true);
                        }}
                        className="h-[44px] w-full rounded-[12px] border border-dashed border-[#0F6E64]/60 text-[#0F6E64] hover:bg-[#EEF6F5] text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>+</span>
                        <span>
                          {pick(STRINGS.water.addSourceOn, lang)} {selectedSensor.id}
                        </span>
                      </button>
                    )}
                  </div>
                </Card>
              );
            })()
          )}
        </div>
        </div>
      </div>
    </div>
  );
};
